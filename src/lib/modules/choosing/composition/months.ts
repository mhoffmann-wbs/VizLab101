// Captures per month, split by migration strategy: the composition the module draws three ways. The
// counts come from the grammar engine (render of `countSpec`: strategy looked up from `species`, the
// month derived from `caught_at`), the same numbers the Python panels draw. composition.test.ts pins
// every number the questions and the text state.
import type { Localized } from '#lib/i18n/langs.ts';
import { render } from '#lib/gg/render.ts';
import type { ChartSpec } from '#lib/gg/spec.ts';

export const STRATEGIES = ['long-distance', 'resident', 'short-distance'] as const;
export type Strategy = (typeof STRATEGIES)[number];

const base = {
	table: 'captures',
	lookup: { table: 'species', on: 'species', key: 'code', field: 'strategy' },
	derive: { as: 'month', month: 'caught_at' },
	mark: 'bar',
	x: { field: 'month', type: 'ordinal' },
	color: { field: 'strategy', type: 'nominal' }
} as const;

/** Stacked counts: the numbers behind all three layouts. */
export const countSpec: ChartSpec = { ...base, y: { aggregate: 'count', type: 'quantitative' } };

/** The four-library panel: each month as shares of its captures (100 % stacked). */
export const spec: ChartSpec = {
	...base,
	y: { aggregate: 'count', type: 'quantitative', stack: 'normalize' },
	title: 'Captures per month by strategy'
};

export interface Month {
	month: number;
	/** Captures per strategy (0 where none). */
	n: Record<Strategy, number>;
	total: number;
}

export const MONTHS: Month[] = (() => {
	const bars = render(countSpec, { style: 'matplotlib' }).panels[0].bars;
	const months = [...new Set(bars.map((b) => Number(b.x)))].sort((a, b) => a - b);
	return months.map((month) => {
		const n = Object.fromEntries(
			STRATEGIES.map((s) => {
				const b = bars.find((d) => Number(d.x) === month && d.group === s);
				return [s, b ? b.y1 - b.y0 : 0];
			})
		) as Record<Strategy, number>;
		return { month, n, total: STRATEGIES.reduce((a, s) => a + n[s], 0) };
	});
})();

export const share = (m: Month, s: Strategy) => m.n[s] / m.total;
export const byMonth = (month: number) => MONTHS.find((m) => m.month === month)!;

/** The year as one whole: captures per strategy. */
export const YEAR = Object.fromEntries(
	STRATEGIES.map((s) => [s, MONTHS.reduce((a, m) => a + m.n[s], 0)])
) as Record<Strategy, number>;
export const YEAR_TOTAL = STRATEGIES.reduce((a, s) => a + YEAR[s], 0);

export const MONTH_NAMES: Record<number, Localized> = {
	3: { en: 'Mar', de: 'Mär' },
	4: { en: 'Apr', de: 'Apr' },
	5: { en: 'May', de: 'Mai' },
	6: { en: 'Jun', de: 'Jun' },
	7: { en: 'Jul', de: 'Jul' },
	8: { en: 'Aug', de: 'Aug' },
	9: { en: 'Sep', de: 'Sep' },
	10: { en: 'Oct', de: 'Okt' },
	11: { en: 'Nov', de: 'Nov' }
};

export const LAYOUTS = ['stacked', 'fill', 'grouped'] as const;
export type Layout = (typeof LAYOUTS)[number];

export const LAYOUT_NAMES: Record<Layout, Localized> = {
	stacked: { en: 'Stacked', de: 'Gestapelt' },
	fill: { en: '100 % stacked', de: '100 % gestapelt' },
	grouped: { en: 'Grouped', de: 'Gruppiert' }
};

export const KINDS = ['total', 'share', 'part'] as const;
export type Kind = (typeof KINDS)[number];

export interface Question {
	kind: Kind;
	label: Localized;
	question: Localized;
	/** The months that answer it. */
	right: number[];
	/** The layout that answers it at a glance. */
	best: Layout;
	/** Why, once you have answered. */
	why: Localized;
}

export const QUESTIONS: Question[] = [
	{
		kind: 'total',
		label: { en: 'Busiest month', de: 'Stärkster Monat' },
		question: {
			en: 'In which month were the most birds caught?',
			de: 'In welchem Monat wurden die meisten Vögel gefangen?'
		},
		right: [10],
		best: 'stacked',
		why: {
			en: 'October, 1,394 birds. The stacked bars show the total as the height of each bar. The 100 % bars are all the same height, and grouped bars leave you to add up three.',
			de: 'Oktober, 1.394 Vögel. Die gestapelten Balken zeigen die Summe als Höhe jedes Balkens. Die 100-%-Balken sind alle gleich hoch, und bei gruppierten Balken musst du drei addieren.'
		}
	},
	{
		kind: 'share',
		label: { en: 'Mostly residents', de: 'Meist Standvögel' },
		question: {
			en: 'In which month were residents more than half of the catch?',
			de: 'In welchem Monat waren Standvögel mehr als die Hälfte des Fangs?'
		},
		right: [6, 7],
		best: 'fill',
		why: {
			en: 'June (66 %) and July (65 %). In the 100 % bars every month has the same height, so a share is a length you can read against the 50 % line. In the stacked bars June and July are so short that their residents hardly show.',
			de: 'Juni (66 %) und Juli (65 %). In den 100-%-Balken sind alle Monate gleich hoch, also ist ein Anteil eine Länge, die du an der 50-%-Linie abliest. In den gestapelten Balken sind Juni und Juli so kurz, dass ihre Standvögel kaum auffallen.'
		}
	},
	{
		kind: 'part',
		label: { en: 'One part, two months', de: 'Ein Teil, zwei Monate' },
		question: {
			en: 'Were more short-distance migrants caught in April or in September?',
			de: 'Wurden im April oder im September mehr Kurzstreckenzieher gefangen?'
		},
		right: [9],
		best: 'grouped',
		why: {
			en: 'September, 530 against 444 in April. Grouped bars all start at zero, so you compare two positions on one scale. In the stacked bars the two segments float at different heights (from 89 and from 414), and in the 100 % bars April’s segment is the longer one (83 % against 56 %): a share, not a count.',
			de: 'September, 530 gegenüber 444 im April. Gruppierte Balken beginnen alle bei null, also vergleichst du zwei Positionen auf einer Skala. In den gestapelten Balken schweben die beiden Segmente auf verschiedenen Höhen (ab 89 und ab 414), und in den 100-%-Balken ist das Aprilsegment das längere (83 % gegenüber 56 %): ein Anteil, keine Anzahl.'
		}
	}
];
