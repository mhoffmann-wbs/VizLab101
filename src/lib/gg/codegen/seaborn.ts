// ChartSpec → seaborn. Columns go straight onto channels (x=, y=, hue=); a facet switches to the
// figure-level function (relplot, displot), which returns a FacetGrid `g`. Where seaborn's default
// differs from the spec (error bars on barplot, "Count" with a capital C, category order) the code
// says so explicitly.
import {
	barChannels,
	HIGHLIGHT_GREY,
	isHorizontal,
	isListed,
	isPolar,
	plotSizes,
	type ChartSpec
} from '../spec.ts';
import { rowsOf } from '../render.ts';
import {
	aggregated,
	aspectNote,
	binRange,
	col,
	dfName,
	highlightSplit,
	MPL_MARKERS,
	numericField,
	paletteDict,
	preamble,
	py,
	shapeDict,
	sortValues,
	titles,
	valueColumn,
	type Generated
} from './common.ts';

/** Above this many categories a heatmap axis gets `xticklabels=True` (seaborn would thin them out). */
const MANY_LABELS = 20;

export function seaborn(spec: ChartSpec): Generated {
	const { mark, x, y, color, column } = spec;
	const t = titles(spec);
	const df = dfName(spec);
	const code = preamble(spec, ['import seaborn as sns']);
	const hue =
		(color ? `, hue=${py(color.field!)}` : '') +
		(color?.palette ? `, palette=${paletteDict(spec)}` : '') +
		(spec.shape ? `, style=${py(spec.shape.field!)}, markers=${shapeDict(spec, MPL_MARKERS)}` : '');
	// Figure-level functions order facets as the data does: sort them, as the other libraries do.
	// facet_kws=dict(sharey=False): each panel its own y scale (a FacetGrid shares it by default).
	const col_ = column
		? `, col=${py(column.field!)}, col_order=sorted(${col(mark === 'line' ? 'data' : df, column.field!)}.dropna().unique())` +
			(spec.resolve?.y === 'independent' ? ', facet_kws=dict(sharey=False)' : '')
		: '';
	/** Lines after the plot call that fix what seaborn labels differently. */
	const fix: string[] = [];
	const grid = !!column;
	const setLabel = (axis: 'x' | 'y', text: string) =>
		fix.push(grid ? `g.set_${axis}labels(${py(text)})` : `ax.set_${axis}label(${py(text)})`);
	if (isPolar(spec))
		return {
			ok: false,
			reason:
				'seaborn draws on Cartesian axes only: for polar bars use matplotlib (projection="polar"), plotly (bar_polar) or Altair (mark_arc).'
		};
	let call: string;
	const alpha = spec.opacity !== undefined ? `, alpha=${spec.opacity}` : '';

	if (mark === 'bar' && x.bin && y.aggregate === 'mean')
		return {
			ok: false,
			reason:
				'seaborn’s histplot counts the rows in each bin (or sums a column with weights=), but doesn’t average one: average per bin in pandas and draw it with matplotlib, or use plotly’s histfunc="avg" or Altair.'
		};
	if (mark === 'boxplot') {
		call = `ax = sns.boxplot(${df}, x=${py(x.field!)}, y=${py(y.field!)}, order=sorted(${col(df, y.field!)}.dropna().unique()))`;
	} else if (mark === 'density') {
		call = `ax = sns.kdeplot(${df}, x=${py(x.field!)})`;
		setLabel('y', t.y); // kdeplot says "Density"
	} else if (mark === 'ecdf') {
		call = `ax = sns.ecdfplot(${df}, x=${py(x.field!)})`;
		setLabel('y', t.y); // ecdfplot says "Proportion"
	} else if (spec.layer) {
		// regplot: the points and the least-squares line in one call (ci=None: no band around it).
		const [bottom] = spec.layer;
		const fit = spec.layer.find((l) => l.fit)!;
		const opts: string[] = ['ci=None'];
		const scatter = [
			...(bottom.fit ? ['zorder=3'] : []),
			...(spec.opacity !== undefined ? [`alpha=${spec.opacity}`] : [])
		];
		if (scatter.length) opts.push(`scatter_kws=dict(${scatter.join(', ')})`);
		if (fit.color) opts.push(`line_kws=dict(color=${py(fit.color)})`);
		call = `ax = sns.regplot(${df}, x=${py(x.field!)}, y=${py(y.field!)}, ${opts.join(', ')})`;
	} else if (mark === 'point') {
		call = grid
			? `g = sns.relplot(${df}, x=${py(x.field!)}, y=${py(y.field!)}${hue}${col_}${alpha})`
			: `ax = sns.scatterplot(${df}, x=${py(x.field!)}, y=${py(y.field!)}${hue}${alpha})`;
	} else if (mark === 'line' && spec.fit) {
		// scatter=False: the line alone; ci=None: no bootstrapped confidence band around it.
		call = `ax = sns.regplot(${df}, x=${py(x.field!)}, y=${py(y.field!)}, scatter=False, ci=None)`;
	} else if (mark === 'line' && color?.highlight) {
		code.push(aggregated(spec), ...highlightSplit(spec, 'data'));
		const v = y.aggregate ? valueColumn(spec) : y.field!;
		const xy = `x=${py(x.field!)}, y=${py(v)}`;
		call = [
			`# every ${color.field} but ${color.highlight.value} in grey (units: one line each; estimator=None: not averaged)`,
			`ax = sns.lineplot(others, ${xy}, units=${py(color.field!)}, estimator=None, color=${py(HIGHLIGHT_GREY)})`,
			`# then ${color.highlight.value} in colour, on top (errorbar=None: no confidence band)`,
			`sns.lineplot(highlight, ${xy}, color=${py(color.highlight.color)}, errorbar=None, ax=ax)`
		].join('\n');
		if (v !== t.y) setLabel('y', t.y);
	} else if (mark === 'line') {
		code.push(aggregated(spec));
		const v = y.aggregate ? valueColumn(spec) : y.field!;
		// Rows as they are: one point per row, not seaborn's mean of the rows at each x.
		const est = y.aggregate ? 'errorbar=None' : 'estimator=None';
		call = grid
			? `g = sns.relplot(data, x=${py(x.field!)}, y=${py(v)}${hue}${col_}, kind="line", ${est})`
			: `ax = sns.lineplot(data, x=${py(x.field!)}, y=${py(v)}${hue}, ${est})`;
		if (v !== t.y) setLabel('y', t.y);
	} else if (mark === 'bar' && x.bin) {
		const { start, end, step } = binRange(spec);
		const args = `x=${py(x.field!)}, binwidth=${step}, binrange=(${start}, ${end})`;
		call = grid ? `g = sns.displot(${df}, ${args}${col_})` : `ax = sns.histplot(${df}, ${args})`;
		setLabel('y', t.y); // histplot says "Count"
	} else if (mark === 'bar' && color && y.stack !== 'group') {
		// Stacked: histplot counts (or sums with weights=) per category; it keeps the data's order.
		// Numbers as text, or histplot would bin them; multiple="fill" scales each bar to 1.
		const weights = y.aggregate === 'sum' ? `, weights=${py(y.field!)}` : '';
		const asText = numericField(spec, x.field!) ? `.astype({${py(x.field!)}: str})` : '';
		const multiple = y.stack === 'normalize' ? 'fill' : 'stack';
		const hueOrder = `, hue_order=sorted(${col(df, color.field!)}.dropna().unique(), reverse=True)`;
		call = `ax = sns.histplot(${df}.sort_values(${py(x.field!)})${asText}, x=${py(x.field!)}${hue}${hueOrder}${weights}, multiple="${multiple}", shrink=0.8)`;
		setLabel('y', t.y);
	} else if (mark === 'bar') {
		const { cat, val } = barChannels(spec);
		const c = py(cat.field!);
		// seaborn draws categories in its `order` (left to right, or top to bottom for horizontal bars).
		let order = `order=sorted(${col(df, cat.field!)}.dropna().unique())`;
		if (isListed(cat.sort)) order = `order=${py(cat.sort)}`;
		else if (cat.sort) {
			const values =
				val.aggregate === 'count'
					? `${df}.groupby(${c}).size()`
					: `${df}.groupby(${c})[${py(val.field!)}].${val.aggregate}()`;
			code.push(`order = ${values}${sortValues(spec)}.index`);
			order = 'order=order';
		}
		const [cx, cy] = isHorizontal(spec) ? ['y', 'x'] : ['x', 'y'];
		// With numbers on both axes seaborn takes x as the categories: tell it the bars are horizontal.
		const orient =
			isHorizontal(spec) && val.aggregate !== 'count' && numericField(spec, cat.field!)
				? ', orient="h"'
				: '';
		// Grouped: hue puts one bar per colour side by side in each category (dodge, seaborn's default).
		const hues = color
			? `${hue}, hue_order=sorted(${col(df, color.field!)}.dropna().unique())` +
				(color.palette ? ', saturation=1' : '')
			: '';
		if (val.aggregate === 'count') call = `ax = sns.countplot(${df}, ${cx}=${c}${hues}, ${order})`;
		else
			call = `ax = sns.barplot(${df}, ${cx}=${c}, ${cy}=${py(val.field!)}${hues}, estimator=${py(val.aggregate!)}, errorbar=None, ${order}${orient})`;
	} else {
		const c = spec.color!;
		const table =
			c.aggregate === 'count'
				? `pd.crosstab(${col(df, y.field!)}, ${col(df, x.field!)})`
				: `${df}.pivot_table(index=${py(y.field!)}, columns=${py(x.field!)}, values=${py(c.field!)}, aggfunc="mean")`;
		code.push(`table = ${table}`);
		// With many columns or rows seaborn labels only some of them ("auto"): label every one.
		const many = [x, y].map(
			(ch) => new Set(rowsOf(spec).map((r) => r[ch.field!])).size > MANY_LABELS
		);
		const ticks = many.map((m, i) => (m ? `, ${'xy'[i]}ticklabels=True` : '')).join('');
		const annot = spec.annotate
			? `, annot=True, fmt=${py(c.aggregate === 'count' ? 'd' : '.1f')}`
			: '';
		call = `ax = sns.heatmap(table, cmap="viridis"${annot}${ticks}, cbar_kws={"label": ${py(t.color!)}})`;
	}

	code.push('', ...notes(call), call, ...fix);
	if (x.field && t.x !== x.field) setLabelAfter(code, grid, 'x', t.x);
	if ((mark !== 'line' || spec.layer) && y.field && !y.aggregate && t.y !== y.field)
		setLabelAfter(code, grid, 'y', t.y);
	if (spec.aspect) {
		const [w, h] = plotSizes(spec.aspect).matplotlib.figsize;
		code.push(
			`ax.figure.set_size_inches(${w}, ${h})`,
			`ax.set_box_aspect(1 / ${spec.aspect})  # ${aspectNote(spec.aspect)}`
		);
	}
	const target = grid ? 'g' : 'ax';
	if (x.scale?.type === 'log') code.push(`${target}.set(xscale="log")`);
	if (y.scale?.type === 'log') code.push(`${target}.set(yscale="log")`);
	if (y.scale?.zero) code.push(grid ? 'g.set(ylim=(0, None))' : 'ax.set_ylim(bottom=0)');
	if (spec.title)
		code.push(
			grid ? `g.figure.suptitle(${py(spec.title)}, y=1.03)` : `ax.set_title(${py(spec.title)})`
		);
	return { ok: true, code: code.join('\n') };
}

function setLabelAfter(code: string[], grid: boolean, axis: 'x' | 'y', text: string) {
	code.push(grid ? `g.set_${axis}labels(${py(text)})` : `ax.set_${axis}label(${py(text)})`);
}

/** Comments for options a reader wouldn't guess from seaborn's defaults. */
function notes(call: string): string[] {
	const out: string[] = [];
	if (call.includes(', hue_order=sorted(') && !call.includes('histplot'))
		out.push('# hue: one bar per colour, side by side in each category (seaborn dodges them)');
	if (call.includes('saturation=1'))
		out.push('# saturation=1: barplot and countplot dull the stated colours to 75 % by default');
	if (call.includes(', order=sorted('))
		out.push('# seaborn orders categories as they appear in the data: sort them');
	if (call.includes(', order=['))
		out.push('# order: the categories in the order of this list (seaborn’s own is the data’s)');
	if (call.includes('reverse=True'))
		out.push(
			'# histplot stacks the first hue level on top: reverse the order to put it at the bottom'
		);
	if (call.includes('annot=True'))
		out.push('# annot: seaborn writes each value, in dark grey or white by the cell’s luminance');
	// (a highlight's two calls explain their own options)
	if (call.includes('sns.regplot(') && !call.includes('scatter=False'))
		out.push(
			'# regplot draws the points and the least-squares line; ci=None: no band around the line'
		);
	if (call.includes('zorder=3'))
		out.push(
			'# matplotlib draws by zorder: the line (2) above the points (1); zorder=3 puts the points on top'
		);
	if (call.includes('scatter=False'))
		out.push(
			'# regplot fits y = a + b·x; scatter=False: the line alone, ci=None: no band around it'
		);
	if (call.includes('errorbar=None') && !call.includes('\n'))
		out.push('# without errorbar=None seaborn adds a 95 % confidence interval');
	if (call.includes('sharey=False'))
		out.push('# facet_kws=dict(sharey=False): each panel scales its y axis to its own data');
	if (call.includes('estimator=None') && !call.includes('\n'))
		out.push('# estimator=None: one point per row (by default seaborn draws the mean at each x)');
	return out;
}
