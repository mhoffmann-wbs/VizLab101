// The lesson's two choices over the 60 recoveries (distance from Skerryholm against days since
// ringing): the x scale (linear or log) and whether the one bird found 0 km from the station stays in.
// Each choice is one ChartSpec, which the grammar engine draws and writes as Altair code;
// scales.test.ts crosschecks all four in .venv and pins the numbers the text gives.
import type { ChartSpec } from '#lib/gg/spec.ts';

export const SCALES = ['linear', 'log'] as const;
export const ZEROS = ['keep', 'drop'] as const;
export type ScaleType = (typeof SCALES)[number];
export type Zero = (typeof ZEROS)[number];

export interface Choice {
	scale: ScaleType;
	zero: Zero;
}

/** The choice the lesson starts with: Altair's default, a linear x with every bird. */
export const START: Choice = { scale: 'linear', zero: 'keep' };

export function specOf(c: Choice): ChartSpec {
	return {
		table: 'recoveries',
		...(c.zero === 'drop' ? { filter: { field: 'distance_km', gt: 0 } } : {}),
		mark: 'point',
		x: {
			field: 'distance_km',
			type: 'quantitative',
			...(c.scale === 'log' ? { scale: { type: 'log' as const } } : {})
		},
		y: { field: 'days', type: 'quantitative' }
	};
}

/**
 * Three groups of recoveries, far apart: found on the island (0–2 km), a few hundred km away
 * (223–842 km, around the North Sea) and a thousand km or more (1,260–5,750 km: Finland, then
 * Iberia to West Africa). Bounds in km, the upper one exclusive.
 */
export const GROUPS = [
	{ key: 'island', from: 0, to: 100 },
	{ key: 'hundreds', from: 100, to: 1000 },
	{ key: 'thousands', from: 1000, to: Infinity }
] as const;
export type GroupKey = (typeof GROUPS)[number]['key'];

export const groupOf = (km: number): GroupKey => GROUPS.find((g) => km >= g.from && km < g.to)!.key;

export const CHOICES: Choice[] = SCALES.flatMap((scale) => ZEROS.map((zero) => ({ scale, zero })));
export const nameOf = (c: Choice) => `${c.scale} ${c.zero}`;
