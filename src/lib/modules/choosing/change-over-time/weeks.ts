// Weekly sums of the captures per day, as pandas' `daily.resample("W-SUN").sum()` makes them: a week
// ends on its anchor day and is labelled with it, and the season's first and last weeks only hold the
// days the season has. Next to them the centred 7-day sum, `daily.rolling(7, center=True).sum()`: any
// seven days in a row, with no boundary. change-over-time.test.ts pins every number against pandas.
import type { Localized } from '#lib/i18n/langs.ts';
import { DAYS, TOTAL } from './days.ts';

/** pandas' anchors, in the order of the picker. "W" is "W-SUN". */
export const ANCHORS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'] as const;
export type Anchor = (typeof ANCHORS)[number];

export const ANCHOR_NAMES: Record<Anchor, Localized> = {
	SUN: { en: 'Sun', de: 'So' },
	MON: { en: 'Mon', de: 'Mo' },
	TUE: { en: 'Tue', de: 'Di' },
	WED: { en: 'Wed', de: 'Mi' },
	THU: { en: 'Thu', de: 'Do' },
	FRI: { en: 'Fri', de: 'Fr' },
	SAT: { en: 'Sat', de: 'Sa' }
};

export const LONG_ANCHOR_NAMES: Record<Anchor, Localized> = {
	SUN: { en: 'Sunday', de: 'Sonntag' },
	MON: { en: 'Monday', de: 'Montag' },
	TUE: { en: 'Tuesday', de: 'Dienstag' },
	WED: { en: 'Wednesday', de: 'Mittwoch' },
	THU: { en: 'Thursday', de: 'Donnerstag' },
	FRI: { en: 'Friday', de: 'Freitag' },
	SAT: { en: 'Saturday', de: 'Samstag' }
};

export interface Week {
	/** Day indices (from 0 = 15 March) of its first and last day in the season. */
	first: number;
	last: number;
	/** The label pandas gives it: the anchor day, which may lie after the season. */
	label: string;
	sum: number;
}

const weekday = (date: string) => new Date(date + 'T00:00:00Z').getUTCDay(); // 0 = Sunday

/** The weeks of `daily.resample("W-<anchor>").sum()`. */
export function weeks(anchor: Anchor): Week[] {
	const end = ANCHORS.indexOf(anchor);
	const out: Week[] = [];
	let first = 0;
	for (const d of DAYS) {
		if (weekday(d.date) === end || d.i === DAYS.length - 1) {
			const ahead = (end - weekday(d.date) + 7) % 7; // the last week's label lies after the season
			const label = new Date(Date.parse(d.date) + ahead * 86_400_000).toISOString().slice(0, 10);
			const sum = TOTAL.slice(first, d.i + 1).reduce((a, b) => a + b, 0);
			out.push({ first, last: d.i, label, sum });
			first = d.i + 1;
		}
	}
	return out;
}

/** Centred 7-day sums, null where the window runs past the season. */
export const ANY7: (number | null)[] = TOTAL.map((_, i) =>
	i < 3 || i + 3 >= TOTAL.length ? null : TOTAL.slice(i - 3, i + 4).reduce((a, b) => a + b, 0)
);

/** The busiest week of an anchor (the first, if two tie). */
export const busiest = (ws: Week[]) => ws.reduce((a, b) => (b.sum > a.sum ? b : a));

/** The largest 7-day sum and its centre day. */
export const ANY7_TOP = ANY7.reduce<{ i: number; sum: number }>(
	(a, s, i) => (s !== null && s > a.sum ? { i, sum: s } : a),
	{ i: -1, sum: -1 }
);
