// The wing lengths of the two whitethroats (Common and Lesser), the one column the module draws five
// ways: every bird (strip), counts per mm (histogram, seaborn's `discrete=True`), a smooth curve
// (seaborn's KDE), five numbers (box plot, matplotlib's Tukey whiskers) and the running share (ECDF).
// distribution.test.ts pins every number against seaborn, matplotlib and pandas in .venv.
import { skerryholm } from '#lib/data/index.ts';
import type { ChartSpec } from '#lib/gg/spec.ts';
import { kde } from '#lib/viz/kde.ts';
import { boxStats } from '#lib/viz/stats.ts';

export const SPECIES = ['WHITE', 'LESWH'];
/** The threshold of the share question: wings shorter than this. */
export const SHORTER_THAN = 68;

const captures = skerryholm.find((t) => t.name === 'captures')!;
const col = (name: string) => captures.columns.findIndex((c) => c.name === name);
const [iSpecies, iWing] = [col('species'), col('wing_mm')];

export interface Bird {
	species: string;
	wing: number;
}

/** In the order of captures.csv. */
export const BIRDS: Bird[] = captures.rows
	.filter((r) => SPECIES.includes(r[iSpecies] as string) && typeof r[iWing] === 'number')
	.map((r) => ({ species: r[iSpecies] as string, wing: r[iWing] as number }));

export const WINGS = BIRDS.map((b) => b.wing);

/** Birds per whole millimetre, from the shortest wing to the longest (empty ones included). */
export const COUNTS: { mm: number; n: number }[] = (() => {
	const lo = Math.min(...WINGS);
	const hi = Math.max(...WINGS);
	return Array.from({ length: hi - lo + 1 }, (_, i) => ({
		mm: lo + i,
		n: WINGS.filter((w) => w === lo + i).length
	}));
})();

export const DENSITY = kde(WINGS);
export const BOX = boxStats(WINGS);

/** Share of birds with a wing ≤ x (the ECDF, as seaborn's `ecdfplot` draws it). */
export const ecdf = (x: number) => WINGS.filter((w) => w <= x).length / WINGS.length;
export const shareShorter = WINGS.filter((w) => w < SHORTER_THAN).length / WINGS.length;

/** Local maxima of the density on seaborn's grid. */
export const PEAKS = DENSITY.grid
	.filter((p, i, g) => i > 0 && i < g.length - 1 && p.y > g[i - 1].y && p.y > g[i + 1].y)
	.map((p) => p.x);

/** The four-library panel: one box per species (the grammar engine writes the code). */
export const boxSpec: ChartSpec = {
	table: 'captures',
	filter: { field: 'species', oneOf: SPECIES },
	mark: 'boxplot',
	x: { field: 'wing_mm', type: 'quantitative', scale: { zero: false } },
	y: { field: 'species', type: 'nominal' },
	title: 'Wing length per species'
};
