// The lesson's small grammar: three species of the captures table (none of their 1,100 birds has a
// planted error), a mark, and a column (or a count) on x, y and colour. Each choice becomes one
// ChartSpec, which the grammar engine draws and writes as Altair code. A choice the engine refuses
// gets the lesson's reason (`problems`); data-aesthetics-marks.test.ts checks that the reasons and
// the engine's `validate` agree on every one of the 72 choices, and crosschecks the 24 it draws.
import type { ChartSpec, FieldType } from '#lib/gg/spec.ts';

/** Goldcrest, blackcap, redwing: three clouds far apart in wing and mass, and no planted errors. */
export const SPECIES = ['GOLDC', 'BLACA', 'REDWI'];

export const MARKS = ['point', 'line', 'bar'] as const;
export const X_FIELDS = ['wing_mm', 'month', 'species', 'age'] as const;
export const Y_FIELDS = ['mass_g', 'count'] as const;
export const COLOR_FIELDS = ['none', 'species', 'age'] as const;

export type Mark = (typeof MARKS)[number];
export type XField = (typeof X_FIELDS)[number];
export type YField = (typeof Y_FIELDS)[number];
export type ColorField = (typeof COLOR_FIELDS)[number];

export interface Choice {
	mark: Mark;
	x: XField;
	y: YField;
	color: ColorField;
}

/** The measurement level of each column, as Altair's shorthand writes it after the colon. */
export const TYPES: Record<XField | 'mass_g', FieldType> = {
	wing_mm: 'quantitative',
	mass_g: 'quantitative',
	month: 'quantitative',
	species: 'nominal',
	age: 'nominal'
};

/** The choice the lesson starts with: a scatter plot of wing against mass, one colour per species. */
export const START: Choice = { mark: 'point', x: 'wing_mm', y: 'mass_g', color: 'species' };

export function specOf(c: Choice): ChartSpec {
	return {
		table: 'captures',
		...(c.x === 'month' ? { derive: { as: 'month', month: 'caught_at' } } : {}),
		filter: { field: 'species', oneOf: SPECIES },
		mark: c.mark,
		x: { field: c.x, type: TYPES[c.x] },
		y:
			c.y === 'count'
				? { aggregate: 'count', type: 'quantitative' }
				: { field: c.y, type: 'quantitative' },
		...(c.color === 'none' ? {} : { color: { field: c.color, type: 'nominal' as const } })
	};
}

/**
 * Why the engine doesn't draw a choice, in the lesson's terms (empty when it does):
 * `point-x` points on a category, `point-y` points of a count, `line-x` a line across categories,
 * `bar-x` bars on a number, `bar-y` bars of single values, `bar-same` colour on the bars' own column.
 */
export type Problem = 'point-x' | 'point-y' | 'line-x' | 'bar-x' | 'bar-y' | 'bar-same';

export function problems(c: Choice): Problem[] {
	const nominal = TYPES[c.x] === 'nominal';
	const out: Problem[] = [];
	if (c.mark === 'point') {
		if (nominal) out.push('point-x');
		if (c.y === 'count') out.push('point-y');
	} else if (c.mark === 'line') {
		if (nominal) out.push('line-x');
	} else {
		if (!nominal) out.push('bar-x');
		if (c.y !== 'count') out.push('bar-y');
		if (c.color === c.x) out.push('bar-same');
	}
	return out;
}

/** Every choice the lesson offers, in control order. */
export const CHOICES: Choice[] = MARKS.flatMap((mark) =>
	X_FIELDS.flatMap((x) =>
		Y_FIELDS.flatMap((y) => COLOR_FIELDS.map((color) => ({ mark, x, y, color })))
	)
);

/** A short name for a choice: `point wing_mm mass_g species`. */
export const nameOf = (c: Choice) => `${c.mark} ${c.x} ${c.y} ${c.color}`;
