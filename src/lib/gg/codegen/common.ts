// Pieces every library's code shares: Python literals, reading the table, the filter, and the pandas
// aggregation that matplotlib, seaborn and plotly need before drawing (Altair aggregates in the spec).
import { binEdges, paletteMap, rowsOf, shapeMap } from '../render.ts';
import {
	barChannels,
	defaultTitle,
	derivesOf,
	isListed,
	filtersOf,
	temporalFields,
	yTitle,
	type ChartSpec,
	type ShapeName
} from '../spec.ts';

export type Library = 'matplotlib' | 'seaborn' | 'plotly' | 'altair';

/** Code for one library, or why it isn't idiomatic there. */
export type Generated = { ok: true; code: string } | { ok: false; reason: string };

/** A Python literal for a string, number or list of them. */
export function py(v: string | number | boolean | (string | number)[]): string {
	if (Array.isArray(v)) return `[${v.map(py).join(', ')}]`;
	if (typeof v === 'boolean') return v ? 'True' : 'False';
	if (typeof v === 'number') return String(v);
	return JSON.stringify(v);
}

/** `df["field"]`. */
export const col = (df: string, field: string) => `${df}[${py(field)}]`;

/** The DataFrame variable: the table's name (`captures = pd.read_csv("captures.csv")`). */
export const dfName = (spec: ChartSpec) => spec.table;

/** `import pandas as pd` + library imports, then read the table (dates parsed) and filter it. */
export function preamble(spec: ChartSpec, imports: string[]): string[] {
	const df = dfName(spec);
	const dates = temporalFields(spec);
	const parse = dates.length ? `, parse_dates=${py(dates)}` : '';
	const lines = [
		'import pandas as pd',
		...imports,
		'',
		`${df} = pd.read_csv("${spec.table}.csv"${parse})`
	];
	const lk = spec.lookup;
	if (lk)
		lines.push(
			`${lk.table} = pd.read_csv("${lk.table}.csv")`,
			`${col(df, lk.field)} = ${col(df, lk.on)}.map(${lk.table}.set_index(${py(lk.key)})[${py(lk.field)}])`
		);
	for (const dv of derivesOf(spec))
		lines.push(
			'month' in dv
				? `${col(df, dv.as)} = ${col(df, dv.month)}.dt.month`
				: 'dayOfMonth' in dv
					? `${col(df, dv.as)} = ${col(df, dv.dayOfMonth)}.dt.day`
					: 'day' in dv
						? `${col(df, dv.as)} = ${col(df, dv.day)}.dt.normalize()`
						: `${col(df, dv.as)} = ${col(df, dv.hour)}.dt.hour + ${col(df, dv.hour)}.dt.minute / 60`
		);
	for (const f of filtersOf(spec))
		lines.push(
			'oneOf' in f
				? `${df} = ${df}[${col(df, f.field)}.isin(${py(f.oneOf)})]`
				: 'lt' in f
					? `${df} = ${df}[${col(df, f.field)} < ${py(f.lt)}]`
					: `${df} = ${df}[${col(df, f.field)} > ${py(f.gt)}]`
		);
	return lines;
}

/** The column holding an aggregated value: "count" for a count, else the field itself. */
export const valueColumn = (spec: ChartSpec) => {
	const { val } = barChannels(spec);
	if (val.stack === 'normalize') return 'share';
	return val.aggregate === 'count' ? 'count' : val.field!;
};

/** The aggregated column before `stack: 'normalize'` turns it into shares. */
const rawValueColumn = (spec: ChartSpec) => {
	const { val } = barChannels(spec);
	return val.aggregate === 'count' ? 'count' : val.field!;
};

/**
 * `.sort_values(…)` for a bar chart's `sort` (on the aggregated Series or DataFrame), else ''. A listed
 * order is `.reindex(list)` on the Series (indexed by category); a DataFrame keeps its rows, and the
 * library is told the order (plotly's `category_orders`).
 */
export function sortValues(spec: ChartSpec, column?: string): string {
	const { cat } = barChannels(spec);
	if (!cat.sort) return '';
	if (isListed(cat.sort)) return column ? '' : `.reindex(${py(cat.sort)})`;
	const by = column ? py(column) : '';
	const desc = cat.sort === 'descending' ? 'ascending=False' : '';
	return `.sort_values(${[by, desc].filter(Boolean).join(', ')})`;
}

/**
 * `data = …`: one row per x (and colour, facet) with the aggregated y in `valueColumn(spec)`, sorted by
 * the keys (groupby sorts). For an unaggregated line, the rows sorted by x (a line joins them in order).
 */
export function aggregated(spec: ChartSpec): string {
	const df = dfName(spec);
	const { cat, val } = spec.mark === 'bar' ? barChannels(spec) : { cat: spec.x, val: spec.y };
	const keys = [spec.column?.field, cat.field, spec.color?.field].filter(Boolean) as string[];
	const by = keys.length === 1 ? py(keys[0]) : py(keys);
	const agg = val.aggregate;
	if (!agg) return `data = ${df}.sort_values(${py(cat.field!)})`;
	const sorted = sortValues(spec, valueColumn(spec));
	const data =
		agg === 'count'
			? `data = ${df}.groupby(${by}).size().reset_index(name="count")${sorted}`
			: `data = ${df}.groupby(${by}, as_index=False)[${py(val.field!)}].${agg}()${sorted}`;
	if (val.stack !== 'normalize') return data;
	// Each bar's segments as shares of the bar.
	const v = py(rawValueColumn(spec));
	return `${data}\ndata["share"] = data[${v}] / data.groupby(${py(cat.field!)})[${v}].transform("sum")`;
}

/**
 * Each row's bin as the bin's left edge, `x // step * step` (bins start on a multiple of the step):
 * the key matplotlib groups by to average per bin.
 */
export function binStart(spec: ChartSpec, df: string): string {
	const { step } = binRange(spec);
	const x = col(df, spec.x.field!);
	return step === 1 ? `${x} // 1` : `${x} // ${step} * ${step}`;
}

/** Hard-coded bin edges of a histogram as start, stop (exclusive) and step. */
export function binRange(spec: ChartSpec): { start: number; end: number; step: number } {
	const values = rowsOf(spec)
		.map((r) => r[spec.x.field!])
		.filter((v): v is number => typeof v === 'number');
	const edges = binEdges(spec.x.bin!, values);
	return { start: edges[0], end: edges.at(-1)!, step: spec.x.bin!.step };
}

/** `df`, or `df.dropna(subset=[field])` when the field has missing values (an ECDF must not count them). */
export function withoutMissing(spec: ChartSpec, field: string): string {
	const df = dfName(spec);
	const missing = rowsOf(spec).some((r) => r[field] === null || r[field] === undefined);
	return missing ? `${df}.dropna(subset=[${py(field)}])` : df;
}

/** Is the field numeric in the data (plotly then draws a continuous axis unless told otherwise)? */
export function numericField(spec: ChartSpec, field: string): boolean {
	return rowsOf(spec).some((r) => typeof r[field] === 'number');
}

export const titles = (spec: ChartSpec) => ({
	x: defaultTitle(spec.x),
	y: yTitle(spec),
	color: spec.color ? defaultTitle(spec.color) : undefined
});

/** A shape channel as a Python dict, category → the library's name for its shape. */
export function shapeDict(spec: ChartSpec, names: Record<ShapeName, string>): string {
	const entries = [...shapeMap(spec)].map(([c, sh]) => `${py(c)}: ${py(names[sh])}`);
	return `{${entries.join(', ')}}`;
}

/** A colour palette as a Python dict, category → hex colour (sorted categories). */
export function paletteDict(spec: ChartSpec): string {
	const entries = [...paletteMap(spec)].map(([c, hex]) => `${py(c)}: ${py(hex)}`);
	return `{${entries.join(', ')}}`;
}

/**
 * "Grey plus one" (`color.highlight`): the rows of the other categories (`others`) and of the
 * highlighted one (`highlight`), so each can be drawn in its colour, the highlight last.
 */
export function highlightSplit(spec: ChartSpec, df: string): string[] {
	const { field, highlight } = spec.color!;
	const c = col(df, field!);
	return [
		`others = ${df}[${c} != ${py(highlight!.value)}]`,
		`highlight = ${df}[${c} == ${py(highlight!.value)}]`
	];
}

/** The library's names for a shape channel's shapes, in the order of its sorted categories. */
export function shapeList(spec: ChartSpec, names: Record<ShapeName, string>): string {
	return py([...shapeMap(spec).values()].map((sh) => names[sh]));
}

/** matplotlib (and seaborn) marker codes. */
export const MPL_MARKERS: Record<ShapeName, string> = {
	circle: 'o',
	triangle: '^',
	square: 's',
	diamond: 'D',
	cross: 'P'
};
/** plotly.js and Vega symbol names (the same five). */
export const SYMBOLS: Record<ShapeName, string> = {
	circle: 'circle',
	triangle: 'triangle-up',
	square: 'square',
	diamond: 'diamond',
	cross: 'cross'
};

/** "the plotting area 4.3 times as wide as high": the comment next to each library's sizing. */
export const aspectNote = (aspect: number) => `the plotting area ${aspect} times as wide as high`;
