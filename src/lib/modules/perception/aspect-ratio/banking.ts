// Banking to 45° (Cleveland): the shape of the frame decides the angles of a line's segments, and we
// judge slopes best when they sit near 45°. The rule picks the aspect ratio (width / height of the
// plotting area) at which the median absolute slope of the segments is 1, i.e. the median segment
// runs at 45°. Slopes are measured in frame units: Δy over the y range against Δx over the x range,
// so the axis units drop out, and equal margins on both axes (matplotlib's 5 %) leave them unchanged.
//
// The series: captures per day (days.ts of choosing/change-over-time, with the days without a
// capture as 0) as a centred 29-day mean, the course of the season without its day-to-day noise.
// aspect-ratio.test.ts pins every number here against pandas.
import type { ChartSpec } from '#lib/gg/spec.ts';
import { render } from '#lib/gg/render.ts';
import { DAYS, TOTAL, rolling } from '#lib/modules/choosing/change-over-time/days.ts';

export interface Pt {
	/** Day index from 0 (15 March). */
	x: number;
	y: number;
}

export const WINDOW = 29;

const points = (ys: (number | null)[]): Pt[] =>
	ys.flatMap((y, x) => (y === null ? [] : [{ x, y }]));

/** The centred 29-day mean: 218 days, 29 March to 1 November. */
export const MEAN: Pt[] = points(rolling(TOTAL, WINDOW));
/** Captures per day, every day of the season (246, a 0 where nobody caught a bird). */
export const DAILY: Pt[] = points(TOTAL);

const median = (xs: number[]) => {
	const s = [...xs].sort((a, b) => a - b);
	const n = s.length;
	return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
};

/** Each segment's slope in frame units (Δy / y range) / (Δx / x range), signed. */
export function slopes(pts: Pt[]): number[] {
	const ys = pts.map((p) => p.y);
	const yr = Math.max(...ys) - Math.min(...ys);
	const xr = pts.at(-1)!.x - pts[0].x;
	return pts.slice(1).map((p, i) => (p.y - pts[i].y) / yr / ((p.x - pts[i].x) / xr));
}

/** The aspect ratio that banks the line to 45°: the median absolute slope in frame units. */
export const bankAspect = (pts: Pt[]) => median(slopes(pts).map(Math.abs));

/** The angle (degrees, 0–90) a frame-unit slope makes on screen in a frame of this aspect ratio. */
export const angle = (slope: number, aspect: number) =>
	(Math.atan(Math.abs(slope) / aspect) * 180) / Math.PI;

/** The median angle of the line's segments in a frame of this aspect ratio. */
export const medianAngle = (pts: Pt[], aspect: number) =>
	median(slopes(pts).map((s) => angle(s, aspect)));

export const BANKED = bankAspect(MEAN);
export const BANKED_DAILY = bankAspect(DAILY);

// ---- the two stretches of autumn passage --------------------------------------------------------

const top = MEAN.reduce((a, p) => (p.y > a.y ? p : a));
// The summer low: the lowest mean between the spring and the autumn peak.
const low = MEAN.filter((p) => p.x > MEAN[0].x + 60 && p.x < top.x).reduce((a, p) =>
	p.y < a.y ? p : a
);
const last = MEAN.at(-1)!;

export interface Stretch {
	key: 'rise' | 'fall';
	from: Pt;
	to: Pt;
	/** Birds per day gained (or lost) per day, along the straight line from `from` to `to`. */
	rate: number;
	/** The same line's slope in frame units. */
	slope: number;
}

function stretch(key: Stretch['key'], from: Pt, to: Pt): Stretch {
	const ys = MEAN.map((p) => p.y);
	const yr = Math.max(...ys) - Math.min(...ys);
	const xr = last.x - MEAN[0].x;
	const rate = (to.y - from.y) / (to.x - from.x);
	return { key, from, to, rate, slope: (to.y - from.y) / yr / ((to.x - from.x) / xr) };
}

/** Autumn passage builds up from the summer low to its top, then ends: the end is steeper. */
export const RISE = stretch('rise', low, top);
export const FALL = stretch('fall', top, last);
/** How many times as steep the end is as the build-up. */
export const STEEPER = Math.abs(FALL.rate) / RISE.rate;
/** The aspect ratio at which the two stretches sit symmetric around 45°, as far apart as they get. */
export const WIDEST = Math.sqrt(Math.abs(RISE.slope * FALL.slope));

export const date = (x: number) => DAYS[x].date;

// ---- the lesson's frame ------------------------------------------------------------------------

/** The lesson starts with a tall frame (twice as high as wide), as a chart squeezed into a column. */
export const FIRST_ASPECT = 0.5;
/** The slider: 1:2 up to 8:1, on a log scale (log2 from −1 to 3). */
export const MIN_ASPECT = 0.5;
export const MAX_ASPECT = 8;

// ---- the four-library panel --------------------------------------------------------------------

/** Captures per day (a point for every day with a capture), banked to 45°: 4.3 times as wide as high. */
const daily: ChartSpec = {
	table: 'captures',
	derive: { as: 'day', day: 'caught_at' },
	mark: 'line',
	x: { field: 'day', type: 'temporal' },
	y: { aggregate: 'count', type: 'quantitative' },
	title: 'Captures per day'
};
const DAY_MS = 86_400_000;
/** The banking aspect of the line the libraries draw (238 points: no point on a day without a capture). */
export const PANEL_BANKED = bankAspect(
	render(daily).panels[0].series[0].points.map((p) => ({ x: p.x / DAY_MS, y: p.y }))
);
export const spec: ChartSpec = { ...daily, aspect: Math.round(PANEL_BANKED * 10) / 10 };
