// ChartSpec → what to draw, in data space: the stat (aggregate, bin) applied, one panel per facet value,
// and axes laid out the way one library would (`style`): Altair's (zero, nice domain, ceil(px/40)
// ticks) or matplotlib's (5 % margins, sticky 0 for bars, AutoLocator). GGChart.svelte draws it;
// crosscheck.test.ts compares it with the real figures.
import { skerryholm, type Cell } from '#lib/data/index.ts';
import { kde } from '#lib/viz/kde.ts';
import { boxStats, type BoxStats } from '#lib/viz/stats.ts';
import { mplLimits, mplTicks, vegaTickCount } from '#lib/viz/ticks.ts';
import { VIRIDIS_RGB, sampleColormap } from '#lib/viz/palettes.ts';
import { scaleLinear, scaleLog } from 'd3';
import {
	barChannels,
	derivedFrom,
	derivesOf,
	defaultTitle,
	filtersOf,
	HIGHLIGHT_GREY,
	isDiscrete,
	layerSpec,
	layersOf,
	isHorizontal,
	isListed,
	isPolar,
	plotSizes,
	SHAPES,
	validate,
	yTitle,
	type Aggregate,
	type ChartSpec,
	type MarkType,
	type PositionChannel,
	type ShapeName
} from './spec.ts';

export type Row = Record<string, Cell | Date>;
export type Style = 'altair' | 'matplotlib';

export interface Point {
	x: number;
	y: number;
	group?: string;
	/** With a shape channel: the group's shape. */
	shape?: ShapeName;
}
export interface Series {
	group?: string;
	points: { x: number; y: number }[];
	/** A highlight (`color.highlight`): the line's colour, the one's or the grey. */
	color?: string;
	/** A highlight: this is the highlighted line (drawn last). */
	highlighted?: boolean;
}
/**
 * One bar along its own axes: `x` is the category (or bin), `y0`–`y1` the value span. For horizontal bars
 * (`Rendered.horizontal`) the chart turns that around: the category sits on the y axis, the value on x.
 */
export interface BarRect {
	/** A category (bar chart) or a bin [x0, x1] (histogram). */
	x: string | [number, number];
	y0: number;
	y1: number;
	group?: string;
	/** Grouped bars (`stack: 'group'`): the colour's slot in its category and how many slots there are. */
	slot?: [number, number];
}
export interface Cell2 {
	x: string;
	y: string;
	value: number;
	/** `annotate`: the value as the cell shows it. */
	text?: string;
}

export interface Box {
	/** The group (a category on the y axis). */
	group: string;
	stats: BoxStats;
}

export interface Panel {
	/** The facet value; undefined without facets. */
	value?: string;
	points: Point[];
	/** Lines; a density's grid; an ECDF's steps (each distinct x with the share up to it). */
	series: Series[];
	bars: BarRect[];
	cells: Cell2[];
	boxes: Box[];
	/** Independent y scales (`resolve`): this panel's own y axis, fitted to its own data. */
	y?: AxisLayout;
}

export interface AxisLayout {
	title: string;
	kind: 'linear' | 'log' | 'time' | 'band';
	/** Continuous: [lo, hi] (time in ms). Band: the categories in drawing order (x left→right, y top→bottom). */
	domain: [number, number] | string[];
	/** Tick positions for linear axes (others: empty, the drawing component picks them). */
	ticks: number[];
}

export interface Rendered {
	spec: ChartSpec;
	style: Style;
	/** Bars along x, categories on y (`isHorizontal`). */
	horizontal: boolean;
	/**
	 * Polar bars (`coord: 'polar'`): `x` is the angle (its categories clockwise from north, the first
	 * centred there), `y` the radius from the centre.
	 */
	polar: boolean;
	title?: string;
	panels: Panel[];
	x: AxisLayout;
	y: AxisLayout;
	/**
	 * Discrete colour: legend title and entries, sorted (and their colours when the spec states a
	 * palette). None with a highlight: the series carry their colours.
	 */
	legend?: { title: string; entries: string[]; colors?: string[] };
	/** Rect colour: what the cells show and their range. */
	colorbar?: { title: string; domain: [number, number] };
}

export interface RenderOptions {
	style?: Style;
	/** Altair's view size in px (its defaults: 300 × 300 for continuous axes). */
	width?: number;
	height?: number;
	/** matplotlib's AutoLocator bins per axis (9 on a default figure; see mplNbins). */
	nbins?: { x: number; y: number };
	/** Box quartiles: NumPy's rule (matplotlib, seaborn, Vega-Lite) or plotly.js's (`plotlyQuantile`). */
	quantiles?: 'numpy' | 'plotly';
	/**
	 * Stacked bars as matplotlib's code draws them (one `ax.bar` per colour over
	 * `unstack(fill_value=0)`): a bar without the last colour gets a zero-height segment on top, and
	 * a bar's bottom is a sticky edge, so when that bar is the tallest the y axis ends exactly at its
	 * top, without a margin. Default: on in matplotlib's style (seaborn and plotly stack otherwise).
	 */
	zeroSegments?: boolean;
}

// ---- data -------------------------------------------------------------------------------------------

/** The table's rows as objects, filtered as the spec says; temporal fields as Date (UTC). */
export function rowsOf(spec: ChartSpec): Row[] {
	const t = skerryholm.find((d) => d.name === spec.table);
	if (!t) throw new Error(`no table ${spec.table}`);
	const temporal = new Set(
		[spec.x, spec.y].filter((c) => c.type === 'temporal').map((c) => c.field)
	);
	let rows: Row[] = t.rows.map((r) =>
		Object.fromEntries(
			t.columns.map((c, i) => {
				const v = r[i];
				return [c.name, temporal.has(c.name) && typeof v === 'string' ? parseUtc(v) : v];
			})
		)
	);
	const lk = spec.lookup;
	if (lk) {
		const other = skerryholm.find((d) => d.name === lk.table)!;
		const [ik, iv] = [lk.key, lk.field].map((n) => other.columns.findIndex((c) => c.name === n));
		const map = new Map(other.rows.map((r) => [r[ik], r[iv]]));
		for (const r of rows) r[lk.field] = map.get(r[lk.on] as Cell) ?? null;
	}
	for (const dv of derivesOf(spec))
		for (const r of rows) {
			const v = r[derivedFrom(dv)];
			const d = v instanceof Date ? v : typeof v === 'string' ? parseUtc(v) : null;
			if (!d) r[dv.as] = null;
			else if ('month' in dv) r[dv.as] = d.getUTCMonth() + 1;
			else if ('dayOfMonth' in dv) r[dv.as] = d.getUTCDate();
			else if ('hour' in dv) r[dv.as] = d.getUTCHours() + d.getUTCMinutes() / 60;
			else r[dv.as] = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
		}
	for (const f of filtersOf(spec))
		rows = rows.filter((r) => {
			const v = r[f.field];
			if ('oneOf' in f) return f.oneOf.includes(v as string | number);
			return typeof v === 'number' && ('lt' in f ? v < f.lt : v > f.gt);
		});
	return rows;
}

const parseUtc = (s: string) =>
	new Date(s.replace(' ', 'T') + (s.length > 10 ? 'Z' : 'T00:00:00Z'));
const num = (v: Cell | Date | undefined): number | null =>
	v instanceof Date ? v.getTime() : typeof v === 'number' && Number.isFinite(v) ? v : null;
const key = (v: Cell | Date | undefined): string | null =>
	v === null || v === undefined ? null : v instanceof Date ? v.toISOString() : String(v);
/** Sorted distinct values, numbers numerically (as pandas' groupby and Vega-Lite's nominal sort). */
export const sortedKeys = (vals: Iterable<Cell | Date | undefined>): string[] => {
	const raw = [...vals].filter((v) => v !== null && v !== undefined) as (
		string | number | boolean
	)[];
	const uniq = [...new Set(raw)];
	uniq.sort((a, b) =>
		typeof a === 'number' && typeof b === 'number'
			? a - b
			: String(a) < String(b)
				? -1
				: String(a) > String(b)
					? 1
					: 0
	);
	return uniq.map(String);
};

export function aggregate(kind: Aggregate, values: (number | null)[]): number {
	if (kind === 'count') return values.length;
	const xs = values.filter((v): v is number => v !== null);
	if (kind === 'sum') return xs.reduce((s, v) => s + v, 0);
	if (kind === 'mean') return xs.reduce((s, v) => s + v, 0) / xs.length;
	const s = [...xs].sort((a, b) => a - b);
	const m = (s.length - 1) / 2;
	return (s[Math.floor(m)] + s[Math.ceil(m)]) / 2;
}

function groupBy<T>(items: T[], by: (t: T) => string | null): Map<string, T[]> {
	const out = new Map<string, T[]>();
	for (const it of items) {
		const k = by(it);
		if (k === null) continue; // pandas' groupby drops missing keys
		out.set(k, [...(out.get(k) ?? []), it]);
	}
	return out;
}

/**
 * The least-squares straight line through the points, y = intercept + slope · x (what `np.polyfit(x,
 * y, 1)`, seaborn's regplot and Vega's regression transform compute).
 */
export function linearFit(pts: { x: number; y: number }[]): { intercept: number; slope: number } {
	const n = pts.length;
	const mx = pts.reduce((s, p) => s + p.x, 0) / n;
	const my = pts.reduce((s, p) => s + p.y, 0) / n;
	let sxy = 0;
	let sxx = 0;
	for (const p of pts) {
		sxy += (p.x - mx) * (p.y - my);
		sxx += (p.x - mx) ** 2;
	}
	const slope = sxy / sxx;
	return { intercept: my - slope * mx, slope };
}

/** Bin edges for `x.bin`: start, start + step, … up to the first edge above the maximum. */
export function binEdges(bin: NonNullable<PositionChannel['bin']>, values: number[]): number[] {
	const { step } = bin;
	const min = Math.min(...values);
	const max = Math.max(...values);
	const start = bin.start ?? Math.floor(min / step) * step;
	const n = Math.floor((max - start) / step) + 1;
	return Array.from({ length: n + 1 }, (_, i) => start + i * step);
}

/** Does a log axis get a value ≤ 0? (Altair then draws no points at all.) */
export function logBlank(spec: ChartSpec, rows: Row[]): boolean {
	return [spec.x, spec.y].some(
		(c) =>
			c.scale?.type === 'log' &&
			rows.some((r) => {
				const v = num(r[c.field!]);
				return v !== null && v <= 0;
			})
	);
}

/**
 * A bar chart's categories in drawing order (x left to right, y top to bottom; polar: clockwise from
 * north): sorted by name, in the order `sort` lists them, or by the aggregated value with `sort`
 * (ties by name, as Vega-Lite and Python's stable sort keep them; pandas' default `sort_values` is a
 * quicksort that promises no order for ties, so the corpus has none).
 */
export function barOrder(spec: ChartSpec, rows: Row[]): string[] {
	const { cat, val } = barChannels(spec);
	const names = sortedKeys(rows.map((r) => r[cat.field!]));
	if (!cat.sort) return names;
	if (isListed(cat.sort)) {
		// A list names every category of the data, no more (pandas' reindex would add empty ones).
		const listed = cat.sort.map(String);
		if (listed.length !== names.length || names.some((n) => !listed.includes(n)))
			throw new Error(`sort: list ${listed.join(', ')}, data has ${names.join(', ')}`);
		return listed;
	}
	const byCat = groupBy(rows, (r) => key(r[cat.field!]));
	const value = new Map(
		names.map((n) => [
			n,
			aggregate(
				val.aggregate!,
				byCat.get(n)!.map((r) => (val.field ? num(r[val.field]) : null))
			)
		])
	);
	const dir = cat.sort === 'descending' ? -1 : 1;
	return names
		.map((n, i) => ({ n, i }))
		.sort((a, b) => dir * (value.get(a.n)! - value.get(b.n)!) || a.i - b.i)
		.map((d) => d.n);
}

/** A shape channel's categories (sorted) and their shapes; throws when there are more than `SHAPES`. */
export function shapeMap(spec: ChartSpec, rows: Row[] = rowsOf(spec)): Map<string, ShapeName> {
	const cats = sortedKeys(rows.map((r) => r[spec.shape!.field!]));
	if (cats.length > SHAPES.length)
		throw new Error(`shape: ${cats.length} categories, at most ${SHAPES.length}`);
	return new Map(cats.map((c, i) => [c, SHAPES[i]]));
}

/** A palette's colours by category (sorted); throws when there are more categories than colours. */
export function paletteMap(spec: ChartSpec, rows: Row[] = rowsOf(spec)): Map<string, string> {
	const palette = spec.color!.palette!;
	const cats = sortedKeys(rows.map((r) => r[spec.color!.field!]));
	if (cats.length > palette.length)
		throw new Error(`palette: ${cats.length} categories, ${palette.length} colours`);
	return new Map(cats.map((c, i) => [c, palette[i].toLowerCase()]));
}

// ---- panels -----------------------------------------------------------------------------------------

/** A bar from 0 to its value, lower end first (a negative value hangs below 0). */
const spanFrom0 = (x: BarRect['x'], v: number): BarRect => ({
	x,
	y0: Math.min(0, v),
	y1: Math.max(0, v)
});

function panelOf(
	spec: ChartSpec,
	rows: Row[],
	value: string | undefined,
	edges: number[],
	style: Style,
	quantiles: 'numpy' | 'plotly' = 'numpy'
): Panel {
	const { mark, x, y, color } = spec;
	const panel: Panel = { value, points: [], series: [], bars: [], cells: [], boxes: [] };
	// Layers: each one's marks on the same panel (GGChart draws them in layer order).
	if (spec.layer) {
		for (const l of layersOf(spec)) {
			const own = panelOf(layerSpec(spec, l), rows, value, edges, style, quantiles);
			panel.points.push(...own.points);
			// A stated colour: GGChart draws such a line wider (highlighted), so it reads over points.
			panel.series.push(
				...own.series.map((s) => (l.color ? { ...s, color: l.color, highlighted: true } : s))
			);
		}
		return panel;
	}
	const values = (rs: Row[]) =>
		rs.map((r) => num(r[x.field!])).filter((v): v is number => v !== null);
	const group = (r: Row) =>
		color && mark !== 'rect' ? (key(r[color.field!]) ?? undefined) : undefined;
	const hasGroup = (r: Row) => !color || mark === 'rect' || key(r[color.field!]) !== null;

	if (mark === 'boxplot') {
		const byGroup = groupBy(rows, (r) => key(r[y.field!]));
		for (const g of sortedKeys(rows.map((r) => r[y.field!]))) {
			const vs = values(byGroup.get(g)!);
			if (vs.length)
				panel.boxes.push({ group: g, stats: boxStats(vs, 1.5, quantiles, style !== 'altair') });
		}
	} else if (mark === 'density') {
		panel.series.push({ points: kde(values(rows)).grid });
	} else if (mark === 'ecdf') {
		// The share of values ≤ x at each distinct x: where every library's steps end up.
		const vs = values(rows).sort((a, b) => a - b);
		const points: { x: number; y: number }[] = [];
		vs.forEach((v, i) => {
			if (vs[i + 1] !== v) points.push({ x: v, y: (i + 1) / vs.length });
		});
		panel.series.push({ points });
	} else if (mark === 'point') {
		for (const r of rows) {
			const px = num(r[x.field!]);
			const py = num(r[y.field!]);
			// A log axis can't show 0 or less: those points are not drawn (in any library).
			const drawable =
				px !== null &&
				py !== null &&
				(x.scale?.type !== 'log' || px > 0) &&
				(y.scale?.type !== 'log' || py > 0);
			if (drawable && hasGroup(r)) panel.points.push({ x: px, y: py, group: group(r) });
		}
		if (spec.shape) {
			const shapes = shapeMap(spec, rows);
			for (const p of panel.points) p.shape = shapes.get(p.group!);
		}
		// Vega-Lite keeps a 0 in a log domain ([0, …]): every position is then NaN and the chart is empty.
		if (style === 'altair' && logBlank(spec, rows)) panel.points = [];
	} else if (mark === 'line' && spec.fit) {
		const pts = rows
			.map((r) => ({ x: num(r[x.field!]), y: num(r[y.field!]) }))
			.filter((p): p is { x: number; y: number } => p.x !== null && p.y !== null);
		const { intercept, slope } = linearFit(pts);
		const xs = pts.map((p) => p.x);
		const ends = [Math.min(...xs), Math.max(...xs)];
		panel.series.push({ points: ends.map((v) => ({ x: v, y: intercept + slope * v })) });
	} else if (mark === 'line') {
		const byGroup = groupBy(rows.filter(hasGroup), (r) => group(r) ?? '');
		// A highlight: the grey lines first, the highlighted one last (on top), in every library.
		const hl = color?.highlight;
		if (hl && !byGroup.has(hl.value)) throw new Error(`highlight: no ${color!.field} ${hl.value}`);
		const order = [...byGroup.keys()].sort();
		if (hl) order.push(...order.splice(order.indexOf(hl.value), 1));
		for (const g of order) {
			const rs = byGroup.get(g)!;
			let pts: { x: number; y: number }[];
			if (y.aggregate) {
				const byX = groupBy(rs, (r) => key(r[x.field!]));
				pts = [...byX.values()].map((xs) => ({
					x: num(xs[0][x.field!])!,
					y: aggregate(
						y.aggregate!,
						xs.map((r) => (y.field ? num(r[y.field]) : null))
					)
				}));
			} else
				pts = rs
					.map((r) => ({ x: num(r[x.field!]), y: num(r[y.field!]) }))
					.filter((p): p is { x: number; y: number } => p.x !== null && p.y !== null);
			pts.sort((a, b) => a.x - b.x);
			const series: Series = { group: color ? g : undefined, points: pts };
			if (hl) {
				series.highlighted = g === hl.value;
				series.color = series.highlighted ? hl.color.toLowerCase() : HIGHLIGHT_GREY;
			}
			panel.series.push(series);
		}
	} else if (mark === 'bar' && x.bin) {
		// count: the rows in each bin; mean: the mean of y over them (a bin without rows gets no bar).
		const mean = y.aggregate === 'mean';
		const counts = new Array(edges.length - 1).fill(0);
		const sums = new Array(edges.length - 1).fill(0);
		const step = edges[1] - edges[0];
		for (const r of rows) {
			const v = num(r[x.field!]);
			const w = mean ? num(r[y.field!]) : 0;
			if (v === null || w === null) continue;
			const i = Math.min(edges.length - 2, Math.floor((v - edges[0]) / step));
			counts[i]++;
			sums[i] += w;
		}
		panel.bars = counts.flatMap((c, i) =>
			mean && !c ? [] : [spanFrom0([edges[i], edges[i + 1]], mean ? sums[i] / c : c)]
		);
	} else if (mark === 'bar') {
		const { cat, val } = barChannels(spec);
		const cats = barOrder(spec, rows);
		// Stacking order: matplotlib, seaborn and plotly put the first category at the bottom; Vega-Lite
		// puts it on top, so the stack reads top to bottom like its legend.
		const sortedGroups = color ? sortedKeys(rows.map((r) => r[color.field!])) : [undefined];
		const groups = style === 'altair' ? [...sortedGroups].reverse() : sortedGroups;
		for (const c of cats) {
			// Grouped: each colour from 0, in its own slot (sorted order in every library, Altair too).
			if (val.stack === 'group') {
				sortedGroups.forEach((g, i) => {
					const rs = rows.filter((r) => key(r[cat.field!]) === c && key(r[color!.field!]) === g);
					if (!rs.length) return;
					const v = aggregate(
						val.aggregate!,
						rs.map((r) => (val.field ? num(r[val.field]) : null))
					);
					panel.bars.push({ ...spanFrom0(c, v), group: g, slot: [i, sortedGroups.length] });
				});
				continue;
			}
			const segs: { g: string | undefined; v: number }[] = [];
			for (const g of groups) {
				const rs = rows.filter(
					(r) => key(r[cat.field!]) === c && (g === undefined || key(r[color!.field!]) === g)
				);
				if (!rs.length) continue;
				const v = aggregate(
					val.aggregate!,
					rs.map((r) => (val.field ? num(r[val.field]) : null))
				);
				segs.push({ g, v });
			}
			// stack: 'normalize' divides each segment by its bar's total (shares that sum to 1).
			const total = val.stack === 'normalize' ? segs.reduce((a, d) => a + d.v, 0) : 1;
			if (!color) {
				panel.bars.push(spanFrom0(c, segs[0].v));
				continue;
			}
			let base = 0;
			for (const { g, v } of segs) {
				panel.bars.push({ x: c, y0: base, y1: base + v / total, group: g });
				base += v / total;
			}
		}
	} else if (mark === 'rect') {
		const agg = color!.aggregate!;
		const byCell = groupBy(rows, (r) => {
			const a = key(r[x.field!]);
			const b = key(r[y.field!]);
			return a === null || b === null ? null : `${a}\u0000${b}`;
		});
		for (const [k, rs] of byCell) {
			const [cx, cy] = k.split('\u0000');
			const value = aggregate(
				agg,
				rs.map((r) => (color!.field ? num(r[color!.field]) : null))
			);
			if (Number.isFinite(value))
				panel.cells.push({
					x: cx,
					y: cy,
					value,
					...(spec.annotate ? { text: cellText(agg, value) } : {})
				});
		}
		// A count as matplotlib, seaborn and plotly get it (`pd.crosstab`): a pair of categories without
		// rows is a cell of 0, drawn in the colormap's lowest colour. Vega-Lite draws no cell there.
		if (agg === 'count' && style === 'matplotlib') {
			const have = new Set(panel.cells.map((c) => `${c.x}\u0000${c.y}`));
			for (const cx of sortedKeys(rows.map((r) => r[x.field!])))
				for (const cy of sortedKeys(rows.map((r) => r[y.field!])))
					if (!have.has(`${cx}\u0000${cy}`))
						panel.cells.push({ x: cx, y: cy, value: 0, ...(spec.annotate ? { text: '0' } : {}) });
		}
	}
	return panel;
}

// ---- axes -------------------------------------------------------------------------------------------

/** Marks Altair draws with `mark_line`: Vega-Lite doesn't start their x scale at zero. */
const LINE_MARKS = new Set<MarkType>(['line', 'density', 'ecdf']);

function continuousAxis(
	c: PositionChannel,
	values: number[],
	style: Style,
	px: number,
	nbins: number,
	sticky: number[],
	binned: boolean,
	blank = false,
	zeroByDefault = true
): AxisLayout {
	const kind = c.type === 'temporal' ? 'time' : c.scale?.type === 'log' ? 'log' : 'linear';
	let lo = Math.min(...values);
	let hi = Math.max(...values);
	const title = defaultTitle(c);
	if (style === 'altair') {
		// Vega-Lite: zero for quantitative x/y unless binned, log or `zero: false`, and not along a
		// line (its x), whose extent is the data's; then a nice domain.
		const zero = kind === 'linear' && !binned && (c.scale?.zero ?? zeroByDefault);
		if (zero) [lo, hi] = [Math.min(0, lo), Math.max(0, hi)];
		// A time axis and a binned one keep their extent: Vega-Lite "nices" neither.
		if (kind === 'time' || binned) return { title, kind, domain: [lo, hi], ticks: [] };
		if (kind === 'log' && blank)
			return { title, kind, domain: [0, 10 ** Math.ceil(Math.log10(hi))], ticks: [] };
		const s = (kind === 'log' ? scaleLog() : scaleLinear()).domain([lo, hi]).nice();
		const d = s.domain() as [number, number];
		return { title, kind, domain: d, ticks: kind === 'linear' ? s.ticks(vegaTickCount(px)) : [] };
	}
	if (kind === 'log') {
		// Margins are added on the log scale.
		const [a, b] = mplLimits(Math.log10(lo), Math.log10(hi));
		return { title, kind, domain: [10 ** a, 10 ** b], ticks: [] };
	}
	let domain = mplLimits(lo, hi, { sticky });
	// zero: true is `set_ylim(bottom=0)` after plotting: the other end keeps its margin.
	if (c.scale?.zero && lo >= 0) domain = [0, domain[1]];
	return { title, kind, domain, ticks: kind === 'linear' ? mplTicks(...domain, { nbins }) : [] };
}

/** The y values a panel draws (its points, lines and bar ends). */
const yValues = (p: Panel) => [
	...p.points.map((d) => d.y),
	...p.series.flatMap((s) => s.points.map((d) => d.y)),
	...p.bars.flatMap((b) => [b.y0, b.y1])
];

/** Draws nothing yet: the stat applied and the axes laid out. Throws on an invalid spec. */
export function render(spec: ChartSpec, opts: RenderOptions = {}): Rendered {
	const errors = validate(spec);
	if (errors.length) throw new Error(errors.join('; '));
	// Altair's frame follows the spec's aspect ratio (its ticks depend on the frame's size).
	const view = spec.aspect ? plotSizes(spec.aspect).altair : { width: 300, height: 300 };
	const {
		style = 'altair',
		width = view.width,
		height = view.height,
		nbins = { x: 9, y: 9 },
		quantiles = 'numpy',
		zeroSegments = style === 'matplotlib'
	} = opts;
	const rows = rowsOf(spec);
	const { x, y, color, column, mark } = spec;

	const edges = x.bin
		? binEdges(
				x.bin,
				rows.map((r) => num(r[x.field!])).filter((v): v is number => v !== null)
			)
		: [];
	const panels = column
		? sortedKeys(rows.map((r) => r[column.field!])).map((v) =>
				panelOf(
					spec,
					rows.filter((r) => key(r[column.field!]) === v),
					v,
					edges,
					style
				)
			)
		: [panelOf(spec, rows, undefined, edges, style, quantiles)];

	const all = {
		x: panels.flatMap((p) => [
			...p.points.map((d) => d.x),
			...p.series.flatMap((s) => s.points.map((d) => d.x)),
			...p.bars.flatMap((b) => (Array.isArray(b.x) ? b.x : [])),
			...p.boxes.flatMap((b) => [
				Math.min(b.stats.whiskerLow, ...b.stats.outliers),
				Math.max(b.stats.whiskerHigh, ...b.stats.outliers)
			])
		]),
		// An ECDF's steps start at 0 below the smallest value (matplotlib's ecdf, seaborn's ecdfplot,
		// Vega's zero-based y): with ties there the first step is above 0.
		y: [...panels.flatMap(yValues), ...(mark === 'ecdf' ? [0] : [])]
	};
	// A blank Altair log chart still takes its domains from the data.
	const blank = style === 'altair' && logBlank(spec, rows);
	if (blank)
		for (const a of ['x', 'y'] as const)
			all[a] = rows.map((r) => num(r[spec[a].field!])).filter((v): v is number => v !== null);
	const isBar = mark === 'bar';
	const horizontal = isHorizontal(spec);
	// Horizontal bars hold their values in y0/y1 (BarRect): they go on the x axis.
	if (horizontal) [all.x, all.y] = [all.y, []];
	const band = (c: PositionChannel): AxisLayout => ({
		title: defaultTitle(c),
		kind: 'band',
		domain:
			isBar && !x.bin
				? barOrder(spec, rows)
				: mark === 'boxplot'
					? panels[0].boxes.map((b) => b.group)
					: sortedKeys(rows.map((r) => r[c.field!])),
		ticks: []
	});

	// matplotlib: a density's y starts at 0 (seaborn's sticky edge); an ECDF's y runs exactly 0 to 1.
	const xSticky = horizontal ? [0] : [];
	const ySticky = isBar || mark === 'density' ? [0] : mark === 'ecdf' ? [0, 1] : [];
	if (zeroSegments && isBar && color && !x.bin && !y.stack && !horizontal) {
		const last = sortedKeys(rows.map((r) => r[color.field!])).at(-1);
		for (const p of panels)
			for (const c of new Set(p.bars.map((b) => b.x as string))) {
				const bs = p.bars.filter((b) => b.x === c);
				if (!bs.some((b) => b.group === last)) ySticky.push(Math.max(...bs.map((b) => b.y1)));
			}
	}
	const xAxis = isDiscrete(x)
		? band(x)
		: continuousAxis(
				x,
				all.x,
				style,
				width,
				nbins.x,
				xSticky,
				!!x.bin,
				blank,
				!LINE_MARKS.has(mark)
			);
	// Vega-Lite ticks a binned axis at every bin edge (and hides labels that would overlap).
	if (x.bin && style === 'altair') xAxis.ticks = edges;
	const yAxis = isDiscrete(y)
		? band(y)
		: continuousAxis(y, all.y, style, height, nbins.y, ySticky, false, blank);
	yAxis.title = yTitle(spec);
	// Independent y scales: each panel's axis from its own values, laid out as the style would.
	if (spec.resolve?.y === 'independent')
		for (const p of panels)
			p.y = {
				...continuousAxis(y, yValues(p), style, height, nbins.y, ySticky, false, false),
				title: yAxis.title
			};
	// Polar bars: the radius starts at 0 in the centre. Vega-Lite's radius scale is zero-based and not
	// "niced", and it draws no axis for it; matplotlib's radial axis gets a 5 % margin at the top and no
	// tick label at the centre (its RadialLocator drops ticks at the origin).
	if (isPolar(spec)) {
		const hi = Math.max(...all.y);
		if (style === 'altair') Object.assign(yAxis, { domain: [0, hi], ticks: [] });
		else {
			const domain = mplLimits(0, hi, { sticky: [0] });
			Object.assign(yAxis, {
				domain,
				ticks: mplTicks(...domain, { nbins: nbins.y }).filter((t) => t > 0)
			});
		}
	}
	// 100 % stacked bars: matplotlib's code sets the limits to the shares' range, 0 to 1.
	if (y.stack === 'normalize' && style === 'matplotlib') {
		yAxis.domain = [0, 1];
		yAxis.ticks = mplTicks(0, 1, { nbins: nbins.y });
	}

	const out: Rendered = {
		spec,
		style,
		horizontal,
		polar: isPolar(spec),
		title: spec.title,
		panels,
		x: xAxis,
		y: yAxis
	};
	if (color && mark !== 'rect' && !color.highlight) {
		const entries = sortedKeys(rows.map((r) => r[color.field!]));
		out.legend = { title: defaultTitle(color), entries };
		if (color.palette) {
			const colors = paletteMap(spec, rows);
			out.legend.colors = entries.map((e) => colors.get(e)!);
		}
	}
	if (mark === 'rect') {
		const vals = panels.flatMap((p) => p.cells.map((c) => c.value));
		out.colorbar = { title: defaultTitle(color!), domain: [Math.min(...vals), Math.max(...vals)] };
	}
	return out;
}

/** An annotated cell's text: a count as a whole number, a mean to one decimal. */
export const cellText = (agg: Aggregate, value: number) =>
	agg === 'count' ? String(value) : value.toFixed(1);

/**
 * A heatmap cell's colour as matplotlib and seaborn draw it: viridis at the value's place between the
 * lowest and highest cell, as [r, g, b] floats (a luminance rule on 8-bit colours can flip a cell).
 */
export function cellColor(r: Rendered, value: number): readonly [number, number, number] {
	const [lo, hi] = r.colorbar!.domain;
	// Every cell the same value: matplotlib's Normalize gives 0 (the lowest colour), Vega's scale the
	// middle of its range.
	if (hi === lo) return sampleColormap(VIRIDIS_RGB, r.style === 'altair' ? 0.5 : 0);
	return sampleColormap(VIRIDIS_RGB, (value - lo) / (hi - lo));
}
