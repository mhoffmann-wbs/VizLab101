// Wing against mass of three species with 323, 81 and 27 birds, as `sns.regplot` fits them: a
// polynomial of `order` 1 or 2 by least squares, drawn on 100 points from the shortest to the longest
// wing (`truncate=True`), and a 95 % band around it. seaborn gets the band by bootstrapping (1,000
// refits on birds drawn with replacement, the middle 95 % of the fitted values at each point), so it
// changes with every run unless `seed=` is set. The lesson draws the textbook band instead (the
// t-interval of the fitted mean), which the bootstrap bands scatter around; regression.test.ts pins
// the fit exactly and the bands within the spread of five seeds in .venv.
import { skerryholm } from '#lib/data/index.ts';
import { mplLimits, mplNbins, mplTicks } from '#lib/viz/ticks.ts';

const captures = skerryholm.find((t) => t.name === 'captures')!;
const col = (name: string) => captures.columns.findIndex((c) => c.name === name);
const [iSpecies, iWing, iMass] = [col('species'), col('wing_mm'), col('mass_g')];

export const SPECIES = ['BLACA', 'REDST', 'WHEAT'] as const;
export type Species = (typeof SPECIES)[number];
export const NAMES: Record<Species, { en: string; de: string }> = {
	BLACA: { en: 'blackcaps', de: 'Mönchsgrasmücken' },
	REDST: { en: 'redstarts', de: 'Gartenrotschwänze' },
	WHEAT: { en: 'wheatears', de: 'Steinschmätzer' }
};

export interface Bird {
	wing_mm: number;
	mass_g: number;
}

/** The birds of each species in the order of captures.csv. */
export const BIRDS: Record<Species, Bird[]> = Object.fromEntries(
	SPECIES.map((sp) => [
		sp,
		captures.rows
			.filter((r) => r[iSpecies] === sp)
			.map((r) => ({ wing_mm: r[iWing] as number, mass_g: r[iMass] as number }))
	])
) as Record<Species, Bird[]>;

export type Order = 1 | 2;
export type Ci = 95 | 'None';

export interface State {
	species: Species;
	order: Order;
	ci: Ci;
}

// ---- Least squares -----------------------------------------------------------------------------

/** Solves the symmetric system A x = b (Gauss–Jordan with partial pivoting). */
function solve(a: number[][], b: number[]): number[] {
	const n = b.length;
	const m = a.map((row, i) => [...row, b[i]]);
	for (let c = 0; c < n; c++) {
		let p = c;
		for (let r = c + 1; r < n; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r;
		[m[c], m[p]] = [m[p], m[c]];
		for (let r = 0; r < n; r++) {
			if (r === c) continue;
			const f = m[r][c] / m[c][c];
			for (let k = c; k <= n; k++) m[r][k] -= f * m[c][k];
		}
	}
	return m.map((row, i) => row[n] / row[i]);
}

function inverse(a: number[][]): number[][] {
	const n = a.length;
	const cols = a.map((_, j) =>
		solve(
			a,
			a.map((__, i) => (i === j ? 1 : 0))
		)
	);
	return Array.from({ length: n }, (_, i) => cols.map((c) => c[i]));
}

/** Powers of x, lowest first: [1, x, x², …]. Centred on `x0` to keep the normal equations stable. */
const powers = (x: number, order: number, x0: number) =>
	Array.from({ length: order + 1 }, (_, k) => (x - x0) ** k);

export interface Fit {
	n: number;
	order: Order;
	/** Coefficients of the centred polynomial (lowest power first). */
	beta: number[];
	x0: number;
	/** Residual variance, n − order − 1 degrees of freedom. */
	s2: number;
	xtxInv: number[][];
	/** Fitted mass at wing x. */
	at: (x: number) => number;
	/** Standard error of the fitted mean at x. */
	se: (x: number) => number;
}

export function fit(birds: Bird[], order: Order): Fit {
	const n = birds.length;
	const x0 = birds.reduce((s, b) => s + b.wing_mm, 0) / n;
	const rows = birds.map((b) => powers(b.wing_mm, order, x0));
	const k = order + 1;
	const xtx = Array.from({ length: k }, (_, i) =>
		Array.from({ length: k }, (_, j) => rows.reduce((s, r) => s + r[i] * r[j], 0))
	);
	const xty = Array.from({ length: k }, (_, i) =>
		rows.reduce((s, r, t) => s + r[i] * birds[t].mass_g, 0)
	);
	const beta = solve(xtx, xty);
	const at = (x: number) => powers(x, order, x0).reduce((s, p, i) => s + p * beta[i], 0);
	const s2 = birds.reduce((s, b) => s + (b.mass_g - at(b.wing_mm)) ** 2, 0) / (n - k);
	const xtxInv = inverse(xtx);
	const se = (x: number) => {
		const p = powers(x, order, x0);
		let q = 0;
		for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) q += p[i] * xtxInv[i][j] * p[j];
		return Math.sqrt(s2 * q);
	};
	return { n, order, beta, x0, s2, xtxInv, at, se };
}

// ---- Student's t ---------------------------------------------------------------------------------

function logGamma(z: number): number {
	// Lanczos (g = 7, n = 9).
	const c = [
		0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
		-176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6,
		1.5056327351493116e-7
	];
	if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
	z -= 1;
	let a = c[0];
	const t = z + 7.5;
	for (let i = 1; i < 9; i++) a += c[i] / (z + i);
	return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(a);
}

/** Regularised incomplete beta I_x(a, b) (continued fraction, Lentz). */
function betaInc(x: number, a: number, b: number): number {
	if (x <= 0) return 0;
	if (x >= 1) return 1;
	if (x > (a + 1) / (a + b + 2)) return 1 - betaInc(1 - x, b, a);
	const front = Math.exp(
		logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x)
	);
	const tiny = 1e-300;
	let f = 1;
	let c = 1;
	let d = 0;
	for (let i = 0; i <= 400; i++) {
		const m = Math.floor(i / 2);
		let num: number;
		if (i === 0) num = 1;
		else if (i % 2 === 0) num = (m * (b - m) * x) / ((a + 2 * m - 1) * (a + 2 * m));
		else num = -((a + m) * (a + b + m) * x) / ((a + 2 * m) * (a + 2 * m + 1));
		d = 1 + num * d;
		d = Math.abs(d) < tiny ? tiny : d;
		d = 1 / d;
		c = 1 + num / c;
		c = Math.abs(c) < tiny ? tiny : c;
		const cd = c * d;
		f *= cd;
		if (Math.abs(1 - cd) < 1e-15) break;
	}
	return (front * (f - 1)) / a;
}

/** P(T ≤ t) for Student's t with `df` degrees of freedom. */
export function tCdf(t: number, df: number): number {
	const tail = 0.5 * betaInc(df / (df + t * t), df / 2, 0.5);
	return t >= 0 ? 1 - tail : tail;
}

/** The t with P(T ≤ t) = p (bisection; plenty for a band). */
export function tQuantile(p: number, df: number): number {
	let [lo, hi] = [-1000, 1000];
	for (let i = 0; i < 200; i++) {
		const mid = (lo + hi) / 2;
		if (tCdf(mid, df) < p) lo = mid;
		else hi = mid;
	}
	return (lo + hi) / 2;
}

// ---- What the lesson draws -----------------------------------------------------------------------

/** seaborn's grid: 100 points from the shortest to the longest wing (`truncate=True`). */
export function grid(birds: Bird[]): number[] {
	const xs = birds.map((b) => b.wing_mm);
	const [lo, hi] = [Math.min(...xs), Math.max(...xs)];
	return Array.from({ length: 100 }, (_, i) => lo + ((hi - lo) * i) / 99);
}

export interface Band {
	x: number;
	y: number;
	/** Half-width of the 95 % band of the fitted mean (what `ci=95` estimates). */
	ci: number;
	/** Half-width of the 95 % prediction band: where a new bird would fall. */
	pi: number;
}

export function bands(sp: Species, order: Order): Band[] {
	const f = FITS[sp][order];
	const t = tQuantile(0.975, f.n - order - 1);
	return grid(BIRDS[sp]).map((x) => ({
		x,
		y: f.at(x),
		ci: t * f.se(x),
		pi: t * Math.sqrt(f.s2 + f.se(x) ** 2)
	}));
}

export const FITS: Record<Species, Record<Order, Fit>> = Object.fromEntries(
	SPECIES.map((sp) => [sp, { 1: fit(BIRDS[sp], 1), 2: fit(BIRDS[sp], 2) }])
) as Record<Species, Record<Order, Fit>>;

/** How many birds lie inside the band (`ci`) and inside the prediction band (`pi`). */
export function inside(sp: Species, order: Order): { ci: number; pi: number } {
	const f = FITS[sp][order];
	const t = tQuantile(0.975, f.n - order - 1);
	let ci = 0;
	let pi = 0;
	for (const b of BIRDS[sp]) {
		const r = Math.abs(b.mass_g - f.at(b.wing_mm));
		if (r <= t * f.se(b.wing_mm)) ci++;
		if (r <= t * Math.sqrt(f.s2 + f.se(b.wing_mm) ** 2)) pi++;
	}
	return { ci, pi };
}

/** The band's half-width at the mean wing length, where it is narrowest for a straight line. */
export function ciAtMean(sp: Species, order: Order): number {
	const f = FITS[sp][order];
	return tQuantile(0.975, f.n - order - 1) * f.se(f.x0);
}

/**
 * How many birds share the shortest wing, and how often a bootstrap resample (n draws with
 * replacement) leaves all of them out: then the refit has to reach that wing from the next one.
 */
export function shortest(sp: Species): { wing: number; birds: number; missed: number } {
	const birds = BIRDS[sp];
	const wing = Math.min(...birds.map((b) => b.wing_mm));
	const k = birds.filter((b) => b.wing_mm === wing).length;
	return { wing, birds: k, missed: (1 - k / birds.length) ** birds.length };
}

/** mulberry32, for the lesson's own resampling. */
function prng(seed: number): () => number {
	let a = seed;
	return () => {
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/**
 * What seaborn does 1,000 times for the band: draw as many birds as there are, with replacement, and
 * fit again. The lesson draws `k` of these refits on seaborn's grid.
 */
export function refits(sp: Species, order: Order, k = 20, seed = 1): number[][] {
	const birds = BIRDS[sp];
	const rand = prng(seed + SPECIES.indexOf(sp) * 1000 + order * 100);
	const xs = grid(birds);
	return Array.from({ length: k }, () => {
		const sample = birds.map(() => birds[Math.floor(rand() * birds.length)]);
		const f = fit(sample, order);
		return xs.map((x) => f.at(x));
	});
}

// ---- Axes ----------------------------------------------------------------------------------------

/** matplotlib's view of the points, the line and (with ci=95) the band, 5 % padding. */
export function domains(st: State): { x: [number, number]; y: [number, number] } {
	const birds = BIRDS[st.species];
	const bs = bands(st.species, st.order);
	const ys = [
		...birds.map((b) => b.mass_g),
		...bs.flatMap((b) => (st.ci === 95 ? [b.y - b.ci, b.y + b.ci] : [b.y]))
	];
	const xs = birds.map((b) => b.wing_mm);
	return {
		x: mplLimits(Math.min(...xs), Math.max(...xs)),
		y: mplLimits(Math.min(...ys), Math.max(...ys))
	};
}

export function ticks(st: State): { x: number[]; y: number[] } {
	const d = domains(st);
	const within = (ts: number[], [lo, hi]: [number, number]) =>
		ts.filter((t) => t >= lo - 1e-9 && t <= hi + 1e-9);
	return {
		x: within(mplTicks(...d.x, { nbins: mplNbins(6.4 * 0.775, 'x') }), d.x),
		y: within(mplTicks(...d.y, { nbins: mplNbins(4.8 * 0.77, 'y') }), d.y)
	};
}

// ---- The code ------------------------------------------------------------------------------------

export function call(st: State): string {
	const args = ['birds', 'x="wing_mm"', 'y="mass_g"'];
	if (st.order === 2) args.push('order=2');
	if (st.ci === 'None') args.push('ci=None');
	return `sns.regplot(${args.join(', ')})`;
}

export function code(st: State): string {
	return String.raw`import pandas as pd
import seaborn as sns

captures = pd.read_csv("captures.csv")
birds = captures[captures["species"] == "${st.species}"]

${call(st)}
`;
}

export function allStates(): State[] {
	const out: State[] = [];
	for (const species of SPECIES)
		for (const order of [1, 2] as Order[])
			for (const ci of [95, 'None'] as Ci[]) out.push({ species, order, ci });
	return out;
}
