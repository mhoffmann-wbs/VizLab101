// Summary numbers the hand-built charts draw, computed the way the libraries compute them, so the
// box on the page and the box matplotlib/seaborn draw agree. Pinned in stats.test.ts against .venv.

export function sorted(xs: ArrayLike<number>): number[] {
	return Array.from(xs).sort((a, b) => a - b);
}

/** Quantile with linear interpolation, as `np.percentile(xs, 100 * q)` (NumPy's default method). */
export function quantile(xs: ArrayLike<number>, q: number, isSorted = false): number {
	if (!xs.length) return NaN;
	const s = isSorted ? xs : sorted(xs);
	const h = (s.length - 1) * q;
	const lo = Math.floor(h);
	const hi = Math.ceil(h);
	return s[lo] + (h - lo) * (s[hi] - s[lo]);
}

/**
 * Quantile as plotly.js computes a box's median and quartiles (`quartilemethod="linear"`, its default):
 * position q·n − 0.5 (Hyndman–Fan type 5), not NumPy's (n − 1)·q. Read from plotly.js's box calc.
 */
export function plotlyQuantile(xs: ArrayLike<number>, q: number, isSorted = false): number {
	if (!xs.length) return NaN;
	const s = isSorted ? xs : sorted(xs);
	const t = q * s.length - 0.5;
	if (t < 0) return s[0];
	if (t > s.length - 1) return s[s.length - 1];
	const lo = Math.floor(t);
	return s[lo] + (t - lo) * (s[Math.ceil(t)] - s[lo]);
}

export function median(xs: ArrayLike<number>): number {
	return quantile(xs, 0.5);
}

export function mean(xs: ArrayLike<number>): number {
	let s = 0;
	for (let i = 0; i < xs.length; i++) s += xs[i];
	return s / xs.length;
}

/** Standard deviation; `ddof = 1` (the default) as pandas' `.std()`, `ddof = 0` as `np.std`. */
export function sd(xs: ArrayLike<number>, ddof = 1): number {
	const m = mean(xs);
	let s = 0;
	for (let i = 0; i < xs.length; i++) s += (xs[i] - m) ** 2;
	return Math.sqrt(s / (xs.length - ddof));
}

export interface BoxStats {
	q1: number;
	median: number;
	q3: number;
	iqr: number;
	/** Fences at q1 − whis·IQR and q3 + whis·IQR (Tukey, whis = 1.5). */
	lowerFence: number;
	upperFence: number;
	/** Most extreme values still inside the fences (the whisker ends). */
	whiskerLow: number;
	whiskerHigh: number;
	/** Values beyond the whiskers ("fliers"). */
	outliers: number[];
}

/**
 * Box-plot statistics as `matplotlib.cbook.boxplot_stats(xs, whis=1.5)`, which both `plt.boxplot` and
 * `sns.boxplot` draw: quartiles by NumPy's linear rule; a whisker ends at the most extreme value inside its
 * fence, or at the quartile when that value lies inside the box (or there is none). Vega-Lite's
 * boxplot ends it at that value even inside the box (`clamp: false`; seen when every value below Q1
 * is an outlier). `rule: 'plotly'` takes plotly.js's quartiles (`plotlyQuantile`); its whiskers
 * follow the same 1.5·IQR rule.
 */
export function boxStats(
	xs: ArrayLike<number>,
	whis = 1.5,
	rule: 'numpy' | 'plotly' = 'numpy',
	clamp = true
): BoxStats {
	const s = sorted(xs);
	const qf = rule === 'plotly' ? plotlyQuantile : quantile;
	const q1 = qf(s, 0.25, true);
	const q3 = qf(s, 0.75, true);
	const iqr = q3 - q1;
	const lowerFence = q1 - whis * iqr;
	const upperFence = q3 + whis * iqr;
	const low = s.find((x) => x >= lowerFence);
	const high = s.findLast((x) => x <= upperFence);
	const whiskerLow = low === undefined || (clamp && low > q1) ? q1 : low;
	const whiskerHigh = high === undefined || (clamp && high < q3) ? q3 : high;
	return {
		q1,
		median: qf(s, 0.5, true),
		q3,
		iqr,
		lowerFence,
		upperFence,
		whiskerLow,
		whiskerHigh,
		outliers: s.filter((x) => x < whiskerLow || x > whiskerHigh)
	};
}
