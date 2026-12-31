// Captures per species (choosing/comparison's SPECIES, most-caught first) and the questions the lesson
// asks of them. Each question picks its bars with one condition, the same one the Python writes as
// `counts["highlight"] = …`, and states its answer as a title. highlight.test.ts pins every number
// against pandas in .venv.
import { skerryholm } from '#lib/data/index.ts';
import { SPECIES, type SpeciesCount } from '../../choosing/comparison/species.ts';

export type Strategy = 'long-distance' | 'short-distance' | 'resident';
export interface Bar extends SpeciesCount {
	strategy: Strategy;
}

const table = skerryholm.find((t) => t.name === 'species')!;
const strategyOf = new Map(
	table.rows.map((r) => [r[0] as string, r[table.columns.findIndex((c) => c.name === 'strategy')]])
);

/** Most-caught first, as the chart sorts them. */
export const BARS: Bar[] = [...SPECIES]
	.sort((a, b) => a.rank - b.rank)
	.map((sp) => ({ ...sp, strategy: strategyOf.get(sp.code) as Strategy }));

export const TOTAL = BARS.reduce((a, b) => a + b.n, 0);
export const RARE_BELOW = 60;

export const QUESTIONS = ['none', 'most', 'long', 'rare'] as const;
export type Question = (typeof QUESTIONS)[number];

/** The bars each question lights up (none: every bar in one colour, nothing stands out). */
export const LIT: Record<Exclude<Question, 'none'>, Bar[]> = {
	most: [BARS[0]],
	long: BARS.filter((b) => b.strategy === 'long-distance'),
	rare: BARS.filter((b) => b.n < RARE_BELOW)
};

/** The condition in pandas, as the Python panels write it. */
export const CONDITION: Record<Exclude<Question, 'none'>, string> = {
	most: 'counts["name"] == "Robin"',
	long: 'counts["strategy"] == "long-distance"',
	rare: `counts["count"] < ${RARE_BELOW}`
};
/** The condition for one species you picked yourself. */
export const conditionFor = (b: Bar) => `counts["name"] == "${b.name}"`;

export const sum = (bars: Bar[]) => bars.reduce((a, b) => a + b.n, 0);
export const pct = (bars: Bar[]) => Math.round((100 * sum(bars)) / TOTAL);
