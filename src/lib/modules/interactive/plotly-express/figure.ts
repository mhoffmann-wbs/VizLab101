// All 4,499 captures as `px.scatter(captures, x="wing_mm", y="mass_g", color=…)` builds them, and the
// legend clicks plotly.js answers. What px writes into the figure (plotly 7.3) is pinned against
// .venv in plotly-express.test.ts:
//  - A text column on `color` → one trace per level, in the order the levels first appear in the
//    file, each named after its level, with its own `legendgroup` and a colour from the template's
//    colorway (10 colours, then from the start again: level 11 gets level 1's colour).
//  - A numeric column → one trace whose `marker.color` is the column, on a `coloraxis` with the
//    template's sequential scale (plasma) and a colour bar instead of a legend entry.
//  - No colour → one trace, no name, `showlegend=False`.
//  - Over 1,000 rows px draws with WebGL: every trace is a `scattergl`.
//  - Each trace gets a `hovertemplate` naming its columns: `species=ROBIN<br>wing_mm=%{x}<br>…`.
// What plotly.js does with it is not in Python, so it's checked in the browser (PLAN.md): a click on
// a legend entry sets that trace's `visible` to "legendonly", a double-click shows that trace alone
// (or all again), and the axes autorange to the visible traces. `autorange` below copies plotly.js's
// rule only roughly (5 % of the axis plus the marker radius on each side); the lesson never states
// the range it draws, only the data it fits.
import { skerryholm } from '#lib/data/index.ts';
import { sampleStops } from '#lib/viz/palettes.ts';

const captures = skerryholm.find((t) => t.name === 'captures')!;
const col = (name: string) => captures.columns.findIndex((c) => c.name === name);
const [iSpecies, iAge, iFat, iWing, iMass] = ['species', 'age', 'fat', 'wing_mm', 'mass_g'].map(
	col
);

export interface Bird {
	species: string;
	age: string;
	fat: number;
	wing_mm: number;
	mass_g: number;
}

/** Every capture, in the order of captures.csv. */
export const BIRDS: Bird[] = captures.rows.map((r) => ({
	species: r[iSpecies] as string,
	age: r[iAge] as string,
	fat: r[iFat] as number,
	wing_mm: r[iWing] as number,
	mass_g: r[iMass] as number
}));

export const COLOURS = ['none', 'age', 'species', 'fat'] as const;
export type Colour = (typeof COLOURS)[number];
type Discrete = 'age' | 'species';
export const isDiscrete = (c: Colour): c is Discrete => c === 'age' || c === 'species';

/**
 * The template "plotly": its colorway, spelled as the template spells it (px copies the strings, so
 * `trace.marker.color` prints `#EF553B`; the same colours as `PLOTLY`), and the look of its plot area.
 */
export const COLORWAY = [
	'#636efa',
	'#EF553B',
	'#00cc96',
	'#ab63fa',
	'#FFA15A',
	'#19d3f3',
	'#FF6692',
	'#B6E880',
	'#FF97FF',
	'#FECB52'
];
export const TEMPLATE = { plotBg: '#e5ecf6', grid: '#ffffff', font: '#2a3f5f' };
/** `px.colors.sequential.Plasma`, the template's `colorscale.sequential`: ten even stops. */
export const PLASMA = [
	'#0d0887',
	'#46039f',
	'#7201a8',
	'#9c179e',
	'#bd3786',
	'#d8576b',
	'#ed7953',
	'#fb9f3a',
	'#fdca26',
	'#f0f921'
];
/** Above this many rows px's `render_mode="auto"` picks WebGL. */
export const WEBGL_ROWS = 1000;
/** plotly's default marker size: 6 px across. */
export const MARKER_PX = 6;

export interface Trace {
	/** `trace.name` ("" without colour). */
	name: string;
	type: 'scattergl' | 'scatter';
	/** Indices into BIRDS, in file order. */
	rows: number[];
	/** `marker.color`: one colour, or null when it is the column (a coloraxis colours each point). */
	colour: string | null;
	showlegend: boolean;
	hovertemplate: string;
}

const XY = 'wing_mm=%{x}<br>mass_g=%{y}';
const traceType = () => (BIRDS.length > WEBGL_ROWS ? 'scattergl' : 'scatter');

/** The levels of a text column in order of first appearance (px's order without `category_orders`). */
export function levels(c: Discrete): string[] {
	return [...new Set(BIRDS.map((b) => b[c]))];
}

/** `fig.data`: the traces px builds for one choice of `color`. */
export function traces(c: Colour): Trace[] {
	const all = BIRDS.map((_, i) => i);
	if (c === 'none')
		return [
			{
				name: '',
				type: traceType(),
				rows: all,
				colour: COLORWAY[0],
				showlegend: false,
				hovertemplate: `${XY}<extra></extra>`
			}
		];
	if (c === 'fat')
		return [
			{
				name: '',
				type: traceType(),
				rows: all,
				colour: null,
				showlegend: false,
				hovertemplate: `${XY}<br>fat=%{marker.color}<extra></extra>`
			}
		];
	return levels(c).map((level, k) => ({
		name: level,
		type: traceType(),
		rows: all.filter((i) => BIRDS[i][c] === level),
		colour: COLORWAY[k % COLORWAY.length],
		showlegend: true,
		hovertemplate: `${c}=${level}<br>${XY}<extra></extra>`
	}));
}

/** The colour axis of `color="fat"`: plotly.js maps cmin…cmax (the data's) onto the stops in RGB. */
export const FAT_RANGE: [number, number] = [
	Math.min(...BIRDS.map((b) => b.fat)),
	Math.max(...BIRDS.map((b) => b.fat))
];
export const fatColour = (fat: number) =>
	sampleStops(PLASMA, (fat - FAT_RANGE[0]) / (FAT_RANGE[1] - FAT_RANGE[0]));

export const pointColour = (t: Trace, row: number) => t.colour ?? fatColour(BIRDS[row].fat);

/** The traces sharing each colour, for the colours more than one trace has. */
export function sharedColours(ts: Trace[]): { colour: string; names: string[] }[] {
	const by = new Map<string, string[]>();
	for (const t of ts) if (t.colour) by.set(t.colour, [...(by.get(t.colour) ?? []), t.name]);
	return [...by]
		.filter(([, names]) => names.length > 1)
		.map(([colour, names]) => ({ colour, names }));
}

// ---- The legend ----------------------------------------------------------------------------------

/** A click on a legend entry: that trace between visible and "legendonly". */
export function toggle(visible: boolean[], i: number): boolean[] {
	return visible.map((v, k) => (k === i ? !v : v));
}

/** A double-click ("toggleothers"): that trace alone, or every trace if it already was alone. */
export function isolate(visible: boolean[], i: number): boolean[] {
	const alone = visible.every((v, k) => v === (k === i));
	return visible.map((_, k) => alone || k === i);
}

// ---- What's visible ------------------------------------------------------------------------------

export interface Extent {
	birds: number;
	x: [number, number];
	y: [number, number];
}

/** The birds the visible traces hold and the range of their data (what autorange fits). */
export function extent(ts: Trace[], visible: boolean[]): Extent | null {
	const rows = ts.filter((_, k) => visible[k]).flatMap((t) => t.rows);
	if (!rows.length) return null;
	const xs = rows.map((i) => BIRDS[i].wing_mm);
	const ys = rows.map((i) => BIRDS[i].mass_g);
	return {
		birds: rows.length,
		x: [Math.min(...xs), Math.max(...xs)],
		y: [Math.min(...ys), Math.max(...ys)]
	};
}

/** The heaviest visible bird: the point at the top of the y axis. */
export function heaviest(ts: Trace[], visible: boolean[]): { trace: Trace; row: number } | null {
	let best: { trace: Trace; row: number } | null = null;
	for (const [k, t] of ts.entries()) {
		if (!visible[k]) continue;
		for (const row of t.rows)
			if (best === null || BIRDS[row].mass_g > BIRDS[best.row].mass_g) best = { trace: t, row };
	}
	return best;
}

/**
 * An axis range that holds [lo, hi] with a margin on each side of 5 % of the axis' length plus the
 * marker radius, roughly as plotly.js pads markers. Not pinned: the lesson doesn't state it.
 */
export function autorange([lo, hi]: [number, number], lengthPx: number): [number, number] {
	if (hi === lo) return [lo - 1, hi + 1];
	const pad = 0.05 * lengthPx + MARKER_PX / 2;
	const k = (hi - lo) / Math.max(1, lengthPx - 2 * pad);
	return [lo - pad * k, hi + pad * k];
}

// ---- Hover ---------------------------------------------------------------------------------------

/**
 * The hover label's lines: the trace's hovertemplate with the bird's values in it, split at `<br>`;
 * `<extra></extra>` (the empty box for the trace name) left out.
 */
export function hoverLines(t: Trace, row: number): string[] {
	const b = BIRDS[row];
	return t.hovertemplate
		.replace('<extra></extra>', '')
		.replace('%{x}', String(b.wing_mm))
		.replace('%{y}', String(b.mass_g))
		.replace('%{marker.color}', String(b.fat))
		.split('<br>');
}

// ---- The code ------------------------------------------------------------------------------------

export const PREAMBLE = String.raw`import pandas as pd
import plotly.express as px

captures = pd.read_csv("captures.csv")
`;

export function call(c: Colour): string {
	const args = ['captures', 'x="wing_mm"', 'y="mass_g"'];
	if (c !== 'none') args.push(`color="${c}"`);
	return `fig = px.scatter(${args.join(', ')})`;
}

/** The lesson's code: it ends with `fig`, so the panel draws the figure with plotly.js. */
export function code(c: Colour): string {
	return `${PREAMBLE}\n${call(c)}\nfig\n`;
}
