// Captures per species, the comparison the module is about: 25 bars in three orders. The counts come
// from the grammar engine (render of `spec`, the chart the Python panels draw), the names and the
// table's order (taxonomic, as the species list has them) from the `species` table.
// comparison.test.ts pins every number and rank the text states.
import { skerryholm } from '#lib/data/index.ts';
import type { ChartSpec } from '#lib/gg/spec.ts';
import { render } from '#lib/gg/render.ts';

/** The chart in the Python panels: horizontal bars, sorted, the most-caught species on top. */
export const spec: ChartSpec = {
	table: 'captures',
	mark: 'bar',
	x: { aggregate: 'count', type: 'quantitative' },
	y: { field: 'species', type: 'nominal', sort: 'descending' },
	title: 'Captures per species'
};

export const ORDERS = ['table', 'name', 'count'] as const;
export type Order = (typeof ORDERS)[number];

export interface SpeciesCount {
	code: string;
	name: string;
	n: number;
	/** 1 = caught most often. */
	rank: number;
}

const table = skerryholm.find((t) => t.name === 'species')!;
const counted = new Map(
	render(spec).panels[0].bars.map((b) => [b.x as string, b.y1 - b.y0] as const)
);

/** In the species table's order (taxonomic). */
const inTable = table.rows.map((r) => ({ code: r[0] as string, name: r[1] as string }));
const byCount = [...inTable].sort((a, b) => counted.get(b.code)! - counted.get(a.code)!);

export const SPECIES: SpeciesCount[] = inTable.map((s) => ({
	...s,
	n: counted.get(s.code)!,
	rank: byCount.indexOf(s) + 1
}));

/** The bars in one order: as the table lists them, A–Z by English name, or by count (largest first). */
export function ordered(order: Order): SpeciesCount[] {
	if (order === 'table') return SPECIES;
	if (order === 'name') return [...SPECIES].sort((a, b) => (a.name < b.name ? -1 : 1));
	return [...SPECIES].sort((a, b) => a.rank - b.rank);
}

/** Ranks the "find it" task asks for, in turn. */
export const RANKS = [5, 9, 3, 12, 7, 16, 4, 10, 6, 14, 8, 11];
