// The lesson's two choices on the 421 goldcrests (mass against the time of day): which layers to draw
// (the points, the fitted line, or both) and, with both, which one lies on top. One layer is a plain
// spec (the same charts as in grammar/stat-transforms); both is a layered spec whose line has a colour
// of its own. layers.test.ts crosschecks all of them in .venv and pins the numbers the text gives.
import type { ChartSpec, Layer } from '#lib/gg/spec.ts';

export const SHOWS = ['points', 'fit', 'both'] as const;
export type Show = (typeof SHOWS)[number];
export const TOPS = ['line', 'points'] as const;
export type Top = (typeof TOPS)[number];

/** The lesson starts with the line alone: where grammar/stat-transforms left it. */
export const START: { show: Show; top: Top } = { show: 'fit', top: 'line' };

/** The fitted line's colour when it shares the chart with the points (matplotlib's tab:red). */
export const LINE_COLOR = '#d62728';

const base = {
	table: 'captures',
	derive: { as: 'hour', hour: 'caught_at' },
	filter: { field: 'species', oneOf: ['GOLDC'] },
	x: { field: 'hour', type: 'quantitative', scale: { zero: false } },
	y: { field: 'mass_g', type: 'quantitative', scale: { zero: false } }
} satisfies Partial<ChartSpec>;

const POINTS: Layer = { mark: 'point' };
const LINE: Layer = { mark: 'line', fit: 'linear', color: LINE_COLOR };

export function specOf(show: Show, top: Top = 'line'): ChartSpec {
	if (show === 'points') return { ...base, mark: 'point' };
	if (show === 'fit') return { ...base, mark: 'line', fit: 'linear' };
	const layer = top === 'line' ? [POINTS, LINE] : [LINE, POINTS];
	return { ...base, mark: layer[0].mark, layer };
}

/** Every chart the lesson draws, by name. */
export const CHARTS: Record<string, ChartSpec> = {
	points: specOf('points'),
	fit: specOf('fit'),
	lineOnTop: specOf('both', 'line'),
	pointsOnTop: specOf('both', 'points')
};
