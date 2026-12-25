// The lesson's one choice: how the captures per month of the three migration strategies share the
// space. Overlay: three lines, coloured, on one pair of axes. Facets: one panel per strategy on one
// shared y scale. Facets with their own y: each panel's y scale fitted to its own line. Each is one
// ChartSpec, which the grammar engine draws and writes as Altair code; facets.test.ts crosschecks all
// three in .venv and pins the numbers the text gives.
import type { ChartSpec } from '#lib/gg/spec.ts';
import { render } from '#lib/gg/render.ts';

export const LAYOUTS = ['overlay', 'shared', 'free'] as const;
export type Layout = (typeof LAYOUTS)[number];

/** The lesson starts with the overlay: the chart the colour chapter ended with. */
export const START: Layout = 'overlay';

const base = {
	table: 'captures',
	lookup: { table: 'species', on: 'species', key: 'code', field: 'strategy' },
	derive: { as: 'month', month: 'caught_at' },
	mark: 'line',
	x: { field: 'month', type: 'quantitative' },
	y: { aggregate: 'count', type: 'quantitative', title: 'captures' }
} satisfies Partial<ChartSpec>;

const strategy = { field: 'strategy', type: 'nominal' } as const;

export function specOf(layout: Layout): ChartSpec {
	switch (layout) {
		case 'overlay':
			return { ...base, color: strategy };
		case 'shared':
			return { ...base, column: strategy };
		case 'free':
			return { ...base, column: strategy, resolve: { y: 'independent' } };
	}
}

export interface Line {
	strategy: string;
	/** Captures in the year. */
	total: number;
	/** The busiest month (1–12) and its captures. */
	peak: { month: number; count: number };
	/** The top of the y axis the line is drawn on (Altair's: from 0, "nice"). */
	top: number;
}

/** Each strategy's line and the y axis it gets in a layout (as Altair draws it). */
export function linesOf(layout: Layout): Line[] {
	const r = render(specOf(layout));
	const all = r.panels.flatMap((p) =>
		p.series.map((s) => ({ s, axis: p.y ?? r.y, name: s.group ?? p.value! }))
	);
	return all
		.map(({ s, axis, name }) => {
			const best = s.points.reduce((a, b) => (b.y > a.y ? b : a));
			return {
				strategy: name,
				total: s.points.reduce((a, p) => a + p.y, 0),
				peak: { month: best.x, count: best.y },
				top: (axis.domain as [number, number])[1]
			};
		})
		.sort((a, b) => (a.strategy < b.strategy ? -1 : 1));
}
