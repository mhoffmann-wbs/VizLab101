// Captures per week through the season, in 7-day blocks from 15 March, as pandas'
// `captures.resample("7D", on="caught_at").size()` labels and counts them (from choosing/change-over-time's
// DAYS). 246 days make 35 full weeks and one more "week" of one day (15 November, 2 birds). A window is a
// first and a last week; its claim compares the two: (last − first) / first, the percent change a headline
// gives. The same season then reads as a boom (5 July → 11 October: +5,855 %), a collapse (11 October →
// 8 November: −96 %), no change at all (17 May → 25 October: −1 %), or a crash made of one day (8 → 15
// November: −92 %). cherry-picked-ranges.test.ts pins every count and percentage against pandas in .venv.
import { DAYS, monthLabel } from '../../choosing/change-over-time/days.ts';

export { monthLabel };

export interface Week {
	/** Index from 0 (the week from 15 March). */
	i: number;
	/** The week's first day, ISO (pandas' label), e.g. 2026-10-11. */
	date: string;
	/** Days the week holds: 7, the last one 1. */
	days: number;
	birds: number;
}

export const WEEKS: Week[] = Array.from({ length: Math.ceil(DAYS.length / 7) }, (_, i) => {
	const ds = DAYS.slice(i * 7, i * 7 + 7);
	return { i, date: ds[0].date, days: ds.length, birds: ds.reduce((a, d) => a + d.total, 0) };
});

/** The weeks of seven days (all but the last). */
export const FULL = WEEKS.filter((w) => w.days === 7);

export const weekOf = (date: string) => WEEKS.find((w) => w.date === date)!;

/** The claim a window makes: the last week against the first, as a fraction (−0.96 = down 96 %). */
export const change = (from: number, to: number) => WEEKS[to].birds / WEEKS[from].birds - 1;

export const CLAIMS = ['boom', 'collapse', 'flat', 'season', 'partial'] as const;
export type Claim = (typeof CLAIMS)[number];

/** Each headline's window: its first and last week (ISO dates of their first days). */
export const WINDOWS: Record<Claim, [string, string]> = {
	boom: ['2026-07-05', '2026-10-11'],
	collapse: ['2026-10-11', '2026-11-08'],
	flat: ['2026-05-17', '2026-10-25'],
	season: ['2026-03-15', '2026-11-08'],
	partial: ['2026-11-08', '2026-11-15']
};

export const windowOf = (c: Claim): [number, number] => [
	weekOf(WINDOWS[c][0]).i,
	weekOf(WINDOWS[c][1]).i
];

/** The highest and the lowest full week of the season. */
export const PEAK = FULL.reduce((a, w) => (w.birds > a.birds ? w : a));
export const LOW = FULL.reduce((a, w) => (w.birds < a.birds ? w : a));
