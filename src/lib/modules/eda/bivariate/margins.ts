// The joint view and its margins, the second example: wing against mass for the 4,494 birds kept (the
// five errors left out), with each column's histogram along its axis as seaborn's `jointplot` draws
// them (`histplot` with NumPy's "auto" bins: 47 for the wing, 86 for the mass). bivariate.test.ts pins
// the edges and counts against the figure in .venv.
import { histogram, histogramEdges, type Bin } from '#lib/viz/bins.ts';
import { birds } from './pairs.ts';

export const KEPT = birds(false);
export const WING = KEPT.map((b) => b.wing_mm);
export const MASS = KEPT.map((b) => b.mass_g);

export const WING_BINS: Bin[] = histogram(WING, histogramEdges(WING, 'auto'));
export const MASS_BINS: Bin[] = histogram(MASS, histogramEdges(MASS, 'auto'));

/** The widest stretch of a column with no bird in it: [the value below, the value above]. */
export function gap(values: number[]): [number, number] {
	const xs = [...values].sort((a, b) => a - b);
	let best: [number, number] = [xs[0], xs[0]];
	for (let i = 1; i < xs.length; i++)
		if (xs[i] - xs[i - 1] > best[1] - best[0]) best = [xs[i - 1], xs[i]];
	return best;
}

/** The bin index of a value (the last bin closed on the right, as NumPy counts). */
export const binIndex = (bins: Bin[], v: number) => {
	// NumPy's last bin is closed: the largest value sits in it
	const i = bins.findIndex((b) => v < b.x1);
	return i === -1 ? bins.length - 1 : i;
};
