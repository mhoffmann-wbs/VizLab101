// What `df[col].describe()` prints and what `df.hist(column=col, bins=n)` draws, for the two columns
// the lesson offers. describe: count, mean, std (ddof 1), min, quartiles by NumPy's linear rule, max.
// hist: `np.histogram(x, bins=n)`, n equal bins from min to max. first-look.test.ts pins both
// against pandas in .venv.
import { numbers } from '#lib/data/index.ts';
import { histogram, histogramEdges, type Bin } from '#lib/viz/bins.ts';
import { mean, quantile, sd, sorted } from '#lib/viz/stats.ts';

export const COLUMNS = ['wing_mm', 'mass_g'] as const;
export type Column = (typeof COLUMNS)[number];

/** `DataFrame.hist`'s default number of bins. */
export const PANDAS_BINS = 10;

export const values: Record<Column, number[]> = {
	wing_mm: numbers('captures', 'wing_mm'),
	mass_g: numbers('captures', 'mass_g')
};

export interface Describe {
	count: number;
	mean: number;
	std: number;
	min: number;
	q1: number;
	median: number;
	q3: number;
	max: number;
}

export function describe(xs: number[]): Describe {
	const s = sorted(xs);
	return {
		count: s.length,
		mean: mean(s),
		std: sd(s),
		min: s[0],
		q1: quantile(s, 0.25, true),
		median: quantile(s, 0.5, true),
		q3: quantile(s, 0.75, true),
		max: s[s.length - 1]
	};
}

export function bins(xs: number[], n: number): Bin[] {
	return histogram(xs, histogramEdges(xs, n));
}
