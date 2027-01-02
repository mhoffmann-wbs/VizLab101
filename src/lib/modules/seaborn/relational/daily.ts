// The second example: what does the band of `sns.lineplot` mean? Captures per day of the three
// migration strategies, one row per day and strategy (a day without a bird of that strategy is a row
// with 0), on x = month of the season. `lineplot` averages the rows that share an x (`estimator="mean"`)
// and draws the middle 95 % of 1,000 bootstrap means around it (`errorbar=("ci", 95)`). The bootstrap
// is random, so the band's bounds are seaborn's own with `seed=0`, stored here; relational.test.ts pins
// them and every mean against .venv.
import { skerryholm } from '#lib/data/index.ts';
import { mean, sd } from '#lib/viz/stats.ts';

const table = (name: string) => skerryholm.find((t) => t.name === name)!;
const col = (t: { columns: { name: string }[] }, name: string) =>
	t.columns.findIndex((c) => c.name === name);

export const STRATEGIES = ['long-distance', 'resident', 'short-distance'] as const;
export type Strategy = (typeof STRATEGIES)[number];
/** The months the station is open (15 March to 15 November); x of the chart. */
export const MONTHS = [3, 4, 5, 6, 7, 8, 9, 10, 11] as const;
export type Month = (typeof MONTHS)[number];
export const MONTH_NAMES = {
	en: ['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
	de: ['Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov']
};

const species = table('species');
const strategyOf = new Map(
	species.rows.map((r) => [
		r[col(species, 'code')] as string,
		r[col(species, 'strategy')] as Strategy
	])
);

const effort = table('effort');
/** Every day a net was open: 240 days, 15 March to 15 November. */
export const DAYS = [...new Set(effort.rows.map((r) => r[col(effort, 'date')] as string))].sort();

const captures = table('captures');
const iAt = col(captures, 'caught_at');
const iSpecies = col(captures, 'species');
const perDay = new Map<string, number>();
for (const r of captures.rows) {
	const key = `${(r[iAt] as string).slice(0, 10)}|${strategyOf.get(r[iSpecies] as string)}`;
	perDay.set(key, (perDay.get(key) ?? 0) + 1);
}

/** The rows `lineplot` averages: captures per day, for each strategy and month, in date order. */
export const DAILY: Record<
	Strategy,
	Record<Month, { date: string; n: number }[]>
> = Object.fromEntries(
	STRATEGIES.map((s) => [
		s,
		Object.fromEntries(
			MONTHS.map((m) => [
				m,
				DAYS.filter((d) => Number(d.slice(5, 7)) === m).map((d) => ({
					date: d,
					n: perDay.get(`${d}|${s}`) ?? 0
				}))
			])
		)
	])
) as never;

export const counts = (s: Strategy, m: Month) => DAILY[s][m].map((d) => d.n);
export const MEANS = (s: Strategy) => MONTHS.map((m) => mean(counts(s, m)));

/**
 * seaborn's band per strategy and month (`errorbar=("ci", 95)`, `n_boot=1000`, `seed=0`) as
 * `[lo, hi]`, rounded to 4 decimals (pinned in relational.test.ts).
 */
export const BAND_SEED0: Record<Strategy, [number, number][]> = {
	'long-distance': [
		[0, 0],
		[1.1333, 2.9333],
		[9.6, 14.1],
		[0.5, 1.75],
		[0.8333, 2.1],
		[16.2573, 22.2266],
		[10.1, 16.2],
		[0.6452, 1.7742],
		[0, 0.4]
	],
	resident: [
		[0.3333, 0.8667],
		[0.6658, 1.3],
		[0.9, 1.7667],
		[1.7143, 2.75],
		[2.1333, 3.3333],
		[1.9355, 3.1935],
		[0.4667, 0.9667],
		[0.3871, 0.871],
		[0.2667, 1]
	],
	'short-distance': [
		[5.4, 11.4667],
		[12.6325, 16.9342],
		[1.5992, 3.5333],
		[0, 0.1071],
		[0, 0],
		[0, 0.3871],
		[11.4975, 24.135],
		[28.8056, 62.0685],
		[4.2667, 10.0017]
	]
};

/** What the lesson says about one point of the chart: the rows behind it. */
export function summary(s: Strategy, m: Month) {
	const n = counts(s, m);
	const total = n.reduce((a, b) => a + b, 0);
	const i = MONTHS.indexOf(m);
	const [lo, hi] = BAND_SEED0[s][i];
	const top = [...n].sort((a, b) => b - a);
	return {
		days: n.length,
		total,
		mean: mean(n),
		sd: n.length > 1 ? sd(n) : 0,
		max: top[0],
		top3Share: total ? (top[0] + top[1] + top[2]) / total : 0,
		lo,
		hi,
		width: hi - lo
	};
}
