import { bin } from 'd3';
import { quantile, sd } from './stats.ts';

export interface Bin {
	x0: number;
	x1: number;
	count: number;
}

/**
 * Bin values into `{x0, x1, count}` the d3 way (rounded "nice" thresholds). With 10 thresholds this
 * gives the edges of Vega-Lite/Altair's `bin=True` on the Skerryholm columns (scales.test.ts; Vega-Lite
 * leaves empty bins out). `thresholds` is either a bin count or explicit inner edges; `domain` fixes the
 * outer edges. For the bins matplotlib and seaborn draw, use `histogramEdges` + `histogram`.
 */
export function binValues(
	values: number[],
	thresholds: number[] | number,
	domain?: [number, number]
): Bin[] {
	const b = bin<number, number>();
	if (typeof thresholds === 'number') b.thresholds(thresholds);
	else b.thresholds(thresholds);
	if (domain) b.domain(domain);
	return b(values).map((d) => ({ x0: d.x0 ?? 0, x1: d.x1 ?? 0, count: d.length }));
}

// ---- NumPy's histogram (what plt.hist, df.plot.hist and sns.histplot use) -------------------------

/** The bin-width rules of `np.histogram_bin_edges` (`'stone'` and `'doane'` left out). */
export type BinRule = 'auto' | 'fd' | 'sturges' | 'sqrt' | 'rice' | 'scott';

const ptp = (x: number[]) => Math.max(...x) - Math.min(...x);

/** Bin width per rule, as NumPy's `_hist_bin_<rule>` (`x` already trimmed to the range). */
export const binWidthRules: Record<BinRule, (x: number[]) => number> = {
	sqrt: (x) => ptp(x) / Math.sqrt(x.length),
	sturges: (x) => ptp(x) / (Math.log2(x.length) + 1),
	rice: (x) => ptp(x) / (2 * x.length ** (1 / 3)),
	scott: (x) => ((24 * Math.sqrt(Math.PI)) / x.length) ** (1 / 3) * sd(x, 0),
	fd: (x) => 2 * (quantile(x, 0.75) - quantile(x, 0.25)) * x.length ** (-1 / 3),
	// The smaller of Sturges and Freedman–Diaconis, with FD kept at least half the sqrt width.
	auto: (x) =>
		Math.min(Math.max(binWidthRules.fd(x), binWidthRules.sqrt(x) / 2), binWidthRules.sturges(x))
};

/** `np.linspace(start, stop, num)`, element for element (i·step + start, last one exactly `stop`). */
export function linspace(start: number, stop: number, num: number): number[] {
	const step = (stop - start) / (num - 1);
	const out = Array.from({ length: num }, (_, i) => i * step + start);
	if (num > 1) out[num - 1] = stop;
	return out;
}

export interface EdgeOptions {
	/** Outer edges; values outside are dropped (as `range=` in NumPy, `binrange=` in seaborn). */
	range?: [number, number];
	/** Integer data: a rule's width is at least 1 (NumPy does this for integer dtypes). */
	integer?: boolean;
}

/**
 * Bin edges as `np.histogram_bin_edges(values, bins, range)`: a number gives that many equal bins from
 * the minimum to the maximum (matplotlib's default is 10); a rule picks the width and NumPy then uses
 * `ceil(range / width)` equal bins (seaborn's `histplot` default is `'auto'`).
 */
export function histogramEdges(
	values: ArrayLike<number>,
	bins: number | BinRule = 10,
	{ range, integer = false }: EdgeOptions = {}
): number[] {
	let x = Array.from(values);
	let [first, last] = range ?? (x.length ? [Math.min(...x), Math.max(...x)] : [0, 1]);
	if (first === last) [first, last] = [first - 0.5, last + 0.5];
	let n: number;
	if (typeof bins === 'number') n = bins;
	else {
		if (range) x = x.filter((v) => v >= first && v <= last);
		let width = x.length ? binWidthRules[bins](x) : 0;
		if (integer && width && width < 1) width = 1;
		n = width ? Math.ceil((last - first) / width) : 1;
	}
	return linspace(first, last, n + 1);
}

/**
 * Counts per bin as `np.histogram(values, edges)`: each bin includes its left edge, the last one also
 * its right edge; values outside the edges are not counted.
 */
export function histogram(values: ArrayLike<number>, edges: number[]): Bin[] {
	const counts = new Array<number>(edges.length - 1).fill(0);
	const last = edges.length - 1;
	for (let i = 0; i < values.length; i++) {
		const v = values[i];
		if (!(v >= edges[0] && v <= edges[last])) continue;
		// Rightmost edge ≤ v (binary search), the closed last edge counted into the last bin.
		let lo = 0;
		let hi = last;
		while (hi - lo > 1) {
			const mid = (lo + hi) >> 1;
			if (edges[mid] <= v) lo = mid;
			else hi = mid;
		}
		counts[lo]++;
	}
	return counts.map((count, i) => ({ x0: edges[i], x1: edges[i + 1], count }));
}
