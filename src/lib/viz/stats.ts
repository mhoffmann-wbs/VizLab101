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
 * fence (or at the quartile when there is none).
 */
export function boxStats(xs: ArrayLike<number>, whis = 1.5): BoxStats {
	const s = sorted(xs);
	const q1 = quantile(s, 0.25, true);
	const q3 = quantile(s, 0.75, true);
	const iqr = q3 - q1;
	const lowerFence = q1 - whis * iqr;
	const upperFence = q3 + whis * iqr;
	const low = s.find((x) => x >= lowerFence);
	const high = s.findLast((x) => x <= upperFence);
	const whiskerLow = low === undefined || low > q1 ? q1 : low;
	const whiskerHigh = high === undefined || high < q3 ? q3 : high;
	return {
		q1,
		median: quantile(s, 0.5, true),
		q3,
		iqr,
		lowerFence,
		upperFence,
		whiskerLow,
		whiskerHigh,
		outliers: s.filter((x) => x < whiskerLow || x > whiskerHigh)
	};
}
