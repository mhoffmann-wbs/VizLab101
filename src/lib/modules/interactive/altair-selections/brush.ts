// Linked brushing in Altair: a bar chart of the captures per day with an interval selection on x
// (`alt.selection_interval(encodings=["x"])`), and below it all 4,499 captures, wing against mass,
// linked to the brush in one of three ways:
//  - highlight: `color=alt.when(brush).then(…).otherwise(…)` on both charts. Every bird keeps its
//    place, the brushed ones in Vega's blue, the others light grey; the axes stay the season's. Vega
//    draws the points in data order (by time), so later grey birds lie on top of earlier blue ones.
//  - layer: every bird in grey, and on top a second layer of the same chart with
//    `transform_filter(brush)` in the circle's default blue. Same axes, the brushed birds on top.
//  - filter: `transform_filter(brush)` on the scatter. Only the brushed birds are left, and the axes
//    fit them (Vega-Lite's quantitative scale: zero included, made nice).
// What Vega does with the spec Altair writes is pinned headless in altair-selections.test.ts (the
// brush goes in as the selection's `value`, so the test reads the same state the lesson draws):
//  - The brush is stored as an interval of dates on the field the bars are drawn from,
//    `yearmonthdate_caught_at` (the start of each day, local time). A bird is in the brush when the
//    start of its day is, both ends included ("R" in vega-selections). So a day counts when the
//    brush covers the left edge of its bar, and the lesson's brush runs from the start of its first
//    day to noon of its last one (the start of the day after would count that day too).
//  - With no brush, every bird passes (`empty=True`, the default): all blue, all shown.
// The dates in captures.csv have no time zone, so Vega reads them as local time, as it reads the
// DateTime of the brush: the days are the file's days wherever the page is opened.
import { skerryholm } from '#lib/data/index.ts';
import { SEASON, doyOf, dateOf } from '#lib/data/skerryholm.ts';

const captures = skerryholm.find((t) => t.name === 'captures')!;
const col = (name: string) => captures.columns.findIndex((c) => c.name === name);
const [iAt, iSpecies, iWing, iMass] = ['caught_at', 'species', 'wing_mm', 'mass_g'].map(col);

export interface Bird {
	/** Day of the year of `caught_at`. */
	doy: number;
	species: string;
	wing_mm: number;
	mass_g: number;
}

/** Every capture, in the order of captures.csv (by time: the order Vega draws them in). */
export const BIRDS: Bird[] = captures.rows.map((r) => ({
	doy: doyOf((r[iAt] as string).slice(0, 10)),
	species: r[iSpecies] as string,
	wing_mm: r[iWing] as number,
	mass_g: r[iMass] as number
}));

/** First and last day of the season: the days chart runs from the start of one to the end of the other. */
export const FIRST = doyOf(SEASON.from);
export const LAST = doyOf(SEASON.to);

/** Captures per day of the year (days without a capture have no bar). */
export const PER_DAY: Map<number, number> = BIRDS.reduce(
	(m, b) => m.set(b.doy, (m.get(b.doy) ?? 0) + 1),
	new Map<number, number>()
);

/** A brush over whole days, `from` to `to` (days of the year, both included); null: no brush. */
export type Brush = { from: number; to: number } | null;
export const LINKS = ['highlight', 'layer', 'filter'] as const;
export type Link = (typeof LINKS)[number];

/** The lesson's buttons: no brush, three months and the fall (14 October). */
export const PRESETS = {
	none: null,
	may: { from: doyOf('2026-05-01'), to: doyOf('2026-05-31') },
	aug: { from: doyOf('2026-08-01'), to: doyOf('2026-08-31') },
	oct: { from: doyOf('2026-10-01'), to: doyOf('2026-10-31') },
	fall: { from: doyOf('2026-10-14'), to: doyOf('2026-10-14') }
} as const satisfies Record<string, Brush>;
export type Preset = keyof typeof PRESETS;

/** Whether a bird of day `doy` passes the brush (an empty brush lets every bird through). */
export const inBrush = (brush: Brush, doy: number) =>
	brush === null || (brush.from <= doy && doy <= brush.to);

/** The birds the filter leaves (all of them without a brush). */
export const picked = (brush: Brush) => BIRDS.filter((b) => inBrush(brush, b.doy));

/** A wing over 100 mm: the thrushes (wing_mm is bimodal across species, data/skerryholm.ts). */
export const THRUSH_WING = 100;

/** Vega's look, as vega-embed draws the chart: the colours the code names, Vega's brush. */
export const VEGA = {
	/** Vega's first category colour (tableau10), the bars' default; `alt.value("#4c78a8")`. */
	blue: '#4c78a8',
	/** `alt.value("lightgray")`: CSS lightgray. */
	grey: '#d3d3d3',
	background: '#ffffff',
	/** The brush rectangle: fill #333 at 12.5 % opacity. */
	brush: '#333333',
	brushOpacity: 0.125,
	/** Circle marks are drawn at 70 % opacity (Vega-Lite's default for unaggregated points). */
	opacity: 0.7,
	/** `mark_circle(size=12)`: an area of 12 px². */
	size: 12
} as const;

// ---- The code ------------------------------------------------------------------------------------

const [Y, M] = [0, 1];
const parts = (doy: number) => dateOf(doy).split('-').map(Number);

/** `alt.DateTime(year=2026, month=5, date=1)`, with `hours=12` for the end of the brush. */
function dateTime(doy: number, noon = false) {
	const p = parts(doy);
	return `alt.DateTime(year=${p[Y]}, month=${p[M]}, date=${p[2]}${noon ? ', hours=12' : ''})`;
}

export const PREAMBLE = String.raw`import altair as alt
import pandas as pd

captures = pd.read_csv("captures.csv")
`;

/** The selection: with a brush, its `value` puts the lesson's brush on the chart as it opens. */
export function selection(brush: Brush): string {
	if (brush === null) return `brush = alt.selection_interval(name="brush", encodings=["x"])`;
	return [
		'brush = alt.selection_interval(',
		'    name="brush",',
		'    encodings=["x"],',
		`    value={"x": [${dateTime(brush.from)},`,
		`                 ${dateTime(brush.to, true)}]},`,
		')'
	].join('\n');
}

export const HIGHLIGHT = `highlight = alt.when(brush).then(alt.value("${VEGA.blue}")).otherwise(alt.value("lightgray"))`;

export const DAYS = String.raw`days = alt.Chart(captures).mark_bar().encode(
    x=alt.X("yearmonthdate(caught_at):T", title="day"),
    y=alt.Y("count()", title="captures"),
    color=highlight,
).add_params(brush).properties(width=560, height=110)`;

export function birds(link: Link): string {
	if (link === 'layer')
		return String.raw`base = alt.Chart(captures).mark_circle(size=${VEGA.size}).encode(x="wing_mm", y="mass_g")
birds = alt.layer(
    base.encode(color=alt.value("lightgray")),
    base.transform_filter(brush),
).properties(width=560, height=280)`;
	const enc = ['    x="wing_mm",', '    y="mass_g",'];
	if (link === 'highlight') enc.push('    color=highlight,');
	const filter = link === 'filter' ? '.transform_filter(brush)' : '';
	return `birds = alt.Chart(captures).mark_circle(size=${VEGA.size}).encode(\n${enc.join('\n')}\n)${filter}.properties(width=560, height=280)`;
}

/** The lesson's code: it ends with the chart, so the panel draws it with vega-embed. */
export function code(brush: Brush, link: Link): string {
	return `${PREAMBLE}${selection(brush)}\n${HIGHLIGHT}\n\n${DAYS}\n\n${birds(link)}\n\ndays & birds\n`;
}
