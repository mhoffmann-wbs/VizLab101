// Many columns at once: the correlation matrix of five columns of the captures, for every bird
// without the five errors (eda/univariate). Either as measured (`wing_mm`, `mass_g`) or each bird
// against its species (`relative_wing`, `relative_mass`: the value over the species' median, as
// `groupby("species").transform("median")`); `fat`, `hour` (UTC, minutes as a fraction) and `day` (day of
// the year, pandas' `dt.dayofyear`) are the same in both. r is pandas' `corr` (Pearson); each cell is
// coloured as seaborn's `heatmap(vmin=-1, vmax=1, cmap="RdBu")` colours it, its label as seaborn picks
// the label's colour. multivariate.test.ts pins all of it in .venv.
import { skerryholm } from '#lib/data/index.ts';
import { textColor } from '#lib/viz/contrast.ts';
import { RDBU, sampleColormap } from '#lib/viz/palettes.ts';
import { median } from '#lib/viz/stats.ts';
import { BIRDS as ALL } from '../bivariate/pairs.ts';

export const MODES = ['measured', 'species'] as const;
export type Mode = (typeof MODES)[number];

export const COLUMNS: Record<Mode, readonly Column[]> = {
	measured: ['wing_mm', 'mass_g', 'fat', 'hour', 'day'],
	species: ['relative_wing', 'relative_mass', 'fat', 'hour', 'day']
};
export type Column =
	'wing_mm' | 'mass_g' | 'relative_wing' | 'relative_mass' | 'fat' | 'hour' | 'day';

/** In order of first appearance in the captures, as seaborn's `hue` orders them. */
export const STRATEGIES = ['short-distance', 'resident', 'long-distance'] as const;
export type Strategy = (typeof STRATEGIES)[number];

export type Bird = Record<Column, number> & { id: number; species: string; strategy: Strategy };

const species = skerryholm.find((t) => t.name === 'species')!;
const STRATEGY = new Map(
	species.rows.map((r) => [
		r[0] as string,
		r[species.columns.findIndex((c) => c.name === 'strategy')]
	])
);
const captures = skerryholm.find((t) => t.name === 'captures')!;
const AT = captures.columns.findIndex((c) => c.name === 'caught_at');
const DAY = new Map(
	captures.rows.map((r) => {
		const at = String(r[AT]);
		const d = Date.UTC(+at.slice(0, 4), +at.slice(5, 7) - 1, +at.slice(8, 10));
		return [r[0] as number, (d - Date.UTC(+at.slice(0, 4), 0, 1)) / 86_400_000 + 1];
	})
);

/** The 4,494 birds without the five errors, in the order of captures.csv. */
export const BIRDS: Bird[] = (() => {
	const kept = ALL.filter((b) => !b.error);
	const med = (col: 'wing_mm' | 'mass_g') => {
		const by = new Map<string, number[]>();
		for (const b of kept) by.set(b.species, [...(by.get(b.species) ?? []), b[col]]);
		return new Map([...by].map(([s, xs]) => [s, median(xs)]));
	};
	const [wing, mass] = [med('wing_mm'), med('mass_g')];
	return kept.map((b) => ({
		id: b.id,
		species: b.species,
		strategy: STRATEGY.get(b.species) as Strategy,
		wing_mm: b.wing_mm,
		mass_g: b.mass_g,
		relative_wing: b.wing_mm / wing.get(b.species)!,
		relative_mass: b.mass_g / mass.get(b.species)!,
		fat: b.fat,
		hour: b.hour,
		day: DAY.get(b.id)!
	}));
})();

/** Pearson's r of two columns over every bird. */
export function corr(a: Column, b: Column): number {
	const n = BIRDS.length;
	const ma = BIRDS.reduce((s, x) => s + x[a], 0) / n;
	const mb = BIRDS.reduce((s, x) => s + x[b], 0) / n;
	let sab = 0;
	let saa = 0;
	let sbb = 0;
	for (const x of BIRDS) {
		const [da, db] = [x[a] - ma, x[b] - mb];
		sab += da * db;
		saa += da * da;
		sbb += db * db;
	}
	return sab / Math.sqrt(saa * sbb);
}

export interface Cell {
	/** Column (x, left to right) and row (y, top to bottom), as seaborn lays out `corr()`. */
	x: Column;
	y: Column;
	r: number;
	/** The cell's colour (RdBu from −1 to 1) and its label's, as seaborn chooses it. */
	fill: string;
	text: string;
}

export function cellFill(r: number): string {
	return sampleColormap(RDBU, (r + 1) / 2);
}

export function matrix(mode: Mode): Cell[] {
	const cols = COLUMNS[mode];
	return cols.flatMap((y) =>
		cols.map((x) => {
			const r = x === y ? 1 : corr(x, y);
			const fill = cellFill(r);
			return { x, y, r, fill, text: textColor('seaborn', fill) };
		})
	);
}

/**
 * Least squares of `relative_mass` on fat and the hour together (intercept, per fat class, per hour), as
 * `np.linalg.lstsq` solves it: the normal equations of a 3 × 3 system.
 */
export function fatAndHour(): [number, number, number] {
	const rows = BIRDS.map((b) => [1, b.fat, b.hour]);
	const A = [0, 1, 2].map((i) => [0, 1, 2].map((j) => rows.reduce((s, r) => s + r[i] * r[j], 0)));
	const v = [0, 1, 2].map((i) => rows.reduce((s, r, k) => s + r[i] * BIRDS[k].relative_mass, 0));
	// Gaussian elimination with partial pivoting.
	const M = A.map((row, i) => [...row, v[i]]);
	for (let c = 0; c < 3; c++) {
		const p = [c, c + 1, c + 2]
			.filter((i) => i < 3)
			.sort((a, b) => Math.abs(M[b][c]) - Math.abs(M[a][c]))[0];
		[M[c], M[p]] = [M[p], M[c]];
		for (let i = c + 1; i < 3; i++) {
			const f = M[i][c] / M[c][c];
			for (let j = c; j < 4; j++) M[i][j] -= f * M[c][j];
		}
	}
	const x = [0, 0, 0];
	for (let i = 2; i >= 0; i--)
		x[i] = (M[i][3] - [0, 1, 2].slice(i + 1).reduce((s, j) => s + M[i][j] * x[j], 0)) / M[i][i];
	return x as [number, number, number];
}
