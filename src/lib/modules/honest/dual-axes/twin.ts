// Captures per month and mean temperature per month on Skerryholm (March to November, the months
// with ringing), one line on a y axis of its own each: captures on the left, fitted as matplotlib
// fits it; temperature on the right (`ax.twinx()`). Where the two lines cross depends only on the
// right axis, and nothing in the data fixes it: `meetAxis` picks the limits that make the lines meet
// in any month you name, with the whole temperature line still in the frame (the same arithmetic
// as the Python panel). dual-axes.test.ts pins every number against pandas and the limits and
// ticks against matplotlib in .venv.
import type { Localized } from '#lib/i18n/langs.ts';
import { column } from '#lib/data/index.ts';
import { mplTicks } from '#lib/viz/ticks.ts';
import { mplAxis, type Axis } from '#lib/viz/scales.ts';
import { MEANS_C } from '../truncated-axes/temps.ts';

/** The ringing months, as `calendar.month_abbr` names them, and their month numbers. */
export const MONTHS = ['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'] as const;
export type Month = (typeof MONTHS)[number];
const FIRST = 3;
export const MONTH_LABEL: Localized<string[]> = {
	en: [...MONTHS],
	de: ['Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov']
};

/** Captures per month, March first: `groupby(caught_at.dt.month).size()`. */
export const CAPTURES: number[] = (() => {
	const n = Array<number>(MONTHS.length).fill(0);
	for (const t of column('captures', 'caught_at') as string[]) n[Number(t.slice(5, 7)) - FIRST]++;
	return n;
})();

/** Mean temperature (°C) per month, March first (truncated-axes' means, without the winter). */
export const TEMPS: number[] = MEANS_C.slice(FIRST - 1, FIRST - 1 + MONTHS.length);

/** Pearson's r of captures and temperature over the nine months (`Series.corr`). */
export const R: number = (() => {
	const n = CAPTURES.length;
	const mc = CAPTURES.reduce((a, b) => a + b, 0) / n;
	const mt = TEMPS.reduce((a, b) => a + b, 0) / n;
	let sct = 0;
	let scc = 0;
	let stt = 0;
	for (let i = 0; i < n; i++) {
		sct += (CAPTURES[i] - mc) * (TEMPS[i] - mt);
		scc += (CAPTURES[i] - mc) ** 2;
		stt += (TEMPS[i] - mt) ** 2;
	}
	return sct / Math.sqrt(scc * stt);
})();

/** The left axis: captures, fitted with matplotlib's 5 % margins (29 to 1,459). */
export const LEFT: Axis = mplAxis(CAPTURES);

/** The right axis `twinx()` gives by default: temperature, fitted the same way on its own. */
export const RIGHT_DEFAULT: Axis = mplAxis(TEMPS);

/** Where `v` sits in an axis: 0 at the bottom, 1 at the top. */
export const position = (v: number, [lo, hi]: [number, number]) => (v - lo) / (hi - lo);

/**
 * The right axis that makes the lines meet in month `k`: temperature in that month goes to the
 * height captures have there (`p`, 0 to 1), and the axis is the narrowest that keeps the whole
 * temperature line in the frame. As the Python panel computes it; ticks as matplotlib places them
 * after `set_ylim`.
 */
export function meetAxis(k: number): Axis {
	const p = position(CAPTURES[k], LEFT.domain);
	const t = TEMPS[k];
	const span = Math.max((t - Math.min(...TEMPS)) / p, (Math.max(...TEMPS) - t) / (1 - p));
	const domain: [number, number] = [t - p * span, t - p * span + span];
	return { domain, ticks: mplTicks(...domain) };
}

export type Meet = 'default' | Month;
export const rightAxis = (meet: Meet): Axis =>
	meet === 'default' ? RIGHT_DEFAULT : meetAxis(MONTHS.indexOf(meet));

/** Where the lines touch or cross, in month order: in a month, or between two. */
export type Crossing = { at: number } | { between: [number, number] };

export function crossings(right: [number, number]): Crossing[] {
	const d = CAPTURES.map((c, i) => position(c, LEFT.domain) - position(TEMPS[i], right));
	const zero = (v: number) => Math.abs(v) < 1e-9;
	const out: Crossing[] = [];
	d.forEach((v, i) => {
		if (zero(v)) out.push({ at: i });
		else if (i + 1 < d.length && !zero(d[i + 1]) && Math.sign(v) !== Math.sign(d[i + 1]))
			out.push({ between: [i, i + 1] });
	});
	return out;
}

/** Where a crossing is drawn: x in months from March (fractional between two), y in captures. */
export function crossingPoint(c: Crossing, right: [number, number]): { x: number; y: number } {
	if ('at' in c) return { x: c.at, y: CAPTURES[c.at] };
	const [i, j] = c.between;
	const d = (k: number) => position(CAPTURES[k], LEFT.domain) - position(TEMPS[k], right);
	const f = d(i) / (d(i) - d(j));
	return { x: i + f, y: CAPTURES[i] + f * (CAPTURES[j] - CAPTURES[i]) };
}
