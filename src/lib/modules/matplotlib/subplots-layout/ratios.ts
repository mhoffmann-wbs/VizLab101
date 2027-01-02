// The second example: two panels of different heights, the season's captures per day over the daily
// wind, with a shared or separate x axis and an optional colour bar on the lower panel. STATES holds
// the Axes positions matplotlib's constrained layout computes for each of the 16 states the lesson
// offers (8 × 6 in, `ax.get_position().extents`, rounded to 4 decimals); subplots-layout.test.ts
// reruns the snippet in .venv for every one and compares. The marks are a sketch of the real data.
import { column } from '#lib/data/index.ts';
import { SEASON, doyOf } from '#lib/data/skerryholm.ts';

export const RATIOS = [1, 2, 3, 4] as const;
export type Ratio = (typeof RATIOS)[number];
export type Toggle = 'on' | 'off';

/** The figure in points: figsize=(8, 6) at 72 pt per inch. */
export const FIG = { W: 576, H: 432, widthIn: 8, heightIn: 6 } as const;

/** [x0, y0, x1, y1] as fractions of the figure, origin bottom left (`get_position().extents`). */
export type Extents = [number, number, number, number];
export interface State {
	top: Extents;
	bottom: Extents;
	/** The colour bar's Axes, when there is one. */
	bar?: Extents;
}
export const key = (ratio: number, shared: boolean, bar: boolean) =>
	`${ratio}-${shared ? 'shared' : 'own'}-${bar ? 'bar' : 'none'}`;

export const STATES: Record<string, State> = {
	'1-shared-none': {
		top: [0.0802, 0.5371, 0.9948, 0.9558],
		bottom: [0.0802, 0.0904, 0.9948, 0.5091]
	},
	'1-shared-bar': {
		top: [0.0802, 0.5371, 0.8779, 0.9558],
		bottom: [0.0802, 0.0904, 0.8779, 0.5091],
		bar: [0.9178, 0.0904, 0.9335, 0.5091]
	},
	'1-own-none': { top: [0.0748, 0.5498, 0.9948, 0.9558], bottom: [0.0748, 0.0904, 0.9948, 0.4964] },
	'1-own-bar': {
		top: [0.0748, 0.5498, 0.8784, 0.9558],
		bottom: [0.0748, 0.0904, 0.8784, 0.4964],
		bar: [0.9186, 0.0904, 0.9338, 0.4964]
	},
	'2-shared-none': {
		top: [0.0748, 0.3976, 0.9948, 0.9558],
		bottom: [0.0748, 0.0904, 0.9948, 0.3695]
	},
	'2-shared-bar': {
		top: [0.0748, 0.3995, 0.8667, 0.9558],
		bottom: [0.0748, 0.0904, 0.8667, 0.3685],
		bar: [0.9063, 0.0904, 0.9167, 0.3685]
	},
	'2-own-none': { top: [0.0748, 0.4145, 0.9948, 0.9558], bottom: [0.0748, 0.0904, 0.9948, 0.361] },
	'2-own-bar': {
		top: [0.0748, 0.4145, 0.8834, 0.9558],
		bottom: [0.0748, 0.0904, 0.8834, 0.361],
		bar: [0.9238, 0.0904, 0.934, 0.361]
	},
	'3-shared-none': {
		top: [0.0748, 0.3278, 0.9948, 0.9558],
		bottom: [0.0748, 0.0904, 0.9948, 0.2997]
	},
	'3-shared-bar': {
		top: [0.0748, 0.3278, 0.8856, 0.9558],
		bottom: [0.0748, 0.0904, 0.8856, 0.2997],
		bar: [0.9261, 0.0904, 0.934, 0.2997]
	},
	'3-own-none': { top: [0.0748, 0.3468, 0.9948, 0.9558], bottom: [0.0748, 0.0904, 0.9948, 0.2934] },
	'3-own-bar': {
		top: [0.0748, 0.3468, 0.8858, 0.9558],
		bottom: [0.0748, 0.0904, 0.8858, 0.2934],
		bar: [0.9264, 0.0904, 0.934, 0.2934]
	},
	'4-shared-none': {
		top: [0.0748, 0.2872, 0.9948, 0.9558],
		bottom: [0.0748, 0.0904, 0.9948, 0.2575]
	},
	'4-shared-bar': {
		top: [0.0748, 0.2872, 0.8871, 0.9558],
		bottom: [0.0748, 0.0904, 0.8871, 0.2575],
		bar: [0.9277, 0.0904, 0.934, 0.2575]
	},
	'4-own-none': { top: [0.0748, 0.3077, 0.9948, 0.9558], bottom: [0.0748, 0.0904, 0.9948, 0.2524] },
	'4-own-bar': {
		top: [0.0748, 0.3077, 0.8873, 0.9558],
		bottom: [0.0748, 0.0904, 0.8873, 0.2524],
		bar: [0.9279, 0.0904, 0.934, 0.2524]
	}
};

/** An Axes' size in inches. */
export const sizeIn = ([x0, y0, x1, y1]: Extents) => ({
	w: (x1 - x0) * FIG.widthIn,
	h: (y1 - y0) * FIG.heightIn
});

// The data, as the snippet reads it: 2026-03-15 to 2026-11-15, one row per day.
const doy0 = doyOf(SEASON.from);
export const DAYS = doyOf(SEASON.to) - doy0 + 1;
const dayOf = (date: string) => doyOf(date) - doy0;
const perDay = new Array<number>(DAYS).fill(0);
for (const t of column('captures', 'caught_at') as string[]) perDay[dayOf(t.slice(0, 10))]++;
export const PER_DAY = perDay;
const wind = new Array<number>(DAYS).fill(0);
const dates = column('weather', 'date') as string[];
const knots = column('weather', 'wind_kn') as number[];
dates.forEach((d, i) => {
	const k = dayOf(d);
	if (k >= 0 && k < DAYS) wind[k] = knots[i];
});
export const WIND = wind;
/** The month starts April to November as tick positions (day index) and labels, as the date axis has them. */
export const MONTH_TICKS = [4, 5, 6, 7, 8, 9, 10, 11].map((m) => {
	const mm = String(m).padStart(2, '0');
	return { day: dayOf(`2026-${mm}-01`), label: `2026-${mm}` };
});
