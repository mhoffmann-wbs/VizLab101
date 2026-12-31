// The mean temperature on Skerryholm per month (weather table, all 365 days of 2026), in three
// units: °C, °F and K. A line of these means has the same shape in every unit, on any axis that fits
// the data. Bars and areas do not: their height is measured from the bottom of the axis, and 0 °C or
// 0 °F is not "no temperature", so "July's bar is twice as tall as April's" is true in °C, false in
// °F and meaningless either way. truncated-axes.test.ts pins every number against pandas and the axis
// limits against matplotlib in .venv.
import type { Localized } from '#lib/i18n/langs.ts';
import { column } from '#lib/data/index.ts';
import { mplAxis, type Axis } from '#lib/viz/scales.ts';

export const UNITS = ['C', 'F', 'K'] as const;
export type Unit = (typeof UNITS)[number];
export const UNIT_LABEL: Record<Unit, string> = { C: '°C', F: '°F', K: 'K' };

export const MARKS = ['line', 'area', 'bars'] as const;
export type Mark = (typeof MARKS)[number];

/** How the y axis is chosen: from zero (`sticky` at 0, as matplotlib does for bars), or to fit the data. */
export const AXES = ['zero', 'fit'] as const;
export type AxisMode = (typeof AXES)[number];

export const convert = (c: number, unit: Unit) =>
	unit === 'C' ? c : unit === 'F' ? (c * 9) / 5 + 32 : c + 273.15;

export const MONTH_ABBR = [
	'Jan',
	'Feb',
	'Mar',
	'Apr',
	'May',
	'Jun',
	'Jul',
	'Aug',
	'Sep',
	'Oct',
	'Nov',
	'Dec'
] as const;
export const MONTH_LABEL: Localized<string[]> = {
	en: [...MONTH_ABBR],
	de: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez']
};

/** Mean temperature (°C) per month, January first: `groupby(date.dt.month)["temp_c"].mean()`. */
export const MEANS_C: number[] = (() => {
	const dates = column('weather', 'date') as string[];
	const temps = column('weather', 'temp_c') as number[];
	const sum = Array<number>(12).fill(0);
	const n = Array<number>(12).fill(0);
	dates.forEach((d, i) => {
		const m = Number(d.slice(5, 7)) - 1;
		sum[m] += temps[i];
		n[m]++;
	});
	return sum.map((s, i) => s / n[i]);
})();

export const DAYS = (column('weather', 'date') as string[]).length;

export const means = (unit: Unit) => MEANS_C.map((c) => convert(c, unit));

/** The two months the lesson compares: April and July. */
export const APR = 3;
export const JUL = 6;

/** The y axis matplotlib picks: for the line, fitted with its 5 % margin; for bars and areas, from 0. */
export function axisFor(unit: Unit, mode: AxisMode): Axis {
	const v = means(unit);
	return mode === 'zero' ? mplAxis([0, ...v], { sticky: [0] }) : mplAxis(v);
}

/** How many times as tall July's bar (or area) is as April's, measured from the axis bottom. */
export function heightRatio(unit: Unit, mode: AxisMode): number {
	const bottom = axisFor(unit, mode).domain[0];
	const v = means(unit);
	return (v[JUL] - bottom) / (v[APR] - bottom);
}

/** July minus April: the same 7.7 degrees in °C and K, 1.8 times that in °F. */
export const difference = (unit: Unit) => means(unit)[JUL] - means(unit)[APR];

/**
 * Where the line sits in the frame: the bottom and top of the data as fractions of the axis height.
 * In every unit on a fitted axis it is the same (the 5 % margins); from zero in K it is a flat line in
 * the top few percent.
 */
export function lineSpan(unit: Unit, mode: AxisMode): [number, number] {
	const [lo, hi] = axisFor(unit, mode).domain;
	const v = means(unit);
	return [(Math.min(...v) - lo) / (hi - lo), (Math.max(...v) - lo) / (hi - lo)];
}
