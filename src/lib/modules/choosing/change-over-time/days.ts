// Captures per day through the season (15 March to 15 November), by migration strategy: the time series
// the module draws three ways. The counts come from the grammar engine (render of `strategySpec`: each
// capture's day and strategy), with the days nobody caught a bird filled in as 0, as pandas'
// `resample("D")` does. The 7-day means are centred, as `rolling(7, center=True).mean()` computes them.
// change-over-time.test.ts pins every number the questions and the text state against pandas.
import type { Localized } from '#lib/i18n/langs.ts';
import { SEASON } from '#lib/data/skerryholm.ts';
import { render } from '#lib/gg/render.ts';
import type { ChartSpec } from '#lib/gg/spec.ts';

export const STRATEGIES = ['long-distance', 'resident', 'short-distance'] as const;
export type Strategy = (typeof STRATEGIES)[number];

const DAY_MS = 86_400_000;

/** Captures per day and strategy, as the engine counts them (days without a capture have no point). */
const strategySpec: ChartSpec = {
	table: 'captures',
	lookup: { table: 'species', on: 'species', key: 'code', field: 'strategy' },
	derive: { as: 'day', day: 'caught_at' },
	mark: 'line',
	x: { field: 'day', type: 'temporal' },
	y: { aggregate: 'count', type: 'quantitative' },
	color: { field: 'strategy', type: 'nominal' }
};

/** The four-library panel: one line, a point for every day with at least one capture. */
export const spec: ChartSpec = {
	table: 'captures',
	derive: { as: 'day', day: 'caught_at' },
	mark: 'line',
	x: { field: 'day', type: 'temporal' },
	y: { aggregate: 'count', type: 'quantitative' },
	title: 'Captures per day'
};

export interface Day {
	/** Index from 0 (15 March). */
	i: number;
	/** ISO date, e.g. 2026-10-14. */
	date: string;
	n: Record<Strategy, number>;
	total: number;
}

const START = Date.parse(SEASON.from);
const END = Date.parse(SEASON.to);

export const DAYS: Day[] = (() => {
	const series = render(strategySpec, { style: 'matplotlib' }).panels[0].series;
	const days: Day[] = [];
	for (let t = START, i = 0; t <= END; t += DAY_MS, i++) {
		const n = Object.fromEntries(
			STRATEGIES.map((s) => {
				const p = series.find((d) => d.group === s)?.points.find((q) => q.x === t);
				return [s, p ? p.y : 0];
			})
		) as Record<Strategy, number>;
		const date = new Date(t).toISOString().slice(0, 10);
		days.push({ i, date, n, total: STRATEGIES.reduce((a, s) => a + n[s], 0) });
	}
	return days;
})();

/** Centred rolling mean over `window` days (odd), null where the window runs past the season. */
export function rolling(values: number[], window = 7): (number | null)[] {
	const h = (window - 1) / 2;
	return values.map((_, i) => {
		if (i < h || i + h >= values.length) return null;
		let sum = 0;
		for (let j = i - h; j <= i + h; j++) sum += values[j];
		return sum / window;
	});
}

export const TOTAL = DAYS.map((d) => d.total);
export const SMOOTH = rolling(TOTAL);
export const SMOOTH_BY = Object.fromEntries(
	STRATEGIES.map((s) => [s, rolling(DAYS.map((d) => d.n[s]))])
) as Record<Strategy, (number | null)[]>;

export const dayOf = (date: string) => DAYS.find((d) => d.date === date)!;

/** The first day of each month in the season (axis ticks), as day indices. */
export const MONTH_STARTS = DAYS.filter((d) => d.date.endsWith('-01')).map((d) => d.i);

const MONTHS: Record<string, Localized> = {
	'03': { en: 'Mar', de: 'Mär' },
	'04': { en: 'Apr', de: 'Apr' },
	'05': { en: 'May', de: 'Mai' },
	'06': { en: 'Jun', de: 'Jun' },
	'07': { en: 'Jul', de: 'Jul' },
	'08': { en: 'Aug', de: 'Aug' },
	'09': { en: 'Sep', de: 'Sep' },
	'10': { en: 'Oct', de: 'Okt' },
	'11': { en: 'Nov', de: 'Nov' }
};
const LONG_MONTHS: Record<string, Localized> = {
	'03': { en: 'March', de: 'März' },
	'04': { en: 'April', de: 'April' },
	'05': { en: 'May', de: 'Mai' },
	'06': { en: 'June', de: 'Juni' },
	'07': { en: 'July', de: 'Juli' },
	'08': { en: 'August', de: 'August' },
	'09': { en: 'September', de: 'September' },
	'10': { en: 'October', de: 'Oktober' },
	'11': { en: 'November', de: 'November' }
};

/** Short month name of a day index (axis). */
export const monthLabel = (i: number, lang: 'en' | 'de') => MONTHS[DAYS[i].date.slice(5, 7)][lang];

/** "14 October" / "14. Oktober". */
export function dateLabel(i: number, lang: 'en' | 'de'): string {
	const d = DAYS[i].date;
	const day = Number(d.slice(8));
	const month = LONG_MONTHS[d.slice(5, 7)][lang];
	return lang === 'de' ? `${day}. ${month}` : `${day} ${month}`;
}

export const VIEWS = ['day', 'smooth', 'strategy'] as const;
export type View = (typeof VIEWS)[number];

export const VIEW_NAMES: Record<View, Localized> = {
	day: { en: 'Per day', de: 'Pro Tag' },
	smooth: { en: '7-day mean', de: '7-Tage-Mittel' },
	strategy: { en: '7-day mean by strategy', de: '7-Tage-Mittel nach Strategie' }
};

export const KINDS = ['peak', 'season', 'part'] as const;
export type Kind = (typeof KINDS)[number];

export interface Question {
	kind: Kind;
	label: Localized;
	question: Localized;
	/** The days that count as right (ISO dates, first and last). */
	right: [string, string];
	/** The view that answers it at a glance. */
	best: View;
	why: Localized;
}

export const QUESTIONS: Question[] = [
	{
		kind: 'peak',
		label: { en: 'Busiest day', de: 'Stärkster Tag' },
		question: {
			en: 'On which day were the most birds caught?',
			de: 'An welchem Tag wurden die meisten Vögel gefangen?'
		},
		right: ['2026-10-14', '2026-10-14'],
		best: 'day',
		why: {
			en: '14 October, 286 birds: a fall of migrants after two days of easterly wind, almost twice the next day (157). Only the line per day shows single days. The 7-day mean spreads the fall over a week and tops out at 97 on 13 October, a day with 65 birds.',
			de: '14. Oktober, 286 Vögel: ein Fall von Zugvögeln nach zwei Tagen Ostwind, fast doppelt so viele wie am Tag danach (157). Nur die Linie pro Tag zeigt einzelne Tage. Das 7-Tage-Mittel verteilt den Fall auf eine Woche und erreicht sein Maximum mit 97 am 13. Oktober, einem Tag mit 65 Vögeln.'
		}
	},
	{
		kind: 'season',
		label: { en: 'Spring peak', de: 'Frühjahrsgipfel' },
		question: {
			en: 'When was spring passage at its height?',
			de: 'Wann war der Frühjahrszug auf seinem Höhepunkt?'
		},
		right: ['2026-05-11', '2026-05-17'],
		best: 'smooth',
		why: {
			en: 'Mid-May: the 7-day mean peaks on 14 May at 26 birds a day. Day by day the count jumps up or down by 6 birds on average, so single days in April (31 on 16 April) look about as busy as the best days in May. The mean is a course you can read: two humps, mid-April (21 a day) and mid-May, the higher one in May.',
			de: 'Mitte Mai: Das 7-Tage-Mittel erreicht am 14. Mai seinen Gipfel mit 26 Vögeln pro Tag. Von Tag zu Tag springt die Zahl im Schnitt um 6 Vögel nach oben oder unten, sodass einzelne Apriltage (31 am 16. April) etwa so stark wirken wie die besten Tage im Mai. Das Mittel ist ein Verlauf, den du ablesen kannst: zwei Buckel, Mitte April (21 pro Tag) und Mitte Mai, der höhere im Mai.'
		}
	},
	{
		kind: 'part',
		label: { en: 'One part', de: 'Ein Teil' },
		question: {
			en: 'When did the long-distance migrants peak in autumn?',
			de: 'Wann hatten die Langstreckenzieher im Herbst ihren Gipfel?'
		},
		right: ['2026-08-24', '2026-08-30'],
		best: 'strategy',
		why: {
			en: 'Late August: their 7-day mean peaks on 27 August at 28 birds a day, then falls. In the line of all birds that peak is a small bump, because the short-distance migrants keep the total rising until mid-October. One line per part shows each part’s own course.',
			de: 'Ende August: Ihr 7-Tage-Mittel erreicht am 27. August seinen Gipfel mit 28 Vögeln pro Tag und fällt dann. In der Linie aller Vögel ist dieser Gipfel nur ein kleiner Buckel, weil die Kurzstreckenzieher die Summe bis Mitte Oktober steigen lassen. Eine Linie pro Teil zeigt den Verlauf jedes Teils.'
		}
	}
];

/** Whether a picked day answers a question. */
export const isRight = (q: Question, i: number | undefined) =>
	i !== undefined && !!DAYS[i] && DAYS[i].date >= q.right[0] && DAYS[i].date <= q.right[1];
