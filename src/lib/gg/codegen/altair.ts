// ChartSpec → Altair: the closest of the four to the spec itself (Altair is a grammar of graphics). Data
// goes in as it is; aggregates and bins live in the encoding. Where Altair's default title differs
// ("Count of Records", "Mean of mass_g", "wing_mm (binned)") the code sets the spec's title.
import {
	defaultTitle,
	HIGHLIGHT_GREY,
	isListed,
	isPolar,
	plotSizes,
	type ChartSpec,
	type Channel,
	type FieldType,
	type PositionChannel
} from '../spec.ts';
import { kde } from '#lib/viz/kde.ts';
import { barOrder, paletteMap, rowsOf } from '../render.ts';
import {
	binRange,
	dfName,
	preamble,
	py,
	shapeList,
	SYMBOLS,
	titles,
	withoutMissing,
	type Generated
} from './common.ts';

/** A number with six significant digits, as a Python literal. */
const sig = (v: number) => String(+v.toPrecision(6));
/**
 * A grid end to within a thousandth of `unit` (the bandwidth): 6 significant digits, more where the
 * data sit far from 0 in a narrow range (latitudes near 57.15 with a bandwidth of 0.0016).
 */
const sigWithin = (v: number, unit: number) =>
	String(
		+v.toPrecision(Math.min(15, Math.max(6, Math.ceil(Math.log10(Math.abs(v) / (unit / 1000))))))
	);

const SHORT: Record<FieldType, string> = {
	quantitative: 'Q',
	nominal: 'N',
	ordinal: 'O',
	temporal: 'T'
};

/** `"field:Q"`, or `alt.X("mean(field):Q", title=…, …)` when anything beyond the shorthand is needed. */
function channel(
	cls: string,
	c: Channel & { aggregate?: PositionChannel['aggregate'] } & Pick<PositionChannel, 'scale'>,
	title: string,
	extra: string[] = []
): string {
	const short =
		c.aggregate === 'count'
			? 'count()'
			: `${c.aggregate ? `${c.aggregate}(${c.field})` : c.field}:${SHORT[c.type]}`;
	const opts = [...extra];
	// Altair's own title: the field for a plain field; anything else gets the spec's title spelled out.
	const plain = !c.aggregate && !extra.some((e) => e.startsWith('bin='));
	if (!plain || title !== c.field) opts.push(`title=${py(title)}`);
	const scale: string[] = [];
	if (c.scale?.type === 'log') scale.push('type="log"');
	if (c.scale?.zero !== undefined) scale.push(`zero=${py(c.scale.zero)}`);
	if (scale.length) opts.push(`scale=alt.Scale(${scale.join(', ')})`);
	return opts.length ? `alt.${cls}(${py(short)}, ${opts.join(', ')})` : py(short);
}

export function altair(spec: ChartSpec): Generated {
	const { mark, x, y, color, column } = spec;
	const t = titles(spec);
	const code = preamble(spec, ['import altair as alt']);
	const enc: string[] = [];
	const xExtra: string[] = [];
	if (x.bin) {
		const { start, end, step } = binRange(spec);
		xExtra.push(`bin=alt.Bin(step=${step}, extent=[${start}, ${end}])`);
	}
	// sort="-y": the categories in order of the value on y, largest first (and so on for x).
	const sortBy = (c: typeof x, other: 'x' | 'y') =>
		isListed(c.sort)
			? [`sort=${py(c.sort)}`]
			: c.sort
				? [`sort=${py(`${c.sort === 'descending' ? '-' : ''}${other}`)}`]
				: [];
	if (isPolar(spec)) return polar(spec, sortBy(x, 'y'));
	enc.push(`x=${channel('X', x, t.x, [...xExtra, ...sortBy(x, 'y')])}`);
	if (mark === 'density' || mark === 'ecdf') {
		// The computed column: "density" or "proportion", titled as the spec says.
		const name = mark === 'density' ? 'density' : 'proportion';
		enc.push(
			name === t.y ? `y=${py(`${name}:Q`)}` : `y=alt.Y(${py(`${name}:Q`)}, title=${py(t.y)})`
		);
		const f = x.field!;
		let call: string;
		let args: string;
		if (mark === 'density') {
			const values = rowsOf(spec)
				.map((r) => r[f])
				.filter((v): v is number => typeof v === 'number');
			const k = kde(values);
			const [lo, hi] = [k.grid[0].x, k.grid.at(-1)!.x];
			code.push(
				'',
				'# seaborn’s bandwidth (Scott’s rule) and grid, 3 bandwidths past the data: Vega would',
				'# estimate a narrower bandwidth of its own. steps=199 gives 200 points (Vega adds one).'
			);
			call = 'transform_density';
			args = `${py(f)}, as_=[${py(f)}, ${py(name)}], bandwidth=${sig(k.bandwidth)}, extent=[${sigWithin(lo, k.bandwidth)}, ${sigWithin(hi, k.bandwidth)}], steps=${k.grid.length - 1}`;
		} else {
			code.push('');
			call = 'transform_window';
			args = `${name}="cume_dist()", sort=[{"field": ${py(f)}}]`;
		}
		const markCall = mark === 'ecdf' ? 'mark_line(interpolate="step-after")' : 'mark_line()';
		const props = spec.title ? `.properties(title=${py(spec.title)})` : '';
		code.push(
			`alt.Chart(${withoutMissing(spec, f)}).${call}(`,
			`    ${args}`,
			`).${markCall}.encode(`,
			...enc.map((e) => `    ${e},`),
			`)${props}`
		);
		return { ok: true, code: code.join('\n') };
	}
	const yExtra = y.stack === 'normalize' ? ['stack="normalize"'] : [];
	enc.push(`y=${channel('Y', y, t.y, [...yExtra, ...sortBy(y, 'x')])}`);
	if (spec.layer) return layered(spec, code, enc);
	// A heatmap states its colormap: viridis, as GGChart draws it (Vega-Lite's own is "yellowgreenblue").
	// A stated palette: the sorted categories (domain) and their colours (range).
	const palette = color?.palette ? paletteMap(spec) : undefined;
	const colorScale =
		mark === 'rect'
			? ['scale=alt.Scale(scheme="viridis")']
			: palette
				? [`scale=alt.Scale(domain=${py([...palette.keys()])}, range=${py([...palette.values()])})`]
				: [];
	if (spec.annotate) return annotated(spec, code, enc.slice(0, 2), props(spec));
	const hl = color?.highlight;
	// A highlight: one line per category (detail), coloured by the layer it is drawn in.
	if (hl) enc.push(`detail=${py(`${color!.field}:${SHORT[color!.type]}`)}`);
	else if (color) enc.push(`color=${channel('Color', color, t.color!, colorScale)}`);
	// Grouped bars: each colour its own slot within the category (xOffset), side by side, not stacked.
	if (y.stack === 'group') enc.push(`xOffset=${py(`${color!.field}:${SHORT[color!.type]}`)}`);
	// The shapes in the order of the sorted categories (Altair's own order starts circle, square).
	if (spec.shape)
		enc.push(
			`shape=${channel('Shape', spec.shape, defaultTitle(spec.shape), [`scale=alt.Scale(range=${shapeList(spec, SYMBOLS)})`])}`
		);
	if (column) enc.push(`column=${channel('Column', column, column.title ?? column.field!)}`);
	const propsText = props(spec);
	if (hl) {
		// Two layers of one base chart: the other lines in grey, then the highlighted one on top.
		const f = color!.field!;
		const datum = /^[A-Za-z_]\w*$/.test(f) ? `alt.datum.${f}` : `alt.datum[${py(f)}]`;
		const layer = (name: string, op: string, c: string) =>
			`${name} = base.transform_filter(${datum} ${op} ${py(hl.value)}).mark_${mark}(color=${py(c)})`;
		code.push(
			'',
			`base = alt.Chart(${dfName(spec)}).encode(`,
			...enc.map((e) => `    ${e},`),
			')',
			`# every ${f} but ${hl.value} in grey first, then ${hl.value} in colour, on top`,
			layer('others', '!=', HIGHLIGHT_GREY),
			layer('highlight', '==', hl.color),
			propsText ? `(others + highlight)${propsText}` : 'others + highlight'
		);
		return { ok: true, code: code.join('\n') };
	}
	if (spec.fit) {
		code.push(
			'',
			'# transform_regression: the least-squares line y = a + b·x, over the x range of the data',
			`alt.Chart(${dfName(spec)}).transform_regression(${py(x.field!)}, ${py(y.field!)}).mark_line().encode(`,
			...enc.map((e) => `    ${e},`),
			`)${propsText}`
		);
		return { ok: true, code: code.join('\n') };
	}
	code.push(
		'',
		`alt.Chart(${dfName(spec)}).mark_${mark}(${spec.opacity !== undefined ? `filled=True, opacity=${spec.opacity}` : ''}).encode(`,
		...enc.map((e) => `    ${e},`),
		`)${propsText}`
	);
	return { ok: true, code: code.join('\n') };
}

/**
 * Polar bars: an arc per category, x on theta (a band scale over the circle), the value on radius.
 * Vega-Lite starts the first sector at north, so the range is turned back by half a sector to centre
 * each wedge on its angle, as matplotlib and plotly do. It draws no polar axes: a text layer names
 * each wedge just past its end.
 */
function polar(spec: ChartSpec, sort: string[]): Generated {
	const { x, y } = spec;
	const code = preamble(spec, ['import altair as alt', 'import math']);
	const n = barOrder(spec, rowsOf(spec)).length;
	const cat = `${x.field}:${SHORT[x.type]}`;
	const value = y.aggregate === 'count' ? 'count():Q' : `${y.aggregate}(${y.field}):Q`;
	const scale = 'scale=alt.Scale(range=[-half, 2 * math.pi - half])';
	const p = props(spec);
	code.push(
		'',
		`# one equal sector per ${x.field}, clockwise from north. Vega-Lite starts the first one at north:`,
		`# turn the range back by half a sector (there are ${n}), so each wedge is centred on its angle`,
		`half = math.pi / ${n}`,
		`base = alt.Chart(${dfName(spec)}).encode(`,
		`    theta=alt.Theta(${[py(cat), ...sort, scale].join(', ')}),`,
		`    radius=${py(value)},`,
		')',
		'# Vega-Lite draws no polar axes: a text layer names each wedge, just past its end',
		`wedges = base.mark_arc()`,
		`labels = base.mark_text(radiusOffset=12).encode(text=${py(cat)})`,
		p ? `(wedges + labels)${p}` : 'wedges + labels'
	);
	return { ok: true, code: code.join('\n') };
}

/** `.resolve_scale(y="independent")` for facets with their own y scales, `.properties(width=…, height=…, title=…)`, or nothing. */
function props(spec: ChartSpec): string {
	const resolve = spec.resolve?.y === 'independent' ? '.resolve_scale(y="independent")' : '';
	const list: string[] = [];
	if (spec.aspect) {
		// width and height are the plotting area itself.
		const { width, height } = plotSizes(spec.aspect).altair;
		list.push(`width=${width}`, `height=${height}`);
	}
	if (spec.title) list.push(`title=${py(spec.title)}`);
	return resolve + (list.length ? `.properties(${list.join(', ')})` : '');
}

/**
 * An annotated heatmap: one base chart, aggregated in a transform so both layers share the value's
 * name, then the cells and their labels. Vega-Lite has no automatic text colour: the condition asks
 * Vega for the luminance of the cell's colour (`scale('color', …)`) and takes black above 0.179.
 */
function annotated(spec: ChartSpec, code: string[], xy: string[], properties: string): Generated {
	const c = spec.color!;
	const title = titles(spec).color!;
	const name =
		c.aggregate === 'count' ? (/^[A-Za-z_]\w*$/.test(title) ? title : 'count') : c.field!;
	const op = c.aggregate === 'count' ? 'count()' : `${c.aggregate}(${c.field})`;
	const groupby = [spec.x.field!, spec.y.field!];
	const text =
		c.aggregate === 'count' ? py(`${name}:Q`) : `alt.Text(${py(`${name}:Q`)}, format=".1f")`;
	code.push(
		'',
		`base = alt.Chart(${dfName(spec)}).transform_aggregate(`,
		`    ${name}=${py(op)}, groupby=${py(groupby)}`,
		').encode(',
		...xy.map((e) => `    ${e},`),
		')',
		'cells = base.mark_rect().encode(',
		`    color=alt.Color(${py(`${name}:Q`)}, scale=alt.Scale(scheme="viridis"), title=${py(title)}),`,
		')',
		'# each cell’s value in black or white, whichever contrasts more with the cell: black above',
		'# a relative luminance (WCAG) of 0.179, white below; Vega reads the cell’s colour off the scale',
		'labels = base.mark_text().encode(',
		`    text=${text},`,
		`    color=alt.condition(${py(`luminance(scale('color', datum.${name})) > 0.179`)}, alt.value("black"), alt.value("white")),`,
		')',
		`(cells + labels)${properties}`
	);
	return { ok: true, code: code.join('\n') };
}

/**
 * A layered chart: one base chart with the data and the encodings, one chart per layer from it, and
 * `+` stacks them, the first at the bottom. The layers share the scales.
 */
function layered(spec: ChartSpec, code: string[], enc: string[]): Generated {
	const names = spec.layer!.map((l) => (l.fit ? 'line' : 'points'));
	code.push('', `base = alt.Chart(${dfName(spec)}).encode(`, ...enc.map((e) => `    ${e},`), ')');
	spec.layer!.forEach((l, i) => {
		const opts: string[] = [];
		if (l.mark === 'point' && spec.opacity !== undefined)
			opts.push('filled=True', `opacity=${spec.opacity}`);
		if (l.color) opts.push(`color=${py(l.color)}`);
		const markCall = `mark_${l.mark}(${opts.join(', ')})`;
		if (l.fit)
			code.push(
				'# transform_regression: the least-squares line y = a + b·x, over the x range of the data',
				`${names[i]} = base.transform_regression(${py(spec.x.field!)}, ${py(spec.y.field!)}).${markCall}`
			);
		else code.push(`${names[i]} = base.${markCall}`);
	});
	const stack = names.join(' + ');
	const p = props(spec);
	code.push(`# the first layer at the bottom, each later one on top`, p ? `(${stack})${p}` : stack);
	return { ok: true, code: code.join('\n') };
}
