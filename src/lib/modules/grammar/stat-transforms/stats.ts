// The lesson's one choice: which stat stands between the 421 goldcrests (mass against the time of day)
// and the mark. None: every bird is a point. Bin + count: the birds per hour of the day. Bin + mean:
// the mean mass per hour. Fit: one straight line through all of them. Each is one ChartSpec, which
// the grammar engine draws and writes as Altair code; stat-transforms.test.ts crosschecks all four in
// .venv and pins the numbers the text gives.
import type { ChartSpec } from '#lib/gg/spec.ts';

export const STATS = ['none', 'count', 'mean', 'fit'] as const;
export type Stat = (typeof STATS)[number];

/** The lesson starts without a stat: the rows as they are. */
export const START: Stat = 'none';

const base = {
	table: 'captures',
	derive: { as: 'hour', hour: 'caught_at' },
	filter: { field: 'species', oneOf: ['GOLDC'] }
} satisfies Partial<ChartSpec>;

/** The x and y of the unbinned charts: the data's range, not from 0 (Altair's default). */
const hour = { field: 'hour', type: 'quantitative', scale: { zero: false } } as const;
const mass = { field: 'mass_g', type: 'quantitative', scale: { zero: false } } as const;
const bin = { field: 'hour', type: 'quantitative', bin: { step: 1 } } as const;

export function specOf(stat: Stat): ChartSpec {
	switch (stat) {
		case 'none':
			return { ...base, mark: 'point', x: hour, y: mass };
		case 'count':
			return { ...base, mark: 'bar', x: bin, y: { aggregate: 'count', type: 'quantitative' } };
		case 'mean':
			return {
				...base,
				mark: 'bar',
				x: bin,
				y: { field: 'mass_g', type: 'quantitative', aggregate: 'mean' }
			};
		case 'fit':
			return { ...base, mark: 'line', x: hour, y: mass, fit: 'linear' };
	}
}
