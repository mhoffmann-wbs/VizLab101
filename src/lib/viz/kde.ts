// Gaussian kernel density estimate as seaborn 0.13 draws it (`sns.kdeplot`, `histplot(kde=True)`,
// `violinplot`): Scott's rule for the bandwidth, `bw_adjust` on top, and a grid of `gridsize` points
// from `cut` bandwidths below the minimum to `cut` above the maximum. Pinned in kde.test.ts.
import { linspace } from './bins.ts';
import { sd } from './stats.ts';

export interface KdeOptions {
	/** Multiplies the Scott bandwidth (seaborn's `bw_adjust`, default 1). */
	bwAdjust?: number;
	/** Grid points (seaborn's `gridsize`, default 200). */
	gridsize?: number;
	/** Grid reach past the data in bandwidths (seaborn's `cut`, default 3; 0 for violins with `cut=0`). */
	cut?: number;
	/** Grid limits (seaborn's `clip`). */
	clip?: [number, number];
}

export interface Kde {
	/** The kernel's standard deviation: s · n^(−1/5) · bw_adjust (s with ddof = 1). */
	bandwidth: number;
	/** Density at any x. */
	density: (x: number) => number;
	/** The grid seaborn evaluates and its density values. */
	grid: { x: number; y: number }[];
}

/** Scott's factor n^(−1/5) (`gaussian_kde.scotts_factor` for one variable). */
export function scottFactor(n: number): number {
	return n ** (-1 / 5);
}

export function kde(values: ArrayLike<number>, opts: KdeOptions = {}): Kde {
	const { bwAdjust = 1, gridsize = 200, cut = 3, clip } = opts;
	const data = Float64Array.from(values);
	const n = data.length;
	const bandwidth = sd(data) * scottFactor(n) * bwAdjust;
	const norm = 1 / (n * bandwidth * Math.sqrt(2 * Math.PI));
	const density = (x: number) => {
		let s = 0;
		for (let i = 0; i < n; i++) {
			const z = (x - data[i]) / bandwidth;
			s += Math.exp(-0.5 * z * z);
		}
		return norm * s;
	};
	let min = Infinity;
	let max = -Infinity;
	for (const v of data) {
		if (v < min) min = v;
		if (v > max) max = v;
	}
	const lo = Math.max(min - bandwidth * cut, clip?.[0] ?? -Infinity);
	const hi = Math.min(max + bandwidth * cut, clip?.[1] ?? Infinity);
	const grid = linspace(lo, hi, gridsize).map((x) => ({ x, y: density(x) }));
	return { bandwidth, density, grid };
}
