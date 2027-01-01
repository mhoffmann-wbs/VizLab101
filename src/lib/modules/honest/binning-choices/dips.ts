// The wings of the 265 whitethroats (Common and Lesser: two species, one column) in bins of 1 to 7 mm,
// each width from every start it has. The wings are whole millimetres (59–78), so the edges sit
// halfway between them (58.5, 59.5, …) and no bird lands on an edge; a width of w mm has w different
// starts, then the bins repeat. Whether a histogram shows the gap between the species depends on both:
// at 2 and 3 mm a deep dip at every start, at 4 mm the start decides, from 6 mm one hump at every
// start. At 1 mm the gap shows, and so does ringer RS's rounding to 0 and 5 (the bars at 65 and 70).
// The dip is measured as the deepest valley between two higher bins: 1 − valley / the lower of the two.
// binning-choices.test.ts pins every count against NumPy in .venv.
import { column } from '#lib/data/index.ts';
import { histogram, type Bin } from '#lib/viz/bins.ts';

export const SPECIES = ['LESWH', 'WHITE'] as const;
export type Species = (typeof SPECIES)[number];
export const HEAPING = 'RS';

export interface Bird {
	species: Species;
	wing: number;
	ringer: string;
}

export const BIRDS: Bird[] = (() => {
	const species = column('captures', 'species') as string[];
	const wings = column('captures', 'wing_mm') as number[];
	const ringers = column('captures', 'ringer') as string[];
	return species.flatMap((sp, i) =>
		(SPECIES as readonly string[]).includes(sp)
			? [{ species: sp as Species, wing: wings[i], ringer: ringers[i] }]
			: []
	);
})();

export const WINGS = BIRDS.map((b) => b.wing);
export const MIN = Math.min(...WINGS);
export const MAX = Math.max(...WINGS);

export const WIDTHS = [1, 2, 3, 4, 5, 6, 7] as const;
export type Width = (typeof WIDTHS)[number];

/** The w starts of width w: the first edge half a millimetre below the shortest wing, then back. */
export const starts = (w: number) => Array.from({ length: w }, (_, i) => MIN - 0.5 - i);

/**
 * The edges from `start` in steps of `w` until the longest wing is inside, as
 * `np.arange(start, wings.max() + w, w)` gives them (the panels' code).
 */
export function edges(w: number, start: number): number[] {
	const out: number[] = [];
	for (let i = 0; start + i * w < MAX + w; i++) out.push(start + i * w);
	return out;
}

export interface StackedBin extends Bin {
	/** Birds per species in the bin. */
	by: Record<Species, number>;
}

export function bins(w: number, start: number): StackedBin[] {
	const e = edges(w, start);
	const per = Object.fromEntries(
		SPECIES.map((sp) => [
			sp,
			histogram(
				BIRDS.filter((b) => b.species === sp).map((b) => b.wing),
				e
			)
		])
	) as Record<Species, Bin[]>;
	return histogram(WINGS, e).map((b, i) => ({
		...b,
		by: { LESWH: per.LESWH[i].count, WHITE: per.WHITE[i].count }
	}));
}

export interface Dip {
	/** 1 − valley / the lower of the two higher bins around it; 0 for one hump. */
	depth: number;
	/** The valley's bin and the two bins around it (the highest on each side). */
	valley?: Bin;
	left?: Bin;
	right?: Bin;
}

/** The deepest valley between two higher bins (the first one where two are equally deep). */
export function dip(bs: Bin[]): Dip {
	let best: Dip = { depth: 0 };
	for (let j = 1; j < bs.length - 1; j++) {
		const left = bs.slice(0, j).reduce((a, b) => (b.count > a.count ? b : a));
		const right = bs.slice(j + 1).reduce((a, b) => (b.count > a.count ? b : a));
		const lower = Math.min(left.count, right.count);
		if (lower <= bs[j].count) continue;
		const depth = 1 - bs[j].count / lower;
		if (depth > best.depth + 1e-12) best = { depth, valley: bs[j], left, right };
	}
	return best;
}
