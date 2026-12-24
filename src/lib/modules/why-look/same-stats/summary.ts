// The numbers the lesson's table shows for each net, recomputed from the mornings you keep: means and
// standard deviations as pandas computes them (`.mean()`, `.std()` with ddof = 1), Pearson's r as
// `Series.corr`, and the least-squares line as `np.polyfit(x, y, 1)` (seaborn's regplot without
// ci). same-stats.test.ts pins them against pandas in .venv.
import { QUARTET } from '#lib/data/quartet.ts';
import { mean, sd } from '#lib/viz/stats.ts';

export const NETS = ['A', 'B', 'C', 'D'] as const;
export type Net = (typeof NETS)[number];

export interface Morning {
	net: Net;
	/** 0-based index within the net (morning - 1 in quartet.csv). */
	i: number;
	x: number;
	y: number;
}

export const MORNINGS: Morning[] = NETS.flatMap((net) =>
	QUARTET[net].x.map((x, i) => ({ net, i, x, y: QUARTET[net].y[i] }))
);

export interface Summary {
	n: number;
	meanX: number;
	sdX: number;
	meanY: number;
	sdY: number;
	/** Pearson's r; null when x or y doesn't vary (pandas gives NaN). */
	r: number | null;
	/** y = intercept + slope · x; null when x doesn't vary. */
	slope: number | null;
	intercept: number | null;
}

export function summarise(points: { x: number; y: number }[]): Summary {
	const xs = points.map((p) => p.x);
	const ys = points.map((p) => p.y);
	const meanX = mean(xs);
	const meanY = mean(ys);
	let sxy = 0;
	let sxx = 0;
	let syy = 0;
	for (const p of points) {
		sxy += (p.x - meanX) * (p.y - meanY);
		sxx += (p.x - meanX) ** 2;
		syy += (p.y - meanY) ** 2;
	}
	// Exact zeros only: a net whose x is all 8 has sxx 0 to the bit.
	const slope = sxx > 0 ? sxy / sxx : null;
	return {
		n: points.length,
		meanX,
		sdX: sd(xs),
		meanY,
		sdY: sd(ys),
		r: sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : null,
		slope,
		intercept: slope === null ? null : meanY - slope * meanX
	};
}
