// The second example's figure: the captures per day of the 2026 season on a date axis, in a figure
// W × 3.6 in, with the x tick labels written in one of four ways and the view zoomed to the whole
// season, October or one week. matplotlib turns a date into a number (days since 1970-01-01), and an
// AutoDateLocator / AutoDateFormatter pair reads the view's range, never the figure's width: the ticks
// and their text are the same at every width, only the room for them changes. So the tick dates and
// labels below are a table read off matplotlib (ticks-and-formatters.test.ts re-reads it from .venv for
// every state), and the width enters in the overlap of neighbouring labels and the rotated labels'
// extents. The data comes from the captures table, the same numbers `resample("D").size()` gives.
import { column } from '#lib/data/index.ts';
import { maxNLocator, mplLimits, mplNbins } from '#lib/viz/ticks.ts';

export const HEIGHT = 3.6;
export const WIDTH = { min: 2.4, max: 9.6, step: 0.4 } as const;
export const WIDTHS = Array.from(
	{ length: Math.round((WIDTH.max - WIDTH.min) / WIDTH.step) + 1 },
	(_, i) => Math.round((WIDTH.min + i * WIDTH.step) * 10) / 10
);
/** The default subplot fractions, as in the first example. */
const AXES = { left: 0.125, right: 0.9, bottom: 0.11, top: 0.88 };

/** Days since 1970-01-01: the number matplotlib's date axis works in. */
export const dayNumber = (iso: string) => Date.parse(`${iso.slice(0, 10)}T00:00:00Z`) / 864e5;

// ---- the data: captures per day, 0 on days without one ----------------------------------------------

const stamps = column('captures', 'caught_at') as string[];
const first = dayNumber(stamps.reduce((a, b) => (a < b ? a : b)).slice(0, 10));
const last = dayNumber(stamps.reduce((a, b) => (a > b ? a : b)).slice(0, 10));
/** One point per day from the first capture to the last (`resample("D").size()`). */
export const DAILY = Array.from({ length: last - first + 1 }, (_, i) => ({ day: first + i, n: 0 }));
for (const s of stamps) DAILY[dayNumber(s.slice(0, 10)) - first].n++;
export const TOTAL = DAILY.reduce((a, d) => a + d.n, 0);
/** The cumulative share of the season's captures at the end of each day (`daily.cumsum() / daily.sum()`). */
export const SHARE = (() => {
	let run = 0;
	return DAILY.map((d) => ({ day: d.day, n: (run += d.n) / TOTAL }));
})();

export const YS = ['count', 'share'] as const;
export type Y = (typeof YS)[number];
export const Y_CLASSES: Record<Y, string> = { count: 'ScalarFormatter', share: 'PercentFormatter' };

// ---- the views and ways ------------------------------------------------------------------------------

export const VIEWS = ['season', 'october', 'week'] as const;
export type View = (typeof VIEWS)[number];
export const WAYS = ['default', 'rotated', 'month', 'concise'] as const;
export type Way = (typeof WAYS)[number];

/** The x limits of each view, in days (the season's are the data's with a 5 % margin on each side). */
export const XLIMS: Record<View, [number, number]> = {
	season: (() => {
		const [lo, hi] = mplLimits(first, last);
		return [lo, hi] as [number, number];
	})(),
	october: [dayNumber('2026-10-01'), dayNumber('2026-11-01')],
	week: [dayNumber('2026-10-12'), dayNumber('2026-10-19')]
};

/** `ax.set_xlim(…)` for a view, or nothing for the whole season. */
export const XLIM_CODE: Record<View, string> = {
	season: '',
	october: 'ax.set_xlim(pd.Timestamp("2026-10-01"), pd.Timestamp("2026-11-01"))',
	week: 'ax.set_xlim(pd.Timestamp("2026-10-12"), pd.Timestamp("2026-10-19"))'
};

/** What a way leaves on the x axis. */
export const CLASSES: Record<Way, { locator: string; formatter: string }> = {
	default: { locator: 'AutoDateLocator', formatter: 'AutoDateFormatter' },
	rotated: { locator: 'AutoDateLocator', formatter: 'AutoDateFormatter' },
	month: { locator: 'MonthLocator', formatter: 'DateFormatter' },
	concise: { locator: 'AutoDateLocator', formatter: 'ConciseDateFormatter' }
};

interface TickSet {
	ticks: string[];
	labels: string[];
	/** The label's width in points (DejaVu Sans, 10 pt), as its window extent reports it. */
	widths: number[];
	/** The text at the right end of the axis, where ConciseDateFormatter puts what the labels leave out. */
	offset: string;
}

const ticks = (...dates: string[]) => dates;
const SEASON_MONTHS = ticks(
	'2026-04-01',
	'2026-05-01',
	'2026-06-01',
	'2026-07-01',
	'2026-08-01',
	'2026-09-01',
	'2026-10-01',
	'2026-11-01'
);
const OCTOBER_4 = ticks(
	'2026-10-01',
	'2026-10-05',
	'2026-10-09',
	'2026-10-13',
	'2026-10-17',
	'2026-10-21',
	'2026-10-25',
	'2026-10-29',
	'2026-11-01'
);
const WEEK_DAYS = ticks(
	'2026-10-12',
	'2026-10-13',
	'2026-10-14',
	'2026-10-15',
	'2026-10-16',
	'2026-10-17',
	'2026-10-18',
	'2026-10-19'
);
const MONTH_NAMES = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
const MONTH_WIDTHS = [17.4, 20.8, 15.5, 12.0, 19.5, 18.8, 17.3, 19.5];

/** AutoDateFormatter's labels: the range the view covers decides how much of the date they write. */
const AUTO: Record<View, TickSet> = {
	season: {
		ticks: SEASON_MONTHS,
		labels: SEASON_MONTHS.map((d) => d.slice(0, 7)),
		widths: [41.4, 41.4, 41.5, 41.4, 41.5, 41.5, 41.5, 41.6],
		offset: ''
	},
	october: {
		ticks: OCTOBER_4,
		labels: OCTOBER_4,
		widths: OCTOBER_4.map(() => 57.7),
		offset: ''
	},
	week: { ticks: WEEK_DAYS, labels: WEEK_DAYS, widths: WEEK_DAYS.map(() => 57.7), offset: '' }
};
/** The extent of an unrotated-by-default label turned 45°: (w + h) / √2 with h ≈ 10 pt, per view. */
export const ROTATED_WIDTH: Record<View, number> = { season: 36.5, october: 47.9, week: 47.9 };

const MONTH: Record<View, TickSet> = {
	season: { ticks: SEASON_MONTHS, labels: MONTH_NAMES, widths: MONTH_WIDTHS, offset: '' },
	october: {
		ticks: ['2026-10-01', '2026-11-01'],
		labels: ['Oct', 'Nov'],
		widths: [17.3, 19.5],
		offset: ''
	},
	// No first of a month in the view: MonthLocator falls back to the two ends of the view.
	week: {
		ticks: ['2026-10-12', '2026-10-19'],
		labels: ['Oct', 'Oct'],
		widths: [17.3, 17.3],
		offset: ''
	}
};

const CONCISE: Record<View, TickSet> = {
	season: { ticks: SEASON_MONTHS, labels: MONTH_NAMES, widths: MONTH_WIDTHS, offset: '2026' },
	october: {
		ticks: OCTOBER_4,
		labels: ['Oct', '05', '09', '13', '17', '21', '25', '29', 'Nov'],
		widths: [17.3, 12.6, 12.7, 12.7, 12.7, 12.7, 12.6, 12.7, 19.5],
		offset: '2026-Nov'
	},
	week: {
		ticks: WEEK_DAYS,
		labels: ['12', '13', '14', '15', '16', '17', '18', '19'],
		widths: [12.7, 12.7, 12.7, 12.7, 12.8, 12.7, 12.8, 12.8],
		offset: '2026-Oct'
	}
};

/** The tick table of a view and way (`rotated` shares the default's ticks and text). */
export const tickSet = (view: View, way: Way): TickSet =>
	({ default: AUTO, rotated: AUTO, month: MONTH, concise: CONCISE })[way][view];

// ---- one state ---------------------------------------------------------------------------------------

export interface XTick {
	/** Days since 1970-01-01, as `ax.get_xticks()` returns it. */
	at: number;
	label: string;
	/** The extent of the label along the axis, in points. */
	width: number;
}

export interface State {
	width: number;
	view: View;
	way: Way;
	y: Y;
	axes: { x: number; y: number; width: number; height: number };
	xlim: [number, number];
	ylim: [number, number];
	xticks: XTick[];
	offset: string;
	yticks: { at: number; label: string; shown: boolean }[];
	/** Pairs of neighbouring x labels whose extents overlap. */
	overlaps: number;
	px: (x: number) => number;
	py: (y: number) => number;
}

/** PercentFormatter(xmax=1): 0.2 → 20% (no decimals while the ticks are whole percentages). */
const percent = (v: number) =>
	`${Math.round(v * 100)
		.toString()
		.replace('-', '−')}%`;
const minus = (v: number) => String(v).replace('-', '−');

const VALUES: Record<Y, number[]> = {
	count: DAILY.map((d) => d.n),
	share: SHARE.map((d) => d.n)
};
export const YLIM: Record<Y, [number, number]> = {
	count: mplLimits(Math.min(...VALUES.count), Math.max(...VALUES.count)),
	share: mplLimits(Math.min(...VALUES.share), Math.max(...VALUES.share))
};

export function state(width: number, view: View, way: Way, y: Y): State {
	const W = width * 72;
	const H = HEIGHT * 72;
	const axes = {
		x: AXES.left * W,
		y: AXES.bottom * H,
		width: (AXES.right - AXES.left) * W,
		height: (AXES.top - AXES.bottom) * H
	};
	const xlim = XLIMS[view];
	const ylim = YLIM[y];
	const set = tickSet(view, way);
	const xticks = set.ticks.map((d, i) => ({
		at: dayNumber(d),
		label: set.labels[i],
		width: way === 'rotated' ? ROTATED_WIDTH[view] : set.widths[i]
	}));
	const px = (x: number) => axes.x + ((x - xlim[0]) / (xlim[1] - xlim[0])) * axes.width;
	const py = (v: number) => axes.y + ((v - ylim[0]) / (ylim[1] - ylim[0])) * axes.height;
	const eps = 1e-10 * (ylim[1] - ylim[0]);
	const yticks = maxNLocator(...ylim, { nbins: mplNbins(axes.height / 72, 'y') }).map((at) => ({
		at,
		label: y === 'share' ? percent(at) : minus(at),
		shown: at >= ylim[0] - eps && at <= ylim[1] + eps
	}));
	let overlaps = 0;
	for (let i = 1; i < xticks.length; i++)
		if (px(xticks[i].at) - px(xticks[i - 1].at) < (xticks[i].width + xticks[i - 1].width) / 2)
			overlaps++;
	return {
		width,
		view,
		way,
		y,
		axes,
		xlim,
		ylim,
		xticks,
		offset: set.offset,
		yticks,
		overlaps,
		px,
		py
	};
}

// ---- the script of a state ----------------------------------------------------------------------------

const IMPORTS = String.raw`import pandas as pd
import matplotlib.pyplot as plt
import matplotlib.dates as mdates`;
const LOAD = String.raw`captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
daily = captures.set_index("caught_at").resample("D").size()`;

const WAY_CODE: Record<Way, string> = {
	default: '# the defaults: AutoDateLocator and AutoDateFormatter',
	rotated: 'ax.tick_params(axis="x", rotation=45)  # the same labels, turned',
	month: String.raw`ax.xaxis.set_major_locator(mdates.MonthLocator())
ax.xaxis.set_major_formatter(mdates.DateFormatter("%b"))`,
	concise: String.raw`locator = mdates.AutoDateLocator()
ax.xaxis.set_major_locator(locator)
ax.xaxis.set_major_formatter(mdates.ConciseDateFormatter(locator))`
};

/** The script for a state. */
export function code(width: number, view: View, way: Way, y: Y): string {
	const share = y === 'share';
	return [
		IMPORTS,
		...(share ? ['from matplotlib.ticker import PercentFormatter'] : []),
		'',
		LOAD,
		...(share ? ['share = daily.cumsum() / daily.sum()'] : []),
		'',
		`fig, ax = plt.subplots(figsize=(${width}, ${HEIGHT}))`,
		share ? 'ax.plot(share.index, share.values)' : 'ax.plot(daily.index, daily.values)',
		...(XLIM_CODE[view] ? [XLIM_CODE[view]] : []),
		WAY_CODE[way],
		...(share ? ['ax.yaxis.set_major_formatter(PercentFormatter(xmax=1))'] : []),
		share
			? 'ax.set_title("Share of the season\'s captures so far, 2026")'
			: 'ax.set_title("Captures per day, 2026")',
		'plt.show()'
	].join('\n');
}
