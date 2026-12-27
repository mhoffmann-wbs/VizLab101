// The 323 blackcaps as `sns.scatterplot(x="wing_mm", y="mass_g")` with `hue`, `size` and `style`,
// mapped the way seaborn 0.13 maps them (without `set_theme`): a numeric column (`fat`, int64) becomes
// a range, sorted (hue: the "ch:" cubehelix colormap, light to dark; size: 18 to 72 pt², linear from
// the smallest to the largest value), a text column (`sex`, `age`) a list in order of first
// appearance (hue: matplotlib's colour cycle; size: the same 72 to 18 pt², largest first; style: the
// markers "o", "X"). relational.test.ts pins every point and every legend entry in .venv.
import { skerryholm } from '#lib/data/index.ts';
import { contrastRatio } from '#lib/viz/contrast.ts';
import { TAB10 } from '#lib/viz/palettes.ts';
import { mplLimits, mplNbins, mplTicks } from '#lib/viz/ticks.ts';

const captures = skerryholm.find((t) => t.name === 'captures')!;
const col = (name: string) => captures.columns.findIndex((c) => c.name === name);
const [iSpecies, iWing, iMass, iFat, iSex, iAge] = [
	'species',
	'wing_mm',
	'mass_g',
	'fat',
	'sex',
	'age'
].map(col);

export interface Bird {
	wing_mm: number;
	mass_g: number;
	fat: number;
	sex: string;
	age: string;
}

/** The blackcaps in the order of captures.csv (the order seaborn draws them in). */
export const BIRDS: Bird[] = captures.rows
	.filter((r) => r[iSpecies] === 'BLACA')
	.map((r) => ({
		wing_mm: r[iWing] as number,
		mass_g: r[iMass] as number,
		fat: r[iFat] as number,
		sex: r[iSex] as string,
		age: r[iAge] as string
	}));

export const COLUMNS = ['fat', 'sex', 'age'] as const;
export type Column = (typeof COLUMNS)[number];
export type Pick = 'none' | Column;
export const HUES: Pick[] = ['none', 'fat', 'sex', 'age'];
export const SIZES: Pick[] = ['none', 'fat', 'sex', 'age'];
/** `style` takes a category; fat (six markers) stays out of the lesson. */
export const STYLES: Pick[] = ['none', 'sex', 'age'];

export interface State {
	hue: Pick;
	size: Pick;
	style: Pick;
}

/** seaborn's rule: a numeric column is a range (sorted), anything else a list (order of appearance). */
export const isNumeric = (c: Column) => c === 'fat';

/** The levels seaborn finds in a column. */
export function levels(c: Column): (number | string)[] {
	const values = BIRDS.map((b) => b[c]);
	const unique = [...new Set(values)];
	return isNumeric(c) ? (unique as number[]).sort((a, b) => a - b) : unique;
}

export const count = (c: Column, level: number | string) =>
	BIRDS.filter((b) => b[c] === level).length;

// ---- hue -----------------------------------------------------------------------------------------

/**
 * seaborn's default colormap for a numeric hue (`"ch:"`, cubehelix from light to dark) at fat 0 … 5:
 * `Normalize` maps the smallest fat to 0 and the largest to 1, so these are the colormap at 0, 0.2, …, 1.
 */
export const CUBEHELIX = ['#edd1cb', '#daa4ac', '#bd7a98', '#945785', '#613969', '#2d1e3e'];
/** The same with `palette="ch:light=.55"`: the light end darker, the dark end as it was. */
export const CUBEHELIX_55 = ['#b77495', '#a1608b', '#854d7e', '#683d6e', '#492d58', '#2d1e3e'];
/** Without `hue`, every point gets the first colour of matplotlib's cycle. */
export const DEFAULT_COLOUR = TAB10[0];
/** The legend's markers for size and style when `hue` is in use: seaborn's `".2"`. */
export const LEGEND_GREY = '#333333';

export function hueOf(c: Pick, level: number | string): string {
	if (c === 'none') return DEFAULT_COLOUR;
	const ls = levels(c);
	if (isNumeric(c)) {
		const [lo, hi] = [ls[0] as number, ls.at(-1) as number];
		return CUBEHELIX[Math.round(((level as number) - lo) / ((hi - lo) / 5))];
	}
	return TAB10[ls.indexOf(level)];
}

/** matplotlib's `axes.facecolor`, and the edge seaborn draws round each point: what the colours sit on. */
export const AXES_FACE = '#ffffff';

/** WCAG contrast of a colour against the white Axes. */
export const onWhite = (hex: string) => contrastRatio(hex, AXES_FACE);

// ---- size ----------------------------------------------------------------------------------------

/** Marker area in pt² without `size` (`lines.markersize` 6, squared). */
export const DEFAULT_AREA = 36;
/** scatterplot's default size range: 0.5 and 2 times the default area. */
export const AREA_RANGE: [number, number] = [18, 72];

/**
 * A numeric column: linear from the smallest value (18 pt²) to the largest (72 pt²), not from 0. A
 * category: 72 to 18 in steps, the first level in the data the largest.
 */
export function areaOf(c: Pick, level: number | string): number {
	if (c === 'none') return DEFAULT_AREA;
	const [lo, hi] = AREA_RANGE;
	const ls = levels(c);
	if (isNumeric(c)) {
		const [min, max] = [ls[0] as number, ls.at(-1) as number];
		return lo + (((level as number) - min) / (max - min)) * (hi - lo);
	}
	const k = ls.indexOf(level);
	return ls.length === 1 ? hi : hi - (k / (ls.length - 1)) * (hi - lo);
}

// ---- style ---------------------------------------------------------------------------------------

/** seaborn's first two default markers. */
export const MARKERS = ['o', 'X'] as const;
export type Marker = (typeof MARKERS)[number];

export function markerOf(c: Pick, level: number | string): Marker {
	if (c === 'none') return 'o';
	return MARKERS[levels(c).indexOf(level)];
}

/** matplotlib's "X" (a filled x), in units of the marker's size (its box is 1 × 1, y up). */
export const X_PATH: [number, number][] = [
	[-0.25, -0.5],
	[0, -0.25],
	[0.25, -0.5],
	[0.5, -0.25],
	[0.25, 0],
	[0.5, 0.25],
	[0.25, 0.5],
	[0, 0.25],
	[-0.25, 0.5],
	[-0.5, 0.25],
	[-0.25, 0],
	[-0.5, -0.25]
];

// ---- every point and the legend ------------------------------------------------------------------

export interface Point {
	x: number;
	y: number;
	colour: string;
	/** Area in pt² (matplotlib's `s`); the marker is √area pt wide. */
	area: number;
	marker: Marker;
}

export function points(st: State): Point[] {
	return BIRDS.map((b) => ({
		x: b.wing_mm,
		y: b.mass_g,
		colour: hueOf(st.hue, st.hue === 'none' ? 0 : b[st.hue]),
		area: areaOf(st.size, st.size === 'none' ? 0 : b[st.size]),
		marker: markerOf(st.style, st.style === 'none' ? 0 : b[st.style])
	}));
}

/** The columns in use, in seaborn's order (hue, size, style), each once. */
export function used(st: State): Column[] {
	const out: Column[] = [];
	for (const c of [st.hue, st.size, st.style]) if (c !== 'none' && !out.includes(c)) out.push(c);
	return out;
}

export interface LegendEntry {
	column: Column;
	level: number | string;
	colour: string;
	area: number;
	marker: Marker;
}

/**
 * seaborn's legend: one entry per level of each column in use (fat has 6 levels, so "auto" lists
 * them all). A column on two channels gets one set of entries that shows both. With one column the
 * legend's title is its name; with more, the title is empty and each column's name is an entry.
 * Entries for size or style are drawn in the first colour, or in dark grey once `hue` is in use.
 */
export function legend(st: State): {
	title: string;
	groups: { column: Column; entries: LegendEntry[] }[];
} {
	const cols = used(st);
	const groups = cols.map((column) => ({
		column,
		entries: levels(column).map((level) => ({
			column,
			level,
			colour:
				st.hue === column ? hueOf(column, level) : st.hue === 'none' ? DEFAULT_COLOUR : LEGEND_GREY,
			area: st.size === column ? areaOf(column, level) : DEFAULT_AREA,
			marker: st.style === column ? markerOf(column, level) : 'o'
		}))
	}));
	return { title: cols.length === 1 ? cols[0] : '', groups };
}

/** The legend's texts in seaborn's order (what `ax.get_legend().get_texts()` returns). */
export function legendTexts(st: State): string[] {
	const { groups } = legend(st);
	return groups.flatMap((g) => [
		...(groups.length > 1 ? [g.column] : []),
		...g.entries.map((e) => String(e.level))
	]);
}

/** How many looks a reader has to tell apart: the product of the levels of the columns in use. */
export const combinations = (st: State) => used(st).reduce((n, c) => n * levels(c).length, 1);

// ---- Axes ----------------------------------------------------------------------------------------

/** The default figure's Axes in points (6.4 × 4.8 in at the default subplot fractions). */
export const AXES_PT = { width: 6.4 * 0.775 * 72, height: 4.8 * 0.77 * 72 };
const wings = BIRDS.map((b) => b.wing_mm);
const masses = BIRDS.map((b) => b.mass_g);
export const X_DOMAIN = mplLimits(Math.min(...wings), Math.max(...wings));
export const Y_DOMAIN = mplLimits(Math.min(...masses), Math.max(...masses));
export const X_TICKS = mplTicks(...X_DOMAIN, { nbins: mplNbins(6.4 * 0.775, 'x') }).filter(
	(t) => t >= X_DOMAIN[0] && t <= X_DOMAIN[1]
);
export const Y_TICKS = mplTicks(...Y_DOMAIN, { nbins: mplNbins(4.8 * 0.77, 'y') }).filter(
	(t) => t >= Y_DOMAIN[0] && t <= Y_DOMAIN[1]
);

/** Pearson's r of two columns of the blackcaps. */
export function pearson(a: (b: Bird) => number, b: (b: Bird) => number): number {
	const xs = BIRDS.map(a);
	const ys = BIRDS.map(b);
	const mx = xs.reduce((s, v) => s + v, 0) / xs.length;
	const my = ys.reduce((s, v) => s + v, 0) / ys.length;
	let sxy = 0;
	let sxx = 0;
	let syy = 0;
	for (let i = 0; i < xs.length; i++) {
		sxy += (xs[i] - mx) * (ys[i] - my);
		sxx += (xs[i] - mx) ** 2;
		syy += (ys[i] - my) ** 2;
	}
	return sxy / Math.sqrt(sxx * syy);
}

// ---- The code ------------------------------------------------------------------------------------

export const PREAMBLE = String.raw`import pandas as pd
import seaborn as sns

captures = pd.read_csv("captures.csv")
blackcaps = captures[captures["species"] == "BLACA"]
`;

export function call(st: State): string {
	const args = ['blackcaps', 'x="wing_mm"', 'y="mass_g"'];
	for (const k of ['hue', 'size', 'style'] as const)
		if (st[k] !== 'none') args.push(`${k}="${st[k]}"`);
	return `sns.scatterplot(${args.join(', ')})`;
}

export function code(st: State): string {
	return `${PREAMBLE}\n${call(st)}\n`;
}

export function allStates(): State[] {
	const out: State[] = [];
	for (const hue of HUES)
		for (const size of SIZES) for (const style of STYLES) out.push({ hue, size, style });
	return out;
}
