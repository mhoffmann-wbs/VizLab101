// Captures per month by age, from the default chart pandas draws (`crosstab(…).plot.bar()`: 18 grouped
// bars, month numbers on their side, `caught_at` as the axis title) to a chart that says its finding
// in six steps: the share the finding is about, names and percent, decluttered, a reference at half,
// the autumn highlighted with its numbers, the finding as the title. The counts come from the grammar
// engine (month derived from `caught_at`, colour by `age`); makeover.test.ts pins every number and
// every axis against pandas and matplotlib in .venv.
import type { Localized } from '#lib/i18n/langs.ts';
import { render } from '#lib/gg/render.ts';
import type { ChartSpec } from '#lib/gg/spec.ts';
import { TAB10 } from '#lib/viz/palettes.ts';
import { mplAxis } from '#lib/viz/scales.ts';

export { MONTH_NAMES } from '../../choosing/composition/months.ts';

export const AGES = ['adult', 'first-year'] as const;
export type Age = (typeof AGES)[number];

const countSpec: ChartSpec = {
	table: 'captures',
	derive: { as: 'month', month: 'caught_at' },
	mark: 'bar',
	x: { field: 'month', type: 'ordinal' },
	y: { aggregate: 'count', type: 'quantitative' },
	color: { field: 'age', type: 'nominal' }
};

export interface Month {
	month: number;
	n: Record<Age, number>;
	total: number;
	/** Share of first-year birds, 0–1. */
	share: number;
}

export const MONTHS: Month[] = (() => {
	const bars = render(countSpec, { style: 'matplotlib' }).panels[0].bars;
	const months = [...new Set(bars.map((b) => Number(b.x)))].sort((a, b) => a - b);
	return months.map((month) => {
		const n = Object.fromEntries(
			AGES.map((a) => {
				const b = bars.find((d) => Number(d.x) === month && d.group === a);
				return [a, b ? b.y1 - b.y0 : 0];
			})
		) as Record<Age, number>;
		const total = n.adult + n['first-year'];
		return { month, n, total, share: n['first-year'] / total };
	});
})();

export const byMonth = (month: number) => MONTHS.find((m) => m.month === month)!;

/** March to June and August to November: the two levels the chart ends up stating. */
export const SPRING = MONTHS.filter((m) => m.month <= 6);
export const AUTUMN = MONTHS.filter((m) => m.month >= 8);
const pct = (x: number) => Math.round(100 * x);
const range = (ms: Month[]) => [
	pct(Math.min(...ms.map((m) => m.share))),
	pct(Math.max(...ms.map((m) => m.share)))
];
export const SPRING_RANGE = range(SPRING);
export const AUTUMN_RANGE = range(AUTUMN);
export const JULY = pct(byMonth(7).share);

/** pandas' default colours for the two columns: the first two of matplotlib's cycle. */
export const AGE_COLOR: Record<Age, string> = { adult: TAB10[0], 'first-year': TAB10[1] };

/** The y axis `plot.bar()` gives the counts (bars stick to 0). */
export const COUNT_Y = mplAxis([0, ...MONTHS.flatMap((m) => AGES.map((a) => m.n[a]))], {
	sticky: [0]
});
/** The axes `share.plot(marker="o")` gives the share: months as numbers on x, y fitted to the data. */
export const SHARE_X = mplAxis(MONTHS.map((m) => m.month));
export const SHARE_Y = mplAxis(MONTHS.map((m) => m.share));
/** From the third step: `set_ylim(0, 1)`, ticks every 20 %. */
export const PERCENT_TICKS = [0, 0.2, 0.4, 0.6, 0.8, 1];

export const STEPS = [
	'default',
	'share',
	'scale',
	'declutter',
	'reference',
	'highlight',
	'title'
] as const;
export type Step = (typeof STEPS)[number];
/** Which steps are in place once you are at `step`. */
export const reached = (at: Step, step: Step) => STEPS.indexOf(at) >= STEPS.indexOf(step);

export const TITLE: Localized = {
	en: 'From August, about four in five birds caught are this year’s young',
	de: 'Ab August sind etwa vier von fünf gefangenen Vögeln diesjährige Jungvögel'
};
export const SUBTITLE: Localized = {
	en: 'Share of first-year birds among captures per month, Skerryholm 2026',
	de: 'Anteil der diesjährigen Vögel an den Fängen pro Monat, Skerryholm 2026'
};
