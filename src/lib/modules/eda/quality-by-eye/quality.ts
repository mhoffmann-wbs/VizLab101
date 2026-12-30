// Data quality by eye: three kinds of error, each with a shape of its own. Heaping (ringer RS rounds
// every wing to 0 or 5) shows as a comb in 1 mm bins and as two digits in a chart of last digits; a
// decimal slip multiplies a mass by 10 (one decade up on a log axis); a swapped pair mirrors a bird
// across the line mass = wing. quality-by-eye.test.ts pins the bins against seaborn's histplot
// (default and `discrete=True`, with `hue` and `multiple="stack"`) and the numbers against pandas.
import { skerryholm } from '#lib/data/index.ts';
import { DECIMAL_SLIPS, HEAPING_RINGER, SWAPPED } from '#lib/data/skerryholm.ts';
import { histogram, histogramEdges } from '#lib/viz/bins.ts';
import { mean, median } from '#lib/viz/stats.ts';

export interface Bird {
	id: number;
	species: string;
	ringer: string;
	wing_mm: number;
	mass_g: number;
}

const table = (name: string) => skerryholm.find((t) => t.name === name)!;
const colOf = (name: string, c: string) => table(name).columns.findIndex((x) => x.name === c);

/** Species code → English name. */
export const NAMES: Record<string, string> = Object.fromEntries(
	table('species').rows.map((r) => [r[colOf('species', 'code')], r[colOf('species', 'name')]])
);

/** Every capture, in the order of captures.csv. */
export const BIRDS: Bird[] = table('captures').rows.map((r) => ({
	id: r[colOf('captures', 'capture_id')] as number,
	species: r[colOf('captures', 'species')] as string,
	ringer: r[colOf('captures', 'ringer')] as string,
	wing_mm: r[colOf('captures', 'wing_mm')] as number,
	mass_g: r[colOf('captures', 'mass_g')] as number
}));

export const RS = HEAPING_RINGER;
/** The ringers in A–Z order, as `crosstab` lists them. */
export const RINGERS = [...new Set(BIRDS.map((b) => b.ringer))].sort();

/** What the histogram shows: every species, or one of the three RS caught most of. */
export const SELECTIONS = ['all', 'ROBIN', 'GOLDC', 'REDWI'] as const;
export type Selection = (typeof SELECTIONS)[number];
/** seaborn's default bins ('auto') or one bin per mm (`discrete=True`). */
export type Binning = 'auto' | 'discrete';
/** RS's wings in the bars, stacked on top as their own colour (`hue`), or left out. */
export type RsMode = 'in' | 'marked' | 'out';

export const birdsOf = (sel: Selection) =>
	sel === 'all' ? BIRDS : BIRDS.filter((b) => b.species === sel);

export interface StackedBin {
	x0: number;
	x1: number;
	/** Birds measured by the other ringers. */
	others: number;
	/** Birds measured by RS (0 when RS is left out). */
	rs: number;
}

/**
 * Bin edges as seaborn's `histplot` draws them: NumPy's 'auto' rule on all the values plotted (with
 * `hue`, every level shares these bins), or with `discrete=True` one bin per unit from min − 0.5 to
 * max + 0.5 (`np.arange(min - .5, max + 1.5)`).
 */
export function edges(xs: number[], binning: Binning): number[] {
	if (binning === 'auto') return histogramEdges(xs, 'auto');
	// np.arange(start, stop) holds ceil(stop − start) values.
	const lo = Math.min(...xs);
	const count = Math.ceil(Math.max(...xs) + 1.5 - (lo - 0.5));
	return Array.from({ length: count }, (_, i) => lo - 0.5 + i);
}

/** The wing histogram of a selection, the others' and RS's birds counted apart (bins shared). */
export function wingBins(sel: Selection, binning: Binning, rs: RsMode): StackedBin[] {
	const birds = birdsOf(sel).filter((b) => rs !== 'out' || b.ringer !== RS);
	const e = edges(
		birds.map((b) => b.wing_mm),
		binning
	);
	const count = (f: (b: Bird) => boolean) =>
		histogram(
			birds.filter(f).map((b) => b.wing_mm),
			e
		);
	const others = count((b) => b.ringer !== RS);
	const mine = count((b) => b.ringer === RS);
	return others.map((b, i) => ({ x0: b.x0, x1: b.x1, others: b.count, rs: mine[i].count }));
}

/**
 * Share of each last digit (0–9) among one ringer's wings in a selection
 * (`pd.crosstab(ringer, wing_mm % 10, normalize="index")`). A wing that isn't a whole number has a
 * "digit" of its own (8.2 for the swapped one) and counts in the total, not in the ten.
 */
export function digits(sel: Selection, ringer: string): { n: number; share: number[] } {
	const wings = birdsOf(sel)
		.filter((b) => b.ringer === ringer)
		.map((b) => b.wing_mm);
	const counts = new Array<number>(10).fill(0);
	for (const w of wings) if (Number.isInteger(w)) counts[w % 10]++;
	return { n: wings.length, share: counts.map((c) => (wings.length ? c / wings.length : 0)) };
}

/** Wings that aren't a whole number of mm. */
export const NOT_WHOLE = BIRDS.filter((b) => !Number.isInteger(b.wing_mm));

/** Sample standard deviation (pandas' `std`, ddof = 1). */
export function std(xs: number[]): number {
	const m = mean(xs);
	return Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / (xs.length - 1));
}

export interface Summary {
	count: number;
	mean: number;
	median: number;
	std: number;
}

/** count, mean, median and std of the wings, RS against everyone else (`agg([...])` per group). */
export function summary(sel: Selection): { rs: Summary; others: Summary } {
	const of = (f: (b: Bird) => boolean): Summary => {
		const xs = birdsOf(sel)
			.filter(f)
			.map((b) => b.wing_mm);
		return { count: xs.length, mean: mean(xs), median: median(xs), std: std(xs) };
	};
	return { rs: of((b) => b.ringer === RS), others: of((b) => b.ringer !== RS) };
}

export type ErrorKind = 'slip' | 'swap';

export interface Suspect extends Bird {
	kind: ErrorKind;
	/** Mass over the species' median mass (`transform("median")`). */
	ratio: number;
	wingFixed: number;
	massFixed: number;
}

const MASS_MEDIANS = (() => {
	const by = new Map<string, number[]>();
	for (const b of BIRDS) by.set(b.species, [...(by.get(b.species) ?? []), b.mass_g]);
	return new Map([...by].map(([s, xs]) => [s, median(xs)]));
})();
export const massRatio = (b: Bird) => b.mass_g / MASS_MEDIANS.get(b.species)!;

/** No species on the island has a wing this short (the wren's shortest is 45 mm). */
export const SHORTEST_WING = 40;

/**
 * The masses more than three times their species' median, and the fix each one asks for: a wing
 * under 40 mm means wing and mass were swapped (swap them back), anything else is a decimal slip
 * (divide by 10). The Python finds the same five rows the same way.
 */
export const SUSPECTS: Suspect[] = BIRDS.filter((b) => massRatio(b) > 3).map((b) => {
	const swap = b.wing_mm < SHORTEST_WING;
	return {
		...b,
		kind: swap ? 'swap' : 'slip',
		ratio: massRatio(b),
		wingFixed: swap ? b.mass_g : b.wing_mm,
		massFixed: swap ? b.wing_mm : b.mass_g / 10
	};
});

/** The generator's errors, for the test: four slips and one swap. */
export const PLANTED = { slips: DECIMAL_SLIPS, swapped: SWAPPED };
