// The season month by month, two ways px makes from one more column: `facet_col="month"` (nine
// panels in one figure) and `animation_frame="month"` (nine frames played one after another), on all
// 4,499 captures coloured by migration strategy. What px writes (plotly 7.3) is pinned against .venv
// in plotly-facets-animation.test.ts:
//  - Facets: one trace per strategy and month that has birds (25: no long-distance bird in March, no
//    short-distance one in July), strategies in order of first appearance, months within them; each
//    on the axes of its panel (`facet_col_wrap=3` puts March top left), axes shared (`matches`), only
//    the first trace of a strategy in the legend; titles `month=3` above the panels.
//  - Animation: one frame per month, each with one trace per strategy *that month has*, and
//    `fig.data` = the first frame's traces. px sets no axis range unless you pass `range_x`/`range_y`.
//    Every trace is a `scatter` (SVG), however many rows.
// What plotly.js 4.4 does when it plays the frames is not in Python; checked in the browser
// (PLAN.md): `Plotly.animate` hands frame trace k to figure trace k (name, points, colour) and
// drops frame traces the figure doesn't have ("trace index ( 2 ) is not a number or is out of
// bounds"); the legend keeps the first frame's entries; the axes keep the first frame's autorange.
// `shown()` copies that. The lesson's own autorange is rough (plotly-express/figure.ts).
import { skerryholm } from '#lib/data/index.ts';
import { COLORWAY } from '../plotly-express/figure.ts';

const table = (name: string) => skerryholm.find((t) => t.name === name)!;
const captures = table('captures');
const species = table('species');
const col = (t: typeof captures, name: string) => t.columns.findIndex((c) => c.name === name);

const strategyOf = new Map(
	species.rows.map((r) => [
		r[col(species, 'code')] as string,
		r[col(species, 'strategy')] as string
	])
);

export interface Bird {
	wing_mm: number;
	mass_g: number;
	strategy: string;
	month: number;
}

/** Every capture with its species' strategy and its month, in file order (time order). */
export const BIRDS: Bird[] = captures.rows.map((r) => ({
	wing_mm: r[col(captures, 'wing_mm')] as number,
	mass_g: r[col(captures, 'mass_g')] as number,
	strategy: strategyOf.get(r[col(captures, 'species')] as string)!,
	month: Number((r[col(captures, 'caught_at')] as string).slice(5, 7))
}));

const firstSeen = <T>(xs: T[]) => [...new Set(xs)];
/** Strategies in order of first appearance: px's trace order (and colours). */
export const STRATEGIES = firstSeen(BIRDS.map((b) => b.strategy));
/** Months in order of first appearance: the panels' and the frames' order. */
export const MONTHS = firstSeen(BIRDS.map((b) => b.month));
export const colourOf = (strategy: string) => COLORWAY[STRATEGIES.indexOf(strategy)];

export interface Trace {
	name: string;
	month: number;
	/** Indices into BIRDS. */
	rows: number[];
	colour: string;
}

const rowsOf = (month: number, strategy: string) =>
	BIRDS.flatMap((b, i) => (b.month === month && b.strategy === strategy ? [i] : []));

// ---- Facets ------------------------------------------------------------------------------------

export interface FacetTrace extends Trace {
	showlegend: boolean;
}

/** `fig.data` of the facets: per strategy, per month with birds of it. */
export function facetTraces(): FacetTrace[] {
	return STRATEGIES.flatMap((s) =>
		MONTHS.map((m) => ({ name: s, month: m, rows: rowsOf(m, s), colour: colourOf(s) }))
			.filter((t) => t.rows.length)
			.map((t, k) => ({ ...t, showlegend: k === 0 }))
	);
}

/** The panel of a month with `facet_col_wrap=3`: row 0 on top, column 0 on the left. */
export const panelOf = (month: number) => {
	const k = MONTHS.indexOf(month);
	return { row: Math.floor(k / 3), col: k % 3 };
};

// ---- Animation ---------------------------------------------------------------------------------

export interface Options {
	/** `range_x=[0, 160], range_y=[0, 200]`. */
	range: boolean;
	/** Every month gets a row for every strategy first (an empty one where none was caught). */
	filled: boolean;
}

export const RANGE = { x: [0, 160] as [number, number], y: [0, 200] as [number, number] };

/** The traces of one frame: one per strategy the month has (every strategy when filled). */
export function frame(month: number, { filled }: Pick<Options, 'filled'>): Trace[] {
	return STRATEGIES.map((s) => ({
		name: s,
		month,
		rows: rowsOf(month, s),
		colour: colourOf(s)
	})).filter((t) => filled || t.rows.length);
}

/** `fig.data`: the first frame's traces. The legend shows these and nothing else. */
export const figureTraces = (o: Pick<Options, 'filled'>) => frame(MONTHS[0], o);

/**
 * What plotly.js draws at a month: frame trace k in figure trace k, for as many traces as the
 * figure has; the rest are dropped.
 */
export function shown(
	month: number,
	o: Pick<Options, 'filled'>
): { drawn: Trace[]; dropped: Trace[] } {
	const n = figureTraces(o).length;
	const f = frame(month, o);
	return { drawn: f.slice(0, n), dropped: f.slice(n) };
}

/** The data range of a set of rows. */
export function extent(rows: number[]): { x: [number, number]; y: [number, number] } {
	const xs = rows.map((i) => BIRDS[i].wing_mm);
	const ys = rows.map((i) => BIRDS[i].mass_g);
	return { x: [Math.min(...xs), Math.max(...xs)], y: [Math.min(...ys), Math.max(...ys)] };
}

/** Without `range_x`/`range_y` the axes keep the first frame's autorange: March's birds. */
export const FIRST = extent(figureTraces({ filled: false }).flatMap((t) => t.rows));

/** Birds of a month beyond the first frame's data: at the edge of March's axes or off them. */
export function beyondFirst(month: number): number {
	return BIRDS.filter(
		(b) =>
			b.month === month &&
			(b.wing_mm < FIRST.x[0] ||
				b.wing_mm > FIRST.x[1] ||
				b.mass_g < FIRST.y[0] ||
				b.mass_g > FIRST.y[1])
	).length;
}

/** px's play button: 500 ms per frame. */
export const FRAME_MS = 500;

// ---- The code ------------------------------------------------------------------------------------

export const PREAMBLE = String.raw`import pandas as pd
import plotly.express as px

captures = pd.read_csv("captures.csv")
species = pd.read_csv("species.csv")
captures = captures.merge(species[["code", "strategy"]], left_on="species", right_on="code")
captures["month"] = pd.to_datetime(captures["caught_at"]).dt.month
`;

export const FILL = String.raw`
# a row for every month and strategy, an empty one where none was caught
grid = pd.MultiIndex.from_product(
    [captures["month"].unique(), captures["strategy"].unique()], names=["month", "strategy"]
).to_frame(index=False)
captures = grid.merge(captures, how="left")
`;

export type Layout = 'facet' | 'animation';

export function call(layout: Layout, o: Options): string {
	const head = 'fig = px.scatter(captures, x="wing_mm", y="mass_g", color="strategy",';
	if (layout === 'facet') return `${head}\n                 facet_col="month", facet_col_wrap=3)`;
	const range = o.range ? ',\n                 range_x=[0, 160], range_y=[0, 200]' : '';
	return `${head}\n                 animation_frame="month"${range})`;
}

/** The lesson's code: it ends with `fig`, so the panel draws the figure with plotly.js. */
export function code(layout: Layout, o: Options): string {
	const fill = layout === 'animation' && o.filled ? FILL : '';
	return `${PREAMBLE}${fill}\n${call(layout, o)}\nfig\n`;
}
