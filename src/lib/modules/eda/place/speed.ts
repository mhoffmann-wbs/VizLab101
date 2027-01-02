// How fast the recoveries came: km per day = distance_km / days, for the 50 finds away from the
// island (the 10 residents were found within 2 km). `days` counts from the ringing to the find, so
// the speed is the straight-line distance over the days the bird had: a lower bound on the pace it
// flew, not a measured flight. speed.test.ts pins every number against pandas.
import { median } from '#lib/viz/stats.ts';
import { RECOVERIES, STRATEGIES, type Recovery, type Strategy } from './place.ts';

export interface Find extends Recovery {
	/** distance_km / days. */
	kmPerDay: number;
}

/** The 50 finds more than 5 km from the station, each with its speed. */
export const AWAY: Find[] = RECOVERIES.filter((r) => r.km > 5).map((r) => ({
	...r,
	kmPerDay: r.km / r.days
}));

/** The finds from the fastest down. */
export const FASTEST = [...AWAY].sort((a, b) => b.kmPerDay - a.kmPerDay);

/** 1 = the fastest. */
export const rank = (f: Find) => FASTEST.indexOf(f) + 1;

export const CHIFFCHAFFS = AWAY.filter((f) => f.species === 'CHIFF').sort(
	(a, b) => a.kmPerDay - b.kmPerDay
);

/** The chiffchaff of the lesson: 382 km in 5 days. */
export const QUICK_CHIFFCHAFF = AWAY.find((f) => f.ring === 'SK03331')!;

export const byStrategy = (st: Strategy) => AWAY.filter((f) => f.strategy === st);
export const MEDIAN_SPEED = Object.fromEntries(
	STRATEGIES.filter((st) => st !== 'resident').map((st) => [
		st,
		median(byStrategy(st).map((f) => f.kmPerDay))
	])
) as Record<Exclude<Strategy, 'resident'>, number>;

/** Constant-speed guide lines the chart draws (km per day). */
export const SPEEDS = [10, 50, 100, 200];

export type Highlight = 'none' | 'chiffchaff' | 'fastest';
export type Scale = 'linear' | 'log';

/** The finds a highlight picks. */
export function picked(h: Highlight): Find[] {
	if (h === 'chiffchaff') return CHIFFCHAFFS;
	if (h === 'fastest') return FASTEST.slice(0, 3);
	return [];
}
