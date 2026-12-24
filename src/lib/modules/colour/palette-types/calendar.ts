// The season as a calendar (one row per month, one cell per day, 15 March to 15 November), coloured
// three ways: captures per day (counts from 1 up: sequential), the east–west part of the wind
// (negative from the west, positive from the east, 0 in between: diverging) and the migrant group
// that made up most of the day's birds (three names, no order: categorical). Each palette type can be
// put on each view, as matplotlib would draw it: `cmap="viridis"` and `cmap="RdBu"` with the default
// Normalize (lowest value to highest), RdBu with `CenteredNorm()` on the wind, and `cmap="tab10"`
// (ten equal bands) on numbers or the first three tab10 colours on the groups.
// palette-types.test.ts pins every number here against pandas and matplotlib.
import { column, type Cell } from '#lib/data/index.ts';
import { SEASON } from '#lib/data/skerryholm.ts';
import type { ChartSpec } from '#lib/gg/spec.ts';
import { DAYS, STRATEGIES, type Strategy } from '#lib/modules/choosing/change-over-time/days.ts';
import { RDBU, TAB10, VIRIDIS, sampleColormap } from '#lib/viz/palettes.ts';

export type View = 'captures' | 'wind' | 'lead';
export type Palette = 'categorical' | 'sequential' | 'diverging';
export const VIEWS: View[] = ['captures', 'wind', 'lead'];
export const PALETTES: Palette[] = ['categorical', 'sequential', 'diverging'];
/** The palette type each view needs. */
export const FIT: Record<View, Palette> = {
	captures: 'sequential',
	wind: 'diverging',
	lead: 'categorical'
};

/** The rows of the calendar: March to November. */
export const MONTHS = [3, 4, 5, 6, 7, 8, 9, 10, 11];

export interface CalendarCell {
	date: string;
	month: number;
	day: number;
	value: number;
}

const cell = (date: string, value: number): CalendarCell => ({
	date,
	month: Number(date.slice(5, 7)),
	day: Number(date.slice(8, 10)),
	value
});

/** Captures per day: the 238 days with at least one bird (a day without one stays empty). */
export const CAPTURES: CalendarCell[] = DAYS.filter((d) => d.total > 0).map((d) =>
	cell(d.date, d.total)
);

/**
 * The group with the most captures that day, as an index into `STRATEGIES` (sorted, as crosstab's
 * columns are). On a tie the first in that order wins, as `idxmax` picks it.
 */
export const LEAD: CalendarCell[] = DAYS.filter((d) => d.total > 0).map((d) => {
	let best = 0;
	STRATEGIES.forEach((s, i) => {
		if (d.n[s] > d.n[STRATEGIES[best]]) best = i;
	});
	return cell(d.date, best);
});
export const GROUPS: readonly Strategy[] = STRATEGIES;

/** Compass point → the direction the wind comes from, in degrees. */
export const ANGLE: Record<string, number> = {
	N: 0,
	NE: 45,
	E: 90,
	SE: 135,
	S: 180,
	SW: 225,
	W: 270,
	NW: 315
};

/** The wind's east–west part in knots: wind_kn × sin(direction); + from the east, − from the west. */
export const WIND: CalendarCell[] = (() => {
	const dates = column('weather', 'date') as string[];
	const dirs = column('weather', 'wind_dir') as string[];
	const kn = column('weather', 'wind_kn') as Cell[];
	const out: CalendarCell[] = [];
	dates.forEach((date, i) => {
		if (date < SEASON.from || date > SEASON.to) return;
		out.push(cell(date, Number(kn[i]) * Math.sin((ANGLE[dirs[i]] * Math.PI) / 180)));
	});
	return out;
})();

export const CELLS: Record<View, CalendarCell[]> = { captures: CAPTURES, wind: WIND, lead: LEAD };

export const extent = (cells: CalendarCell[]): [number, number] => {
	const vs = cells.map((c) => c.value);
	return [Math.min(...vs), Math.max(...vs)];
};

/**
 * Where a value sits on the colour scale, 0–1, as matplotlib normalises it: the lowest value to the
 * highest (`Normalize`), except a diverging map on the wind, which is centred on 0 (`CenteredNorm`:
 * ± the largest distance from 0), so calm days get the middle colour.
 */
export function position(view: View, palette: Palette, v: number): number {
	const [lo, hi] = extent(CELLS[view]);
	if (view === 'wind' && palette === 'diverging') {
		const half = Math.max(Math.abs(lo), Math.abs(hi));
		return (v + half) / (2 * half);
	}
	return (v - lo) / (hi - lo);
}

/** The palette's colours as the lesson and matplotlib draw them. */
export function colour(view: View, palette: Palette, v: number): string {
	// The groups with a categorical palette: one tab10 colour each, as a ListedColormap of three.
	if (view === 'lead' && palette === 'categorical') return TAB10[v];
	const map = palette === 'sequential' ? VIRIDIS : palette === 'diverging' ? RDBU : TAB10;
	return sampleColormap(map, position(view, palette, v));
}

/** The value a diverging palette puts in the middle (its lightest colour). */
export function middle(view: View): number {
	const [lo, hi] = extent(CELLS[view]);
	return view === 'wind' ? 0 : (lo + hi) / 2;
}

/** The four-library panel: captures per net and month, April to September (all 12 nets open). */
export const spec: ChartSpec = {
	table: 'captures',
	derive: { as: 'month', month: 'caught_at' },
	filter: { field: 'month', oneOf: [4, 5, 6, 7, 8, 9] },
	mark: 'rect',
	x: { field: 'month', type: 'ordinal' },
	y: { field: 'net_id', type: 'nominal' },
	color: { aggregate: 'count', type: 'quantitative', title: 'captures' },
	title: 'Captures per net and month'
};
