// The wings of 264 chiffchaffs and 34 yellow-browed warblers (ringer RS left out: they round every
// wing to 0 or 5 mm), drawn the way seaborn 0.13 draws them with `hue="species"`: `histplot` (bins,
// `stat`, `common_norm`), `kdeplot` (`common_norm`) and `ecdfplot` (`stat`). Every height here is the
// height seaborn gives the bar or the line; distributions.test.ts pins them all in .venv.
import { skerryholm } from '#lib/data/index.ts';
import { histogram, histogramEdges } from '#lib/viz/bins.ts';
import { kde } from '#lib/viz/kde.ts';
import { mplLimits, mplNbins, mplTicks } from '#lib/viz/ticks.ts';

/** In the order seaborn hands out the colours: as they first appear in captures.csv. */
export const SPECIES = ['CHIFF', 'YEBWA'] as const;
export type Species = (typeof SPECIES)[number];
export const LEFT_OUT = 'RS';

const captures = skerryholm.find((t) => t.name === 'captures')!;
const col = (name: string) => captures.columns.findIndex((c) => c.name === name);
const [iSpecies, iWing, iRinger] = [col('species'), col('wing_mm'), col('ringer')];

const rows = captures.rows.filter(
	(r) =>
		SPECIES.includes(r[iSpecies] as Species) &&
		r[iRinger] !== LEFT_OUT &&
		typeof r[iWing] === 'number'
);
export const WINGS: Record<Species, number[]> = {
	CHIFF: rows.filter((r) => r[iSpecies] === 'CHIFF').map((r) => r[iWing] as number),
	YEBWA: rows.filter((r) => r[iSpecies] === 'YEBWA').map((r) => r[iWing] as number)
};
export const ALL = rows.map((r) => r[iWing] as number);
export const N: Record<Species, number> = { CHIFF: WINGS.CHIFF.length, YEBWA: WINGS.YEBWA.length };
export const TOTAL = ALL.length;
/** The wing length the readout compares at. */
export const AT = 55;

export const FUNCS = ['histplot', 'kdeplot', 'ecdfplot'] as const;
export type Func = (typeof FUNCS)[number];
export type Bins = 'auto' | 'discrete';
export type Stat = 'count' | 'density' | 'percent' | 'proportion';
export type Norm = 'common' | 'each';
export const STATS: Record<Func, Stat[]> = {
	histplot: ['count', 'density', 'percent'],
	kdeplot: ['density'],
	ecdfplot: ['proportion', 'count']
};

export interface State {
	func: Func;
	bins: Bins;
	stat: Stat;
	norm: Norm;
}

/** The state as the code runs it: a stat the function doesn't have becomes its default. */
export function settle(s: State): State {
	const stat = STATS[s.func].includes(s.stat) ? s.stat : STATS[s.func][0];
	return { ...s, stat };
}

/** Whether `common_norm` changes anything: never on counts, and `ecdfplot` doesn't take it. */
export const normApplies = (s: State) =>
	s.func === 'kdeplot' || (s.func === 'histplot' && settle(s).stat !== 'count');
/** Whether the bins control applies. */
export const binsApply = (s: State) => s.func === 'histplot';

// ---- histplot ------------------------------------------------------------------------------------

/**
 * The edges seaborn passes to NumPy for both species at once (`common_bins=True`): `bins="auto"` on
 * the wings as floats (seaborn never treats them as integers) gives 14 bins of 0.857 mm from 51 to 63;
 * `discrete=True` one bin per millimetre, centred on it.
 */
export const EDGES: Record<Bins, number[]> = {
	auto: histogramEdges(ALL, 'auto'),
	discrete: Array.from(
		{ length: Math.max(...ALL) - Math.min(...ALL) + 2 },
		(_, i) => Math.min(...ALL) - 0.5 + i
	)
};

/** The whole millimetres inside each bin (a bin includes its left edge; the last one its right too). */
export function wholeMm(bins: Bins): number[][] {
	const e = EDGES[bins];
	return e.slice(0, -1).map((lo, i) => {
		const hi = e[i + 1];
		const last = i === e.length - 2;
		const out: number[] = [];
		for (let mm = Math.ceil(lo); mm <= hi; mm++) if (mm >= lo && (mm < hi || last)) out.push(mm);
		return out;
	});
}

export interface Bar {
	species: Species;
	x0: number;
	x1: number;
	/** The bar's height in the chosen stat. */
	y: number;
	count: number;
}

/** The divisor a count gets for the stat: all birds with `common_norm=True`, the species' own without. */
function scale(s: State, sp: Species): number {
	const n = s.norm === 'common' ? TOTAL : N[sp];
	if (s.stat === 'percent') return 100 / n;
	if (s.stat === 'proportion') return 1 / n;
	return 1 / n; // density: divided by the bin width on top
}

export function bars(state: State): Bar[] {
	const s = settle(state);
	return SPECIES.flatMap((sp) =>
		histogram(WINGS[sp], EDGES[s.bins]).map((b) => ({
			species: sp,
			x0: b.x0,
			x1: b.x1,
			count: b.count,
			y:
				s.stat === 'count'
					? b.count
					: s.stat === 'density'
						? (b.count * scale(s, sp)) / (b.x1 - b.x0)
						: b.count * scale(s, sp)
		}))
	);
}

// ---- kdeplot and ecdfplot ------------------------------------------------------------------------

export interface Curve {
	species: Species;
	points: { x: number; y: number }[];
	/** Height at any x (the readout). */
	at: (x: number) => number;
}

const KDE = { CHIFF: kde(WINGS.CHIFF), YEBWA: kde(WINGS.YEBWA) };
export const BANDWIDTH: Record<Species, number> = {
	CHIFF: KDE.CHIFF.bandwidth,
	YEBWA: KDE.YEBWA.bandwidth
};

/** Each species' own KDE on its own grid (`common_grid=False`), times its share with `common_norm=True`. */
export function densities(state: State): Curve[] {
	const s = settle(state);
	return SPECIES.map((sp) => {
		const k = s.norm === 'common' ? N[sp] / TOTAL : 1;
		return {
			species: sp,
			points: KDE[sp].grid.map((p) => ({ x: p.x, y: p.y * k })),
			at: (x: number) => KDE[sp].density(x) * k
		};
	});
}

/** The ECDF per species, always of its own birds (`ecdfplot` has no `common_norm`). */
export function ecdfs(state: State): Curve[] {
	const s = settle(state);
	return SPECIES.map((sp) => {
		const sorted = [...WINGS[sp]].sort((a, b) => a - b);
		const k = s.stat === 'count' ? 1 : 1 / sorted.length;
		const at = (x: number) => sorted.filter((v) => v <= x).length * k;
		// steps-post: flat until the next value, then up.
		const points: { x: number; y: number }[] = [];
		sorted.forEach((v, i) => {
			points.push({ x: v, y: i * k });
			points.push({ x: v, y: (i + 1) * k });
		});
		return { species: sp, points, at };
	});
}

// ---- What the chart says ---------------------------------------------------------------------------

/** Bars' area (density), sum (count, percent), curve area (KDE) or last step (ECDF), per species. */
export function total(state: State, sp: Species): number {
	const s = settle(state);
	if (s.func === 'histplot') {
		const own = bars(s).filter((b) => b.species === sp);
		return own.reduce((a, b) => a + b.y * (s.stat === 'density' ? b.x1 - b.x0 : 1), 0);
	}
	if (s.func === 'kdeplot') return s.norm === 'common' ? N[sp] / TOTAL : 1;
	return s.stat === 'count' ? N[sp] : 1;
}

/** Height at AT mm per species: the bar that holds 55, the curve at 55, the ECDF at 55. */
export function heightAt(state: State, sp: Species, x = AT): number {
	const s = settle(state);
	if (s.func === 'histplot') {
		const b = bars(s).find((b) => b.species === sp && b.x0 <= x && x < b.x1)!;
		return b.y;
	}
	const curves = s.func === 'kdeplot' ? densities(s) : ecdfs(s);
	return curves.find((c) => c.species === sp)!.at(x);
}

/** The highest bar or point of all, which sets the y axis. */
export function top(state: State): number {
	const s = settle(state);
	if (s.func === 'histplot') return Math.max(...bars(s).map((b) => b.y));
	const curves = s.func === 'kdeplot' ? densities(s) : ecdfs(s);
	return Math.max(...curves.flatMap((c) => c.points.map((p) => p.y)));
}

/** matplotlib's y axis: 0 sticks (and the ECDF's top), 5 % margin above, AutoLocator ticks. */
export function yAxis(state: State): { domain: [number, number]; ticks: number[] } {
	const s = settle(state);
	const t = top(s);
	// A KDE never reaches 0: its lowest point sets the range the 5 % margin is taken of.
	const low =
		s.func === 'kdeplot' ? Math.min(...densities(s).flatMap((c) => c.points.map((p) => p.y))) : 0;
	const domain = mplLimits(low, t, { sticky: s.func === 'ecdfplot' ? [0, t] : [0] });
	return { domain, ticks: mplTicks(...domain, { nbins: mplNbins(4.8 * 0.77, 'y') }) };
}

/** The x axis the lesson keeps for every state: the KDE's (3 bandwidths past the data, 5 % margin). */
export const X_DOMAIN: [number, number] = (() => {
	const xs = SPECIES.flatMap((sp) => [KDE[sp].grid[0].x, KDE[sp].grid.at(-1)!.x]);
	return mplLimits(Math.min(...xs), Math.max(...xs));
})();

// ---- The code --------------------------------------------------------------------------------------

export const PREAMBLE = String.raw`import pandas as pd
import seaborn as sns

captures = pd.read_csv("captures.csv")
# ringer RS rounds every wing to 0 or 5 mm: leave their birds out
warblers = captures[captures["species"].isin(["CHIFF", "YEBWA"]) & (captures["ringer"] != "RS")]
`;

/** The one call for the state, with the settings the lesson sets written out (defaults included). */
export function call(state: State): string {
	const s = settle(state);
	const args = ['warblers', 'x="wing_mm"', 'hue="species"'];
	if (s.func === 'histplot') {
		if (s.bins === 'discrete') args.push('discrete=True');
		args.push(`stat="${s.stat}"`);
		if (s.stat !== 'count') args.push(`common_norm=${s.norm === 'common' ? 'True' : 'False'}`);
	} else if (s.func === 'kdeplot') {
		args.push(`common_norm=${s.norm === 'common' ? 'True' : 'False'}`);
	} else {
		args.push(`stat="${s.stat}"`);
	}
	return `sns.${s.func}(${args.join(', ')})`;
}

export function code(state: State): string {
	return `${PREAMBLE}\n${call(state)}\n`;
}

/** Every state the lesson can show, settled and without duplicates. */
export function allStates(): State[] {
	const seen = new Map<string, State>();
	for (const func of FUNCS)
		for (const bins of ['auto', 'discrete'] as Bins[])
			for (const stat of STATS[func])
				for (const norm of ['common', 'each'] as Norm[]) {
					const s: State = {
						func,
						bins: binsApply({ func, bins, stat, norm }) ? bins : 'auto',
						stat,
						norm: normApplies({ func, bins, stat, norm }) ? norm : 'common'
					};
					seen.set(call(s), s);
				}
	return [...seen.values()];
}
