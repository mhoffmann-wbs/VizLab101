// Overplotting on a grid, the second example: the 421 goldcrests' fat score (whole numbers 0–5) against
// their mass (weighed to 0.1 g). Many birds share one (fat, mass) pair exactly, so opaque dots hide
// them completely, however small the dots. Three views: the dots as they are, jittered sideways, and a
// 2D histogram with one column per fat score and 0.2 g rows (the Python panel's `hist2d` bins).
// overplotting.test.ts pins every number against .venv.
import { skerryholm } from '#lib/data/index.ts';

const captures = skerryholm.find((t) => t.name === 'captures')!;
const col = (name: string) => captures.columns.findIndex((c) => c.name === name);
const [iSpecies, iFat, iMass] = [col('species'), col('fat'), col('mass_g')];

export interface Bird {
	fat: number;
	mass: number;
}

/** The goldcrests in the order of captures.csv. */
export const BIRDS: Bird[] = captures.rows
	.filter((r) => r[iSpecies] === 'GOLDC')
	.map((r) => ({ fat: r[iFat] as number, mass: r[iMass] as number }));

const key = (b: Bird) => `${b.fat}|${b.mass.toFixed(1)}`;

/** Each distinct (fat, mass) pair and how many birds share it, the largest stack first. */
export const POSITIONS: { fat: number; mass: number; n: number }[] = (() => {
	const m = new Map<string, { fat: number; mass: number; n: number }>();
	for (const b of BIRDS) {
		const k = key(b);
		const p = m.get(k) ?? { fat: b.fat, mass: b.mass, n: 0 };
		p.n++;
		m.set(k, p);
	}
	return [...m.values()].sort((a, b) => b.n - a.n || a.fat - b.fat || a.mass - b.mass);
})();

export const FATS = [...new Set(BIRDS.map((b) => b.fat))].sort((a, b) => a - b);

/** The 2D histogram's edges: one column per fat score, rows of 0.2 g from 4.75 g (between two weighings). */
export const FAT_EDGES = [...FATS, FATS.length].map((f) => f - 0.5);
export const MASS_STEP = 0.2;
export const MASS_START = 4.75;
const maxMass = Math.max(...BIRDS.map((b) => b.mass));
export const MASS_EDGES = Array.from(
	{ length: Math.ceil((maxMass - MASS_START) / MASS_STEP) + 1 },
	(_, i) => Math.round((MASS_START + i * MASS_STEP) * 100) / 100
);

/** counts[i][j]: birds with fat FATS[i] and mass in [MASS_EDGES[j], MASS_EDGES[j + 1]). */
export const COUNTS: number[][] = FATS.map((f) =>
	MASS_EDGES.slice(0, -1).map(
		(lo, j) => BIRDS.filter((b) => b.fat === f && b.mass >= lo && b.mass < MASS_EDGES[j + 1]).length
	)
);

/**
 * A sideways shift for each bird, spread evenly over ±`width` (a stand-in for NumPy's random uniform
 * jitter: the same spread, drawn without a random generator so the page is the same on every visit).
 */
export const jitter = (i: number, width: number) => (((i * 0.618034) % 1) * 2 - 1) * width;
