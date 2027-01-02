// The second example: the mean mass of the 184 garden warblers for each fat score (0 to 6), and how many birds
// each mean rests on. The same stat (a mean per group) also yields a count, and the count can be
// mapped to a channel: here the bar's opacity. Computed from the captures as pandas'
// `groupby("fat")["mass_g"].agg(["count", "mean"])` does; stat-transforms.test.ts pins every number
// against pandas in .venv and the opacity rule against the Altair snippet.
import { column } from '#lib/data/index.ts';

export interface FatBar {
	/** The fat score (0 to 6). */
	fat: number;
	/** Birds in the group: what the mean rests on. */
	n: number;
	/** Mean mass_g of those birds. */
	mean: number;
}

/** Fewer birds than this and the lesson outlines the bar with a dashed line (not colour alone). */
export const FEW = 10;
/** The count at which the opacity reaches 1; the Altair scale's domain is [0, FULL_AT]. */
export const FULL_AT = 70;
/** The opacity of a bar with no bird: the Altair scale's range is [MIN_OPACITY, 1]. */
export const MIN_OPACITY = 0.15;

export const SPECIES = 'GARWA';

export const FAT_BARS: FatBar[] = (() => {
	const [species, fat, mass] = [
		column('captures', 'species'),
		column('captures', 'fat') as number[],
		column('captures', 'mass_g') as number[]
	];
	const groups = new Map<number, number[]>();
	species.forEach((sp, i) => {
		if (sp === SPECIES) groups.set(fat[i], [...(groups.get(fat[i]) ?? []), mass[i]]);
	});
	return [...groups.keys()]
		.sort((a, b) => a - b)
		.map((f) => {
			const v = groups.get(f)!;
			return { fat: f, n: v.length, mean: v.reduce((a, b) => a + b, 0) / v.length };
		});
})();

/** Opacity of a bar over n birds: linear from MIN_OPACITY at 0 to 1 at FULL_AT (Altair's `scale=`). */
export const opacityOf = (n: number) =>
	MIN_OPACITY + ((1 - MIN_OPACITY) * Math.min(n, FULL_AT)) / FULL_AT;
