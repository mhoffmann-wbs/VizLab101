// Mean ± what? The second example: the goldcrests' mean mass per fat score with each of seaborn's four
// error bars (`errorbar=`), as `pointplot` and `barplot` compute them (seaborn/_statistics.py,
// EstimateAggregator): "sd" the mean ± the standard deviation of the birds (pandas' `std`, n − 1),
// "se" ± the standard error (`sem`, sd / √n), "pi" the middle 95 % of the birds (NumPy percentiles
// 2.5 and 97.5), "ci" the middle 95 % of 1,000 bootstrap means. The bootstrap is random, so its bounds
// are seaborn's own with `seed=0`, stored here; categorical.test.ts pins every number against .venv.
import { mean, quantile, sd } from '#lib/viz/stats.ts';
import { MASS, N } from './goldcrests.ts';

export const ERRORBARS = ['ci', 'se', 'sd', 'pi'] as const;
export type Errorbar = (typeof ERRORBARS)[number];

/** What each error bar describes: the birds themselves, or how sure the mean is. */
export const DESCRIBES: Record<Errorbar, 'mean' | 'birds'> = {
	ci: 'mean',
	se: 'mean',
	sd: 'birds',
	pi: 'birds'
};

/**
 * seaborn's bootstrap interval per fat class (`errorbar=("ci", 95)`, `n_boot=1000`, `seed=0`),
 * rounded to 4 decimals (pinned in categorical.test.ts).
 */
export const CI_SEED0: [number, number][] = [
	[5.3782, 5.5026],
	[5.6776, 5.7931],
	[5.8967, 6.0145],
	[6.2027, 6.337],
	[6.4192, 6.6538],
	[6.85, 7.05]
];

export const MEANS = MASS.map((m) => mean(m));

/** The interval each error bar draws around (or, for "pi", regardless of) each class's mean. */
export function intervals(kind: Errorbar): [number, number][] {
	return MASS.map((m, i) => {
		const mu = MEANS[i];
		if (kind === 'ci') return CI_SEED0[i];
		if (kind === 'sd') return [mu - sd(m), mu + sd(m)];
		if (kind === 'se') {
			const se = sd(m) / Math.sqrt(N[i]);
			return [mu - se, mu + se];
		}
		return [quantile(m, 0.025), quantile(m, 0.975)];
	});
}
