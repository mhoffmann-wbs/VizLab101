// Scales for the hand-built charts: d3 does the mapping; the functions here choose domains and ticks the
// way a library would, so the page's chart can match the one the Python panel draws.
//   vegaAxis: Vega-Lite/Altair defaults (zero included, d3 "nice" domain, ceil(px/40) ticks), checked by
//             rendering specs with the vega/vega-lite runtime the panels load (scales.test.ts).
//   mplAxis:  matplotlib defaults (5 % margins, AutoLocator ticks), from ticks.ts (crosscheck.test.ts).
import { scaleBand, scaleLinear, scaleLog } from 'd3';
import type { ContinuousScale } from './types';
import { mplLimits, mplTicks, vegaTickCount, type LimitOptions } from './ticks.ts';

export type { ContinuousScale, InvertibleScale } from './types';

/** The part of a d3 band scale the axes and bar marks need. */
export interface BandScale {
	(value: string): number | undefined;
	bandwidth(): number;
	step(): number;
	domain(): string[];
	range(): number[];
}

export function isBand(scale: ContinuousScale | BandScale): scale is BandScale {
	return 'bandwidth' in scale;
}

export interface Axis {
	domain: [number, number];
	ticks: number[];
}

function extent(values: ArrayLike<number>): [number, number] {
	let lo = Infinity;
	let hi = -Infinity;
	for (let i = 0; i < values.length; i++) {
		const v = values[i];
		if (v < lo) lo = v;
		if (v > hi) hi = v;
	}
	return [lo, hi];
}

/**
 * The domain and ticks Vega-Lite gives a quantitative x/y axis `px` long: the data extent, stretched to
 * include 0 (`zero`, default for x/y unless the field is binned or the scale says `zero=False`), made
 * "nice" by d3, with d3's ticks for `ceil(px / 40)`.
 */
export function vegaAxis(
	values: ArrayLike<number>,
	px: number,
	{ zero = true, nice = true }: { zero?: boolean; nice?: boolean } = {}
): Axis {
	let [lo, hi] = extent(values);
	if (zero) [lo, hi] = [Math.min(0, lo), Math.max(0, hi)];
	const s = scaleLinear().domain([lo, hi]);
	if (nice) s.nice();
	return { domain: s.domain() as [number, number], ticks: s.ticks(vegaTickCount(px)) };
}

/** The view limits and ticks of a matplotlib axis over these values (`nbins` from `mplNbins`). */
export function mplAxis(
	values: ArrayLike<number>,
	{ nbins = 9, ...limits }: LimitOptions & { nbins?: number } = {}
): Axis {
	const domain = mplLimits(...extent(values), limits);
	return { domain, ticks: mplTicks(...domain, { nbins }) };
}

/** A linear scale from `domain` onto pixel `range` (y: pass `[innerHeight, 0]`). */
export function linear(domain: [number, number], range: [number, number]) {
	return scaleLinear().domain(domain).range(range);
}

/** A log10 scale (the domain must be positive). */
export function log(domain: [number, number], range: [number, number]) {
	return scaleLog().domain(domain).range(range);
}

/**
 * Categories onto equal bands. `padding` is the inner gap as a fraction of a step; Vega-Lite's bar
 * default is 0.1 (outer padding too), matplotlib's `bar` default `width=0.8` is padding 0.2.
 */
export function band(
	domain: string[],
	range: [number, number],
	{ padding = 0.2, outer = padding / 2 }: { padding?: number; outer?: number } = {}
): BandScale {
	return scaleBand<string>().domain(domain).range(range).paddingInner(padding).paddingOuter(outer);
}

/** The theme's categorical series colours (`--series-1…8`), cycling after eight. */
export const SERIES = Array.from({ length: 8 }, (_, i) => `var(--series-${i + 1})`);

/** Category → series colour, in order of first appearance in `domain`. */
export function categorical(domain: string[]): (value: string) => string {
	const index = new Map(domain.map((d, i) => [d, i]));
	return (value) => SERIES[(index.get(value) ?? 0) % SERIES.length];
}

/** Either kind of position scale a mark can sit on. */
export type PositionScale = ContinuousScale | BandScale;

/** Pixel position of a value: a number on a continuous scale, a category's band centre on a band scale. */
export function pos(scale: PositionScale, value: number | string): number {
	if (isBand(scale)) return (scale(String(value)) ?? NaN) + scale.bandwidth() / 2;
	return scale(Number(value));
}

/** Pixel span [start, end] of a category's band, or of [v0, v1] on a continuous scale. */
export function span(
	scale: PositionScale,
	v0: number | string,
	v1?: number | string
): [number, number] {
	if (isBand(scale)) {
		const a = scale(String(v0)) ?? NaN;
		return [a, a + scale.bandwidth()];
	}
	const a = scale(Number(v0));
	const b = scale(Number(v1 ?? v0));
	return a <= b ? [a, b] : [b, a];
}
