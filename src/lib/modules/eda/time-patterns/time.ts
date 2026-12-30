// Time patterns: the captures counted per ringing day (a day with an `effort` row: at least one net
// open; the two such days without a bird count as 0, the six season days with every net closed are not
// days at all), then summarised by a clock: the date, the ISO week, the month, the weekday or the
// hour of the day (UTC). Each bin's value is the mean or the median over its ringing days of the
// birds caught (in that hour, for the hour clock), as pandas' `groupby(...).agg(["mean", "median"])`
// over `daily` computes it. The lineup shuffles the weekdays over the ringing days (seeded), as a
// permutation test does. time-patterns.test.ts pins every number in .venv.
import { skerryholm } from '#lib/data/index.ts';
import { FALL_DAY } from '#lib/data/skerryholm.ts';
import { median } from '#lib/viz/stats.ts';

export const CLOCKS = ['day', 'week', 'month', 'weekday', 'hour'] as const;
export type Clock = (typeof CLOCKS)[number];
export const STATS = ['mean', 'median'] as const;
export type Stat = (typeof STATS)[number];

/** Hours (UTC) in which birds were caught: 2 h to 16 h. */
export const HOURS = Array.from({ length: 15 }, (_, i) => i + 2);
export const WEEKDAYS = [
	'Monday',
	'Tuesday',
	'Wednesday',
	'Thursday',
	'Friday',
	'Saturday',
	'Sunday'
] as const;

export interface Day {
	date: string;
	/** 0 = Monday, as pandas' `dayofweek`. */
	weekday: number;
	/** ISO week, as pandas' `isocalendar().week`. */
	week: number;
	month: number;
	birds: number;
	/** Birds caught in each hour of HOURS. */
	perHour: number[];
}

const effort = skerryholm.find((t) => t.name === 'effort')!;
const captures = skerryholm.find((t) => t.name === 'captures')!;
const AT = captures.columns.findIndex((c) => c.name === 'caught_at');

function isoWeek(d: Date): number {
	const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
	t.setUTCDate(t.getUTCDate() + 3 - ((t.getUTCDay() + 6) % 7));
	const firstThursday = new Date(Date.UTC(t.getUTCFullYear(), 0, 4));
	return (
		1 +
		Math.round(
			((t.getTime() - firstThursday.getTime()) / 86_400_000 -
				3 +
				((firstThursday.getUTCDay() + 6) % 7)) /
				7
		)
	);
}

/** Every ringing day of the season, in date order. */
export const DAYS: Day[] = (() => {
	const dates = [...new Set(effort.rows.map((r) => String(r[0])))].sort();
	const by = new Map(dates.map((d) => [d, { birds: 0, perHour: HOURS.map(() => 0) }]));
	for (const r of captures.rows) {
		const at = String(r[AT]);
		const day = by.get(at.slice(0, 10))!;
		day.birds++;
		day.perHour[Number(at.slice(11, 13)) - HOURS[0]]++;
	}
	return dates.map((date) => {
		const d = new Date(`${date}T00:00:00Z`);
		return {
			date,
			weekday: (d.getUTCDay() + 6) % 7,
			week: isoWeek(d),
			month: d.getUTCMonth() + 1,
			...by.get(date)!
		};
	});
})();

export const days = (fall: boolean) => DAYS.filter((d) => fall || d.date !== FALL_DAY);

const summarise = (xs: number[], stat: Stat) =>
	stat === 'mean' ? xs.reduce((a, b) => a + b, 0) / xs.length : median(xs);

export interface Bin {
	/** The bin's key: a date, a week or month number, a weekday (0 = Monday) or an hour. */
	key: string;
	value: number;
	/** Ringing days in the bin. */
	n: number;
	/** True if 14 October is in the bin (and the bin is made of whole days: not for the hour clock). */
	fall: boolean;
}

/** Birds per ringing day for each bin of the clock, in time order. */
export function bins(clock: Clock, stat: Stat, fall: boolean): Bin[] {
	const ds = days(fall);
	if (clock === 'hour')
		return HOURS.map((h, i) => ({
			key: String(h),
			value: summarise(
				ds.map((d) => d.perHour[i]),
				stat
			),
			n: ds.length,
			// Every hour holds a bit of every day: no hour stands for 14 October.
			fall: false
		}));
	const keyOf = (d: Day) =>
		clock === 'day'
			? d.date
			: String(clock === 'week' ? d.week : clock === 'month' ? d.month : d.weekday);
	const groups = new Map<string, Day[]>();
	for (const d of ds) groups.set(keyOf(d), [...(groups.get(keyOf(d)) ?? []), d]);
	const order = (k: string) => (clock === 'day' ? 0 : Number(k));
	return [...groups]
		.sort((a, b) => order(a[0]) - order(b[0]) || a[0].localeCompare(b[0]))
		.map(([key, g]) => ({
			key,
			value: summarise(
				g.map((d) => d.birds),
				stat
			),
			n: g.length,
			fall: g.some((d) => d.date === FALL_DAY)
		}));
}

/** Mean birds per day for each weekday (0 = Monday), with the days' weekdays given by `labels`. */
export function weekdayMeans(ds: Day[], labels: number[]): number[] {
	const sum = Array(7).fill(0);
	const n = Array(7).fill(0);
	ds.forEach((d, i) => {
		sum[labels[i]] += d.birds;
		n[labels[i]]++;
	});
	return sum.map((s, i) => s / n[i]);
}

export const spread = (xs: number[]) => Math.max(...xs) - Math.min(...xs);

/** mulberry32: a small seeded PRNG (the lineup must be the same on every visit). */
function prng(seed: number): () => number {
	let a = seed;
	return () => {
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** Fisher–Yates on a copy. */
function shuffle<T>(xs: readonly T[], rand: () => number): T[] {
	const out = [...xs];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(rand() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}

export interface Lineup {
	/** Six panels of weekday means; one of them is the real one. */
	panels: number[][];
	real: number;
}

/** The real weekday means hidden among five with the weekdays shuffled over the days. */
export function lineup(seed: number, fall: boolean): Lineup {
	const rand = prng(seed);
	const ds = days(fall);
	const labels = ds.map((d) => d.weekday);
	const real = Math.floor(rand() * 6);
	const panels = Array.from({ length: 6 }, (_, i) =>
		weekdayMeans(ds, i === real ? labels : shuffle(labels, rand))
	);
	return { panels, real };
}

/** Share of `n` shuffles whose weekday means spread at least as widely as the real ones. */
export function shuffleShare(n: number, fall: boolean, seed = 1): number {
	const rand = prng(seed);
	const ds = days(fall);
	const labels = ds.map((d) => d.weekday);
	const real = spread(weekdayMeans(ds, labels));
	let wider = 0;
	for (let i = 0; i < n; i++) if (spread(weekdayMeans(ds, shuffle(labels, rand))) >= real) wider++;
	return wider / n;
}
