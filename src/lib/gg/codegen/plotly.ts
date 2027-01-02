// ChartSpec → plotly express. Columns go onto channels (x=, y=, color=, facet_col=); pandas aggregates
// first (px.bar draws the numbers it gets). Facet panels follow the data's order, so the code sorts
// them; a numeric category would get a continuous axis, so the code asks for a category axis.
import { rowsOf } from '../render.ts';
import {
	barChannels,
	HIGHLIGHT_GREY,
	isHorizontal,
	isListed,
	isPolar,
	plotSizes,
	type ChartSpec
} from '../spec.ts';
import {
	aggregated,
	binRange,
	col,
	dfName,
	highlightSplit,
	numericField,
	paletteDict,
	preamble,
	py,
	shapeDict,
	SYMBOLS,
	withoutMissing,
	titles,
	valueColumn,
	type Generated
} from './common.ts';

export function plotly(spec: ChartSpec): Generated {
	const { mark, x, y, color, column } = spec;
	const t = titles(spec);
	const df = dfName(spec);
	const code = preamble(spec, ['import plotly.express as px']);
	const args: string[] = [];
	const after: string[] = [];
	let fn: string;
	let source: string = df;
	const labels: Record<string, string> = {};

	if (mark === 'rect') {
		const c = spec.color!;
		const table =
			c.aggregate === 'count'
				? `pd.crosstab(${col(df, y.field!)}, ${col(df, x.field!)})`
				: `${df}.pivot_table(index=${py(y.field!)}, columns=${py(x.field!)}, values=${py(c.field!)}, aggfunc="mean")`;
		code.push(`table = ${table}`, '');
		const title = spec.title ? `, title=${py(spec.title)}` : '';
		const text = spec.annotate ? `, text_auto=${c.aggregate === 'count' ? 'True' : py('.1f')}` : '';
		if (spec.annotate)
			code.push(
				'# text_auto: plotly.js writes each value, in white or dark grey, whichever contrasts more'
			);
		code.push(
			`fig = px.imshow(table${text}, aspect="auto", color_continuous_scale="viridis", labels={"x": ${py(t.x)}, "y": ${py(t.y)}, "color": ${py(t.color!)}}${title})`
		);
		// imshow puts number labels (months, years) on a number line: an ordinal axis is categories.
		for (const [a, ch] of [
			['x', x],
			['y', y]
		] as const)
			if (ch.type === 'ordinal' || numericField(spec, ch.field!))
				code.push(
					`fig.update_${a}axes(type="category")  # numbers as categories, not a number line`
				);
		code.push('fig.show()');
		return { ok: true, code: code.join('\n') };
	}

	if (mark === 'density')
		return {
			ok: false,
			reason:
				'plotly express has no density curve (figure_factory.create_distplot needs SciPy, which the browser does not load): use seaborn or Altair.'
		};
	if (mark === 'boxplot' || mark === 'ecdf') {
		const title = spec.title ? `, title=${py(spec.title)}` : '';
		code.push('');
		if (mark === 'boxplot')
			code.push(
				'# plotly.js computes the quartiles itself, by its own rule (not NumPy’s)',
				`fig = px.box(${df}, x=${py(x.field!)}, y=${py(y.field!)}, category_orders={${py(y.field!)}: sorted(${col(df, y.field!)}.dropna().unique())}${title})`
			);
		else
			code.push(
				`fig = px.ecdf(${withoutMissing(spec, x.field!)}, x=${py(x.field!)}${title})`,
				`fig.update_yaxes(title_text=${py(t.y)})`
			);
		code.push('fig.show()');
		return { ok: true, code: code.join('\n') };
	}
	if (spec.fit || spec.layer?.some((l) => l.fit))
		return {
			ok: false,
			reason:
				'plotly express fits a line only as the trendline of a scatter (trendline="ols"), and that needs statsmodels: use matplotlib, seaborn or Altair.'
		};
	if (isPolar(spec)) {
		const args = [`theta=${py(x.field!)}`, `r=${py(valueColumn(spec))}`];
		if (isListed(x.sort)) args.push(`category_orders={${py(x.field!)}: ${py(x.sort)}}`);
		if (spec.title) args.push(`title=${py(spec.title)}`);
		code.push(
			aggregated(spec),
			'',
			'# bar_polar: one equal sector per category, the first centred on north, the others clockwise',
			`fig = px.bar_polar(data, ${args.join(', ')})`,
			'fig.show()'
		);
		return { ok: true, code: code.join('\n') };
	}
	if (mark === 'point') fn = 'scatter';
	else if (mark === 'line') {
		fn = 'line';
		code.push(aggregated(spec));
		source = 'data';
		if (color?.highlight) {
			code.push(...highlightSplit(spec, 'data'));
			source = 'others';
		}
	} else if (x.bin) fn = 'histogram';
	else {
		fn = 'bar';
		code.push(aggregated(spec));
		source = 'data';
	}
	const horizontal = isHorizontal(spec);
	if (horizontal) {
		// The value on x, the categories on y.
		const v = valueColumn(spec);
		args.push(`x=${py(v)}`, `y=${py(y.field!)}`, 'orientation="h"');
		if (v !== t.x) labels[v] = t.x;
	} else {
		args.push(`x=${py(x.field!)}`);
		if (fn === 'histogram' && y.aggregate === 'mean') {
			// histfunc="avg": the mean of y over the rows in each bin (plotly.js computes it)
			args.push(`y=${py(y.field!)}`, 'histfunc="avg"');
			after.push(`fig.update_yaxes(title_text=${py(t.y)})  # plotly says "avg of ${y.field}"`);
		}
		if (fn !== 'histogram') {
			const v = y.aggregate ? valueColumn(spec) : y.field!;
			args.push(`y=${py(v)}`);
			if (v !== t.y) labels[v] = t.y;
		}
	}
	const hl = color?.highlight;
	// A highlight: one grey line per category (line_group), then the highlighted one added last.
	if (hl) {
		const v = y.aggregate ? valueColumn(spec) : y.field!;
		args.push(`line_group=${py(color!.field!)}`);
		after.push(
			`fig.update_traces(line_color=${py(HIGHLIGHT_GREY)})`,
			`fig.add_scatter(x=${col('highlight', x.field!)}, y=${col('highlight', v)}, mode="lines", line_color=${py(hl.color)}, name=${py(hl.value)}, showlegend=False)`
		);
	} else if (color) args.push(`color=${py(color.field!)}`);
	if (color?.palette) args.push(`color_discrete_map=${paletteDict(spec)}`);
	if (spec.shape)
		args.push(`symbol=${py(spec.shape.field!)}`, `symbol_map=${shapeDict(spec, SYMBOLS)}`);
	// Stacked bars: plotly orders the colours (bottom to top) and the bars as they first appear in the
	// data, and a colour missing from the first bar comes last: sort both.
	if (color && fn === 'bar') {
		const sortedOf = (f: string) => `${py(f)}: sorted(${col(source, f)}.unique())`;
		args.push(`category_orders={${sortedOf(x.field!)}, ${sortedOf(color.field!)}}`);
		// (plotly express stacks by default: barmode="relative")
		if (y.stack === 'group') args.push('barmode="group"');
	}
	const listed = fn === 'bar' ? barChannels(spec).cat : undefined;
	if (listed && isListed(listed.sort))
		args.push(`category_orders={${py(listed.field!)}: ${py(listed.sort)}}`);
	if (column) {
		args.push(`facet_col=${py(column.field!)}`);
		args.push(
			`category_orders={${py(column.field!)}: sorted(${col(source, column.field!)}.dropna().unique())}`
		);
	}
	if (spec.opacity !== undefined) args.push(`opacity=${spec.opacity}`);
	// Above 1,000 rows plotly express draws a scatter with WebGL, which not every browser has.
	const svg = fn === 'scatter' && rowsOf(spec).length > 1000;
	if (svg) args.push('render_mode="svg"');
	if (x.scale?.type === 'log') args.push('log_x=True');
	if (y.scale?.type === 'log') args.push('log_y=True');
	if (!horizontal && x.field && t.x !== x.field) labels[x.field] = t.x;
	if (horizontal && t.y !== y.field) labels[y.field!] = t.y;
	if (Object.keys(labels).length)
		args.push(
			`labels={${Object.entries(labels)
				.map(([k, v]) => `${py(k)}: ${py(v)}`)
				.join(', ')}}`
		);
	if (spec.title) args.push(`title=${py(spec.title)}`);

	if (fn === 'histogram') {
		const { start, end, step } = binRange(spec);
		after.push(`fig.update_traces(xbins=dict(start=${start}, end=${end}, size=${step}))`);
	}
	const cat = barChannels(spec).cat;
	if (fn === 'bar' && numericField(spec, cat.field!))
		after.push(`fig.update_${horizontal ? 'y' : 'x'}axes(type="category")`);
	// (category_orders on y: plotly express itself turns the list round, so the first one is on top)
	if (horizontal && !isListed(cat.sort))
		after.push(
			'# plotly draws the first category at the bottom: reverse the axis to put it on top',
			'fig.update_yaxes(autorange="reversed")'
		);
	if (y.scale?.zero) after.push('fig.update_yaxes(rangemode="tozero")');
	if (spec.resolve?.y === 'independent')
		after.push(
			'# matches=None: each panel its own y range (plotly express ties them to the first);',
			'# showticklabels: label every one, not only the first',
			'fig.update_yaxes(matches=None, showticklabels=True)'
		);
	if (spec.aspect) {
		const { width, height, frame } = plotSizes(spec.aspect).plotly;
		after.push(
			`# size and margins in px: a ${frame[0]} × ${frame[1]} px plotting area (plotly express changes the top margin)`,
			`fig.update_layout(width=${width}, height=${height}, margin=dict(l=80, r=80, t=100, b=80))`
		);
	}

	code.push(
		'',
		...(svg
			? ['# above 1,000 points plotly express switches to WebGL; SVG works in every browser']
			: []),
		...(hl
			? [
					`# every ${color!.field} but ${hl.value} in grey first, then ${hl.value} in colour, on top`
				]
			: []),
		`fig = px.${fn}(${source}, ${args.join(', ')})`,
		...after,
		'fig.show()'
	);
	return { ok: true, code: code.join('\n') };
}
