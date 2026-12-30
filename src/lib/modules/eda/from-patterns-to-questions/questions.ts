// From a pattern to a question you can check. The EDA loop left two questions open: was 14 October
// busy only because the nets were open long, and does east wind bring migrants on other days too?
// Every ringing day (a day with an `effort` row) gets its birds, its net-hours and the wind; the
// wind question is then asked four ways, each switch one part of a precise question: which days
// (all, or the months migrants pass), which measure (migrants per 100 net-hours, or that rate
// against the median of the day's month), which wind (the same day's or the day before's), and
// whether the fall itself (14–15 October) is left out. from-patterns-to-questions.test.ts pins every
// number against pandas in .venv.
import { skerryholm } from '#lib/data/index.ts';
import { FALL_DAY, dateOf, doyOf } from '#lib/data/skerryholm.ts';
import { median } from '#lib/viz/stats.ts';

const table = (name: string) => skerryholm.find((t) => t.name === name)!;
const colOf = (name: string, c: string) => table(name).columns.findIndex((x) => x.name === c);

export const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;
export type Wind = (typeof COMPASS)[number];
/** The three directions that blow from the continent and its migrants. */
export const EASTERLY: readonly Wind[] = ['NE', 'E', 'SE'];
/** April, May and August to October: the months whose median day catches 20 migrants or more. */
export const MIGRATION_MONTHS = [4, 5, 8, 9, 10];
/** The fall and the day after it: the case the question came from. */
export const FALL_DAYS = [FALL_DAY, dateOf(doyOf(FALL_DAY) + 1)];

export interface Day {
	date: string;
	month: number;
	/** Every bird caught (residents too). */
	birds: number;
	/** Birds of the two migrant strategies (long- and short-distance). */
	migrants: number;
	netHours: number;
	wind: Wind;
	windBefore: Wind;
}

const strategyOf = new Map(
	table('species').rows.map((r) => [
		r[colOf('species', 'code')] as string,
		r[colOf('species', 'strategy')] as string
	])
);
const windOf = new Map(
	table('weather').rows.map((r) => [
		r[colOf('weather', 'date')] as string,
		r[colOf('weather', 'wind_dir')] as Wind
	])
);

/** Every ringing day of the season, in date order. */
export const DAYS: Day[] = (() => {
	const hours = new Map<string, number>();
	for (const r of table('effort').rows) {
		const d = r[colOf('effort', 'date')] as string;
		hours.set(d, (hours.get(d) ?? 0) + (r[colOf('effort', 'net_hours')] as number));
	}
	const birds = new Map<string, { all: number; migrants: number }>();
	for (const r of table('captures').rows) {
		const d = String(r[colOf('captures', 'caught_at')]).slice(0, 10);
		const b = birds.get(d) ?? { all: 0, migrants: 0 };
		b.all++;
		if (strategyOf.get(r[colOf('captures', 'species')] as string) !== 'resident') b.migrants++;
		birds.set(d, b);
	}
	return [...hours.keys()].sort().map((date) => ({
		date,
		month: Number(date.slice(5, 7)),
		birds: birds.get(date)?.all ?? 0,
		migrants: birds.get(date)?.migrants ?? 0,
		// Net-hours come in halves, so the sum is exact.
		netHours: hours.get(date)!,
		wind: windOf.get(date)!,
		windBefore: windOf.get(dateOf(doyOf(date) - 1))!
	}));
})();

/** Birds of every kind per 100 net-hours. */
export const perEffort = (d: Day) => (100 * d.birds) / d.netHours;
/** Migrants per 100 net-hours. */
export const rate = (d: Day) => (100 * d.migrants) / d.netHours;

export type DaySet = 'all' | 'migration';
export type Measure = 'rate' | 'month';
export type WindDay = 'same' | 'before';
export type FallMode = 'in' | 'out';

export interface Question {
	days: DaySet;
	measure: Measure;
	wind: WindDay;
	fall: FallMode;
}

export interface Measured {
	day: Day;
	value: number;
	wind: Wind;
	easterly: boolean;
}

/**
 * The days a question measures and the value of each. The month's median is taken over the days in
 * the question (after the fall is left out, so it doesn't lift October's). A day whose month has a
 * median of 0 has no ratio (0/0 or x/0): it is dropped, as `dropna()` after replacing ±inf would.
 */
export function measure(q: Question): Measured[] {
	const days = DAYS.filter(
		(d) =>
			(q.days === 'all' || MIGRATION_MONTHS.includes(d.month)) &&
			(q.fall === 'in' || !FALL_DAYS.includes(d.date))
	);
	const monthMedian = new Map<number, number>();
	for (const m of new Set(days.map((d) => d.month)))
		monthMedian.set(m, median(days.filter((d) => d.month === m).map(rate)));
	return days.flatMap((day) => {
		const base = monthMedian.get(day.month)!;
		if (q.measure === 'month' && base === 0) return [];
		const wind = q.wind === 'same' ? day.wind : day.windBefore;
		return [
			{
				day,
				value: q.measure === 'rate' ? rate(day) : rate(day) / base,
				wind,
				easterly: EASTERLY.includes(wind)
			}
		];
	});
}

export interface Comparison {
	east: { n: number; median: number };
	rest: { n: number; median: number };
	/** East's median over the rest's. */
	ratio: number;
	/** Days dropped because their month's median is 0. */
	dropped: number;
}

export function compare(q: Question): Comparison {
	const m = measure(q);
	const of = (east: boolean) => {
		const xs = m.filter((x) => x.easterly === east).map((x) => x.value);
		return { n: xs.length, median: median(xs) };
	};
	const east = of(true);
	const rest = of(false);
	const all = DAYS.filter(
		(d) =>
			(q.days === 'all' || MIGRATION_MONTHS.includes(d.month)) &&
			(q.fall === 'in' || !FALL_DAYS.includes(d.date))
	).length;
	return { east, rest, ratio: east.median / rest.median, dropped: all - m.length };
}

/** The median of each wind direction's days (NaN for a direction without days). */
export function byDirection(q: Question): { wind: Wind; n: number; median: number }[] {
	const m = measure(q);
	return COMPASS.map((wind) => {
		const xs = m.filter((x) => x.wind === wind).map((x) => x.value);
		return { wind, n: xs.length, median: xs.length ? median(xs) : NaN };
	});
}
