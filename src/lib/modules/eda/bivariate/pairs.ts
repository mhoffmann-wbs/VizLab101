// Two columns at a time: mass against wing, fat and the hour of the day, for every capture. Mass is
// either the raw `mass_g` or the mass relative to the median of the bird's species (`relative_mass`,
// as `mass_g / groupby("species")["mass_g"].transform("median")` over the birds kept). The five
// errors found in eda/univariate can be kept or left out. Means per x value are grouped as seaborn's
// `regplot(x_estimator=np.mean)` (each value of fat) and `regplot(x_bins=…)` (each hour to the
// nearest whole hour, the wing to the nearest 10 mm) group them; r and the line are pandas' `corr`
// and `np.polyfit(x, y, 1)`. bivariate.test.ts pins them in .venv.
import { skerryholm } from '#lib/data/index.ts';
import { DECIMAL_SLIPS, SWAPPED } from '#lib/data/skerryholm.ts';
import { median } from '#lib/viz/stats.ts';
import { summarise, type Summary } from '../../why-look/same-stats/summary.ts';

export const XS = ['wing_mm', 'fat', 'hour'] as const;
export type X = (typeof XS)[number];
export const YS = ['mass_g', 'relative_mass'] as const;
export type Y = (typeof YS)[number];

export const ERRORS = [...DECIMAL_SLIPS, SWAPPED].sort((a, b) => a - b);

export interface Bird {
	id: number;
	species: string;
	wing_mm: number;
	mass_g: number;
	fat: number;
	/** Hour of the day in UTC, with minutes as a fraction (8:30 is 8.5). */
	hour: number;
	error: boolean;
}

const captures = skerryholm.find((t) => t.name === 'captures')!;
const col = (n: string) => captures.columns.findIndex((c) => c.name === n);

/** Every capture, in the order of captures.csv. */
export const BIRDS: Bird[] = captures.rows.map((r) => {
	const at = String(r[col('caught_at')]);
	const id = r[col('capture_id')] as number;
	return {
		id,
		species: r[col('species')] as string,
		wing_mm: r[col('wing_mm')] as number,
		mass_g: r[col('mass_g')] as number,
		fat: r[col('fat')] as number,
		hour: Number(at.slice(11, 13)) + Number(at.slice(14, 16)) / 60,
		error: ERRORS.includes(id)
	};
});

/** The birds kept, and each one's mass relative to its species' median among them. */
export function birds(withErrors: boolean): (Bird & { relative_mass: number })[] {
	const kept = BIRDS.filter((b) => withErrors || !b.error);
	const by = new Map<string, number[]>();
	for (const b of kept) by.set(b.species, [...(by.get(b.species) ?? []), b.mass_g]);
	const med = new Map([...by].map(([s, xs]) => [s, median(xs)]));
	return kept.map((b) => ({ ...b, relative_mass: b.mass_g / med.get(b.species)! }));
}

export function points(x: X, y: Y, withErrors: boolean) {
	return birds(withErrors).map((b) => ({ x: b[x], y: b[y], id: b.id, error: b.error }));
}

/**
 * The x value each point's mean is taken at. seaborn takes the nearest bin centre (`argmin` of the
 * distances), so a value halfway between two (8:30) goes to the lower one.
 */
export function binOf(x: X, v: number): number {
	const nearest = (step: number) => Math.ceil(v / step - 0.5) * step;
	if (x === 'fat') return v;
	if (x === 'hour') return Math.min(16, Math.max(3, nearest(1)));
	return nearest(10);
}

/** Mean of y per bin, in x order; bins without birds left out. */
export function means(x: X, y: Y, withErrors: boolean): { x: number; y: number; n: number }[] {
	const groups = new Map<number, number[]>();
	for (const p of points(x, y, withErrors)) {
		const k = binOf(x, p.x);
		groups.set(k, [...(groups.get(k) ?? []), p.y]);
	}
	return [...groups]
		.sort((a, b) => a[0] - b[0])
		.map(([k, ys]) => ({ x: k, y: ys.reduce((a, b) => a + b, 0) / ys.length, n: ys.length }));
}

export function summary(x: X, y: Y, withErrors: boolean): Summary {
	return summarise(points(x, y, withErrors));
}
