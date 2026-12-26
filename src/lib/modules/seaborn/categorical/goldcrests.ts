// The masses of the 421 goldcrests per fat score (0–5: 78, 116, 124, 73, 26 and 4 birds), drawn the
// way seaborn 0.13 draws a categorical x: `boxplot` (matplotlib's box statistics), `violinplot` (one
// KDE per class, `density_norm`, `cut`), `stripplot` (random jitter of ±0.1) and `swarmplot` (seaborn's
// Beeswarm, ported below, in a default 6.4 × 4.8 in figure). categorical.test.ts pins it all in .venv.
import { skerryholm } from '#lib/data/index.ts';
import { kde, type Kde } from '#lib/viz/kde.ts';
import { boxStats, median, type BoxStats } from '#lib/viz/stats.ts';
import { mplLimits, mplNbins, mplTicks } from '#lib/viz/ticks.ts';

const captures = skerryholm.find((t) => t.name === 'captures')!;
const col = (name: string) => captures.columns.findIndex((c) => c.name === name);
const [iSpecies, iFat, iMass] = [col('species'), col('fat'), col('mass_g')];
const rows = captures.rows.filter((r) => r[iSpecies] === 'GOLDC');

/** The fat scores seaborn puts on x, sorted (numbers become categories 0, 1, 2, …). */
export const CLASSES = [...new Set(rows.map((r) => r[iFat] as number))].sort((a, b) => a - b);
/** Masses per class, in the order of captures.csv. */
export const MASS: number[][] = CLASSES.map((f) =>
	rows.filter((r) => r[iFat] === f).map((r) => r[iMass] as number)
);
export const ALL = MASS.flat();
export const N = MASS.map((m) => m.length);
export const MEDIAN = MASS.map((m) => median(m));

/** seaborn's default width of a box, violin or swarm on the categorical axis. */
export const WIDTH = 0.8;

export const KINDS = ['boxplot', 'violinplot', 'stripplot', 'swarmplot'] as const;
export type Kind = (typeof KINDS)[number];
export const NORMS = ['area', 'count', 'width'] as const;
export type DensityNorm = (typeof NORMS)[number];
export type Cut = 2 | 0;

export interface State {
	kind: Kind;
	norm: DensityNorm;
	cut: Cut;
}

// ---- boxplot -------------------------------------------------------------------------------------

export const BOXES: BoxStats[] = MASS.map((m) => boxStats(m));

// ---- violinplot ----------------------------------------------------------------------------------

const kdes = (cut: Cut): Kde[] => MASS.map((m) => kde(m, { gridsize: 100, cut }));
const KDES: Record<Cut, Kde[]> = { 2: kdes(2), 0: kdes(0) };
const peak = (k: Kde) => Math.max(...k.grid.map((p) => p.y));

export interface Violin {
	/** Value (mass) and half-width in category units at each grid point. */
	points: { y: number; half: number }[];
	/** The widest half-width. */
	half: number;
}

/**
 * Each class's KDE (100 points, `cut` bandwidths past its lightest and heaviest bird), scaled to the
 * half width 0.4 as seaborn's `density_norm` says: "area" by the highest density of all violins,
 * "count" by its own peak times its share of the largest class, "width" by its own peak.
 */
export function violins(norm: DensityNorm, cut: Cut): Violin[] {
	const ks = KDES[cut];
	const maxDensity = Math.max(...ks.map(peak));
	const maxCount = Math.max(...N);
	return ks.map((k, i) => {
		const scale =
			norm === 'area'
				? 1 / maxDensity
				: norm === 'count'
					? (1 / peak(k)) * (N[i] / maxCount)
					: 1 / peak(k);
		const points = k.grid.map((p) => ({ y: p.x, half: p.y * scale * (WIDTH / 2) }));
		return { points, half: Math.max(...points.map((p) => p.half)) };
	});
}

// ---- swarmplot -------------------------------------------------------------------------------------

/** The default figure's Axes in points (6.4 × 4.8 in at the default subplot fractions). */
export const AXES_PT = { width: 6.4 * 0.775 * 72, height: 4.8 * 0.77 * 72 };
export const X_DOMAIN: [number, number] = [-0.5, CLASSES.length - 0.5];
/** A marker of `size=5` points: radius 2.5 pt (no edge). */
export const RADIUS_PT = Math.sqrt(5 ** 2) / 2;

export interface SwarmPoint {
	x: number;
	y: number;
	/** Pushed back to the edge of its band (seaborn's "gutter"). */
	clamped: boolean;
}

/**
 * seaborn's Beeswarm in point coordinates: the points sorted by value, each one placed at the
 * candidate position nearest the centre that overlaps none of its neighbours; then every point that
 * ended up more than half the width from the centre is put back on the edge. NumPy sorts the ties of
 * equal masses in its own (unstable) order and this port in data order, so single points can sit
 * elsewhere, but how many land on the edge doesn't change (the test checks it).
 */
export function swarm(values: number[], center: number, yDomain: [number, number]): SwarmPoint[] {
	const kx = AXES_PT.width / (X_DOMAIN[1] - X_DOMAIN[0]);
	const ky = AXES_PT.height / (yDomain[1] - yDomain[0]);
	const r = RADIUS_PT;
	const pts = values.map((v, i) => ({
		i,
		x: (center - X_DOMAIN[0]) * kx,
		y: (v - yDomain[0]) * ky
	}));
	const order = [...pts].sort((a, b) => a.y - b.y);
	const mid = order[0].x;
	const placed: { i: number; x: number; y: number }[] = [order[0]];
	for (const p of order.slice(1)) {
		const neighbours: { x: number; y: number }[] = [];
		for (let j = placed.length - 1; j >= 0; j--) {
			if (p.y - placed[j].y < 2 * r) neighbours.unshift(placed[j]);
			else break;
		}
		const candidates = [p.x];
		let leftFirst = true;
		for (const q of neighbours) {
			const dy = p.y - q.y;
			const dx = Math.sqrt(Math.max((2 * r) ** 2 - dy ** 2, 0)) * 1.05;
			candidates.push(...(leftFirst ? [q.x - dx, q.x + dx] : [q.x + dx, q.x - dx]));
			leftFirst = !leftFirst;
		}
		const byCentre = candidates
			.map((x, k) => ({ x, k }))
			.sort((a, b) => Math.abs(a.x - mid) - Math.abs(b.x - mid) || a.k - b.k);
		const x = byCentre.find(({ x }) =>
			neighbours.every((q) => (q.x - x) ** 2 + (q.y - p.y) ** 2 >= (2 * r) ** 2)
		)!.x;
		placed.push({ i: p.i, x, y: p.y });
	}
	const out: SwarmPoint[] = new Array(values.length);
	for (const p of placed) {
		const x = p.x / kx + X_DOMAIN[0];
		const lo = center - WIDTH / 2;
		const hi = center + WIDTH / 2;
		out[p.i] = { x: Math.min(hi, Math.max(lo, x)), y: values[p.i], clamped: x < lo || x > hi };
	}
	return out;
}

// ---- Axes ----------------------------------------------------------------------------------------

/** matplotlib's y view: the data (or the violins' grids) plus 5 % on each side. */
export function yDomain(state: State): [number, number] {
	if (state.kind === 'violinplot') {
		const ys = violins(state.norm, state.cut).flatMap((v) => v.points.map((p) => p.y));
		return mplLimits(Math.min(...ys), Math.max(...ys));
	}
	return mplLimits(Math.min(...ALL), Math.max(...ALL));
}

export function yTicks(state: State): number[] {
	return mplTicks(...yDomain(state), { nbins: mplNbins(4.8 * 0.77, 'y') });
}

export const SWARMS: SwarmPoint[][] = (() => {
	const dom = yDomain({ kind: 'swarmplot', norm: 'area', cut: 2 });
	return MASS.map((m, i) => swarm(m, i, dom));
})();
export const CLAMPED = SWARMS.map((s) => s.filter((p) => p.clamped).length);

/** The largest number of birds of one class that weigh exactly the same (masses are to 0.1 g). */
export const PILE = MASS.map((m) => {
	const counts = new Map<number, number>();
	for (const v of m) counts.set(v, (counts.get(v) ?? 0) + 1);
	return Math.max(...counts.values());
});

// ---- The code ------------------------------------------------------------------------------------

export const PREAMBLE = String.raw`import pandas as pd
import seaborn as sns

captures = pd.read_csv("captures.csv")
goldcrests = captures[captures["species"] == "GOLDC"]
`;

export function call(state: State): string {
	const args = ['goldcrests', 'x="fat"', 'y="mass_g"'];
	if (state.kind === 'violinplot') args.push(`density_norm="${state.norm}"`, `cut=${state.cut}`);
	return `sns.${state.kind}(${args.join(', ')})`;
}

export function code(state: State): string {
	return `${PREAMBLE}\n${call(state)}\n`;
}

/** Every state the lesson can show (the violin's two controls only matter for the violin). */
export function allStates(): State[] {
	const out: State[] = [];
	for (const kind of KINDS)
		if (kind !== 'violinplot') out.push({ kind, norm: 'area', cut: 2 });
		else for (const norm of NORMS) for (const cut of [2, 0] as Cut[]) out.push({ kind, norm, cut });
	return out;
}
