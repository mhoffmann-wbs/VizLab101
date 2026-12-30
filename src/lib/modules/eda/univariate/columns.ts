// One column at a time, two ways: the whole column as seaborn's histogram (`histplot`, bins 'auto',
// on a linear or a log axis) and one strip per species, ordered by the species' median. Each bird is
// also measured against the median of its own species: a value more than K times above it (or below
// 1/K of it) is flagged. univariate.test.ts pins the bins against seaborn and the flagged rows
// against pandas in .venv.
import { skerryholm } from '#lib/data/index.ts';
import { DECIMAL_SLIPS, SWAPPED } from '#lib/data/skerryholm.ts';
import { histogram, histogramEdges, type Bin } from '#lib/viz/bins.ts';
import { median } from '#lib/viz/stats.ts';

export const COLUMNS = ['wing_mm', 'mass_g'] as const;
export type Column = (typeof COLUMNS)[number];
export type Scale = 'linear' | 'log';

/** The four thrushes: the second hump of both columns. */
export const THRUSHES = ['REDWI', 'SONTH', 'BLABI', 'FIELD'];

export interface Bird {
	id: number;
	species: string;
	name: string;
	wing_mm: number;
	mass_g: number;
}

const table = (name: string) => skerryholm.find((t) => t.name === name)!;
const colOf = (name: string, c: string) => table(name).columns.findIndex((x) => x.name === c);

/** Species code → English name (the species table's `name`). */
export const NAMES: Record<string, string> = Object.fromEntries(
	table('species').rows.map((r) => [r[colOf('species', 'code')], r[colOf('species', 'name')]])
);

/** Every capture, in the order of captures.csv. */
export const BIRDS: Bird[] = table('captures').rows.map((r) => {
	const species = r[colOf('captures', 'species')] as string;
	return {
		id: r[colOf('captures', 'capture_id')] as number,
		species,
		name: NAMES[species],
		wing_mm: r[colOf('captures', 'wing_mm')] as number,
		mass_g: r[colOf('captures', 'mass_g')] as number
	};
});

export const values = (col: Column) => BIRDS.map((b) => b[col]);

/** Median of each species (`groupby("species")[col].median()`). */
export const MEDIANS: Record<Column, Map<string, number>> = Object.fromEntries(
	COLUMNS.map((col) => {
		const by = new Map<string, number[]>();
		for (const b of BIRDS) by.set(b.species, [...(by.get(b.species) ?? []), b[col]]);
		return [col, new Map([...by].map(([s, xs]) => [s, median(xs)]))];
	})
) as Record<Column, Map<string, number>>;

/**
 * Species names from the lowest median to the highest; ties keep the A–Z order of the names
 * (`groupby("name")[col].median().sort_values(kind="stable").index`).
 */
export function order(col: Column): string[] {
	return Object.keys(NAMES)
		.map((code) => ({ name: NAMES[code], m: MEDIANS[col].get(code)! }))
		.sort((a, b) => a.m - b.m || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
		.map((s) => s.name);
}

/** A bird's value divided by the median of its species. */
export const ratio = (b: Bird, col: Column) => b[col] / MEDIANS[col].get(b.species)!;

/** The birds whose value is more than `k` times their species' median, or below 1/k of it. */
export const flagged = (col: Column, k: number) =>
	BIRDS.filter((b) => ratio(b, col) > k || ratio(b, col) < 1 / k);

/**
 * seaborn's `histplot` bins: NumPy's 'auto' rule on the values, or with `log_scale=True` on their
 * log10, with the edges then raised back to 10^edge.
 */
export function bins(col: Column, scale: Scale): Bin[] {
	const xs = values(col);
	if (scale === 'linear') return histogram(xs, histogramEdges(xs, 'auto'));
	const logs = xs.map(Math.log10);
	return histogram(logs, histogramEdges(logs, 'auto')).map((b) => ({
		x0: 10 ** b.x0,
		x1: 10 ** b.x1,
		count: b.count
	}));
}

/** The planted errors: four decimal slips and the willow warbler with wing and mass swapped. */
export const ERRORS: Record<Column, number[]> = {
	mass_g: [...DECIMAL_SLIPS, SWAPPED].sort((a, b) => a - b),
	wing_mm: [SWAPPED]
};
