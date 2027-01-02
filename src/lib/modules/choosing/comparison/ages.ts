// Two groupings at once: captures of six species by age (first-year or adult), the second example of
// the module. The counts come from the grammar engine (render of `groupedSpec`, the chart the Python
// panels draw). comparison.test.ts pins every number the text states.
import type { ChartSpec } from '#lib/gg/spec.ts';
import { render } from '#lib/gg/render.ts';

/** The four residents and two short-distance migrants, A–Z by code as every library sorts them. */
export const AGE_SPECIES = ['BLUTI', 'DUNNO', 'GOLDC', 'GRETI', 'ROBIN', 'WREN'] as const;
export const AGES = ['adult', 'first-year'] as const;
export type Age = (typeof AGES)[number];

/** The chart in the Python panels: the two ages side by side in each species. */
export const groupedSpec: ChartSpec = {
	table: 'captures',
	filter: { field: 'species', oneOf: [...AGE_SPECIES] },
	mark: 'bar',
	x: { field: 'species', type: 'nominal' },
	y: { aggregate: 'count', type: 'quantitative', stack: 'group' },
	color: { field: 'age', type: 'nominal' },
	title: 'Captures per species and age'
};

export interface AgeCounts {
	code: (typeof AGE_SPECIES)[number];
	adult: number;
	firstYear: number;
	total: number;
}

const bars = render(groupedSpec).panels[0].bars;
const count = (code: string, age: Age) =>
	bars.find((b) => b.x === code && b.group === age)?.y1 ?? 0;

export const AGE_COUNTS: AgeCounts[] = AGE_SPECIES.map((code) => {
	const adult = count(code, 'adult');
	const firstYear = count(code, 'first-year');
	return { code, adult, firstYear, total: adult + firstYear };
});

export const QUESTIONS = ['moreAdults', 'most', 'closest'] as const;
export type Question = (typeof QUESTIONS)[number];

/** The species each question asks for. */
export function answer(q: Question): AgeCounts {
	const by = (f: (c: AgeCounts) => number) => [...AGE_COUNTS].sort((a, b) => f(a) - f(b))[0];
	if (q === 'moreAdults') return AGE_COUNTS.find((c) => c.adult > c.firstYear)!;
	if (q === 'most') return by((c) => -c.total);
	return by((c) => Math.abs(c.adult - c.firstYear));
}
