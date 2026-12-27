// The 323 blackcaps, wing against mass, as `so.Plot(blackcaps, x="wing_mm", y="mass_g")` draws them
// layer by layer: `.add(mark, stat, move, **variables)`. You pick the layers (Dots with or without
// Jitter, a Line through the mean per wing, a Line through a PolyFit) and where `color="sex"` goes: in
// `Plot()` every layer inherits it, in one `.add()` only that layer has it. The rules as seaborn 0.13
// applies them (objects-interface.test.ts pins every state in .venv):
//  - A stat runs once per group: with colour in Plot(), Agg and PolyFit run once per sex, each over
//    its own birds (F 69–78 mm, M 70–80 mm). Levels of a text column in order of first appearance
//    (M, F: the first blackcap is a male), coloured from seaborn's "deep" palette, C0 then C1.
//  - A layer without colour draws in C0, the same blue as the first level of a layer with it.
//  - Agg: the mean of y per x (and group), sorted by x. PolyFit: `np.polyfit` of `order` (default 2!)
//    over the group's birds, drawn on 100 points from its shortest to its longest wing.
//  - Jitter: `uniform(-.5, .5) × scale` added to x, with scale `width × 0.8` (`width=.2` by default:
//    the 0.8 is the mark's width for x values 1 mm apart) or `x`, in mm. Its seed is None, so seaborn
//    draws other offsets every run; the lesson uses its own seeded draw (the spread is what's pinned).
//  - The axes fit what the layers draw, with matplotlib's 5 % margins; no layer at all: 0–1.
//  - The figure: 6.4 × 4.8 in, the Axes at (0.1111, 0.1396, 0.8654, 0.8291) of it after
//    tight_layout (a little elsewhere in four states, `axesBox`), in seaborn.objects' own theme (grey #EAEAF2 axes, white grid); a legend with
//    colour outside on the right (`p.plot()`, as a notebook shows it).
import { skerryholm } from '#lib/data/index.ts';
import { SEABORN_DEEP } from '#lib/viz/palettes.ts';
import { mplLimits, mplNbins, mplTicks } from '#lib/viz/ticks.ts';
import { fit } from '../regression/fits.ts';

const captures = skerryholm.find((t) => t.name === 'captures')!;
const colIx = (name: string) => captures.columns.findIndex((c) => c.name === name);
const [iSpecies, iWing, iMass, iSex] = ['species', 'wing_mm', 'mass_g', 'sex'].map(colIx);

export interface Bird {
	wing_mm: number;
	mass_g: number;
	sex: string;
}

/** The blackcaps in the order of captures.csv. */
export const BIRDS: Bird[] = captures.rows
	.filter((r) => r[iSpecies] === 'BLACA')
	.map((r) => ({
		wing_mm: r[iWing] as number,
		mass_g: r[iMass] as number,
		sex: r[iSex] as string
	}));

export type Points = 'none' | 'dots' | 'jitter' | 'jitter5';
export type Means = 'off' | 'on';
export type Fit = 'none' | '2' | '1';
export type Color = 'none' | 'plot' | 'dots';
export const POINTS: Points[] = ['none', 'dots', 'jitter', 'jitter5'];
export const MEANS: Means[] = ['off', 'on'];
export const FITS: Fit[] = ['none', '2', '1'];
export const COLORS: Color[] = ['none', 'plot', 'dots'];

export interface State {
	points: Points;
	means: Means;
	fit: Fit;
	color: Color;
}
export const DEFAULT: State = { points: 'dots', means: 'off', fit: 'none', color: 'none' };

/** Birds that sit exactly on another one (same wing and mass), and the most on one spot. */
export const SPOTS = (() => {
	const n = new Map<string, number>();
	for (const b of BIRDS)
		n.set(`${b.wing_mm}|${b.mass_g}`, (n.get(`${b.wing_mm}|${b.mass_g}`) ?? 0) + 1);
	return { hidden: BIRDS.length - n.size, most: Math.max(...n.values()) };
})();

/** Colour in a Dots layer needs a Dots layer: those states don't exist. */
export function valid(st: State): boolean {
	return !(st.color === 'dots' && st.points === 'none');
}

/** The sexes as seaborn orders them (first appearance) and their colours (deep: C0, C1). */
export const LEVELS = [...new Set(BIRDS.map((b) => b.sex))];
export const COLOR: Record<string, string> = Object.fromEntries(
	LEVELS.map((l, i) => [l, SEABORN_DEEP[i]])
);
/** What a layer without colour draws in: C0. */
export const C0 = SEABORN_DEEP[0];

/** The spread of a Jitter in mm: ±half of it. */
export const JITTER_SCALE: Record<'jitter' | 'jitter5', number> = {
	jitter: 0.2 * 0.8,
	jitter5: 0.5
};

/** A seeded uniform draw (mulberry32), so the lesson's jittered dots stay put between renders. */
function rng(seed: number) {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}
const NOISE = (() => {
	const r = rng(7);
	return BIRDS.map(() => r() - 0.5);
})();

export interface Dot {
	x: number;
	y: number;
	color: string;
}
export interface Path {
	/** The sex, or null for all birds. */
	group: string | null;
	color: string;
	points: [number, number][];
}

export type LayerKind = 'dots' | 'means' | 'fit';
export interface Layer {
	kind: LayerKind;
	/** As written in `.add(...)`. */
	mark: string;
	stat: string | null;
	move: string | null;
	/** Variables the layer has: inherited from Plot() or its own. */
	color: 'inherited' | 'own' | null;
	/** Rows the layer hands to its mark. */
	rows: number;
	dots?: Dot[];
	paths?: Path[];
}

export function hasColor(st: State, kind: LayerKind): boolean {
	return st.color === 'plot' || (st.color === 'dots' && kind === 'dots');
}

function groups(st: State, kind: LayerKind): (string | null)[] {
	return hasColor(st, kind) ? LEVELS : [null];
}

/** The mean mass per whole-mm wing of the birds, sorted by wing. */
export function means(birds: Bird[]): [number, number][] {
	const by = new Map<number, number[]>();
	for (const b of birds) by.set(b.wing_mm, [...(by.get(b.wing_mm) ?? []), b.mass_g]);
	return [...by.entries()]
		.sort((a, b) => a[0] - b[0])
		.map(([w, ms]) => [w, ms.reduce((s, m) => s + m, 0) / ms.length]);
}

/** PolyFit's line: 100 points from the shortest to the longest wing. */
export function polyfit(birds: Bird[], order: 1 | 2): [number, number][] {
	const f = fit(birds, order);
	const ws = birds.map((b) => b.wing_mm);
	const [lo, hi] = [Math.min(...ws), Math.max(...ws)];
	return Array.from({ length: 100 }, (_, i) => {
		const x = lo + ((hi - lo) * i) / 99;
		return [x, f.at(x)];
	});
}

export function layers(st: State): Layer[] {
	const out: Layer[] = [];
	const colorOf = (kind: LayerKind) =>
		hasColor(st, kind) ? (st.color === 'plot' ? ('inherited' as const) : ('own' as const)) : null;
	const birdsOf = (g: string | null) => (g === null ? BIRDS : BIRDS.filter((b) => b.sex === g));
	const paint = (kind: LayerKind, g: string | null) =>
		hasColor(st, kind) && g !== null ? COLOR[g] : C0;
	if (st.points !== 'none') {
		const scale = st.points === 'dots' ? 0 : JITTER_SCALE[st.points];
		out.push({
			kind: 'dots',
			mark: 'so.Dots()',
			stat: null,
			move:
				st.points === 'jitter' ? 'so.Jitter()' : st.points === 'jitter5' ? 'so.Jitter(x=.5)' : null,
			color: colorOf('dots'),
			rows: BIRDS.length,
			dots: BIRDS.map((b, i) => ({
				x: b.wing_mm + NOISE[i] * scale,
				y: b.mass_g,
				color: hasColor(st, 'dots') ? COLOR[b.sex] : C0
			}))
		});
	}
	if (st.means === 'on') {
		const paths = groups(st, 'means').map((g) => ({
			group: g,
			color: paint('means', g),
			points: means(birdsOf(g))
		}));
		out.push({
			kind: 'means',
			mark: 'so.Line()',
			stat: 'so.Agg()',
			move: null,
			color: colorOf('means'),
			rows: paths.reduce((s, p) => s + p.points.length, 0),
			paths
		});
	}
	if (st.fit !== 'none') {
		const order = Number(st.fit) as 1 | 2;
		const paths = groups(st, 'fit').map((g) => ({
			group: g,
			color: paint('fit', g),
			points: polyfit(birdsOf(g), order)
		}));
		out.push({
			kind: 'fit',
			mark: 'so.Line()',
			stat: order === 2 ? 'so.PolyFit()' : 'so.PolyFit(order=1)',
			move: null,
			color: colorOf('fit'),
			rows: paths.reduce((s, p) => s + p.points.length, 0),
			paths
		});
	}
	return out;
}

export interface Axes {
	x: [number, number];
	y: [number, number];
	xticks: number[];
	yticks: number[];
}

type Box = readonly [number, number, number, number];
/** The Axes in figure fractions after tight_layout (left, bottom, width, height). */
export const AXES_BOX: Box = [0.1111, 0.1396, 0.8654, 0.8291];
/**
 * tight_layout makes room for wider tick labels ("0.0", "17.5") in four states; their boxes as
 * seaborn leaves them (pinned), rather than a model of tight_layout.
 */
const BOX_MOVED: Record<string, Box> = {
	'none|off|none|none': [0.1188, 0.1396, 0.839, 0.8166],
	'none|off|none|plot': [0.1188, 0.1396, 0.839, 0.8166],
	'none|off|2|plot': [0.1338, 0.1396, 0.8428, 0.8291],
	'none|off|1|plot': [0.1111, 0.1396, 0.8654, 0.8173]
};
export function axesBox(st: State): Box {
	return BOX_MOVED[[st.points, st.means, st.fit, st.color].join('|')] ?? AXES_BOX;
}
export const FIG = { width: 6.4, height: 4.8 };
/** seaborn.objects' theme: tick labels at 11 pt, so AutoLocator gets 9 bins on both axes. */
const NBINS = {
	x: mplNbins(FIG.width * AXES_BOX[2], 'x', 11),
	y: mplNbins(FIG.height * AXES_BOX[3], 'y', 11)
};

export function axes(ls: Layer[]): Axes {
	const xs: number[] = [];
	const ys: number[] = [];
	for (const l of ls) {
		for (const d of l.dots ?? []) {
			xs.push(d.x);
			ys.push(d.y);
		}
		for (const p of l.paths ?? [])
			for (const [x, y] of p.points) {
				xs.push(x);
				ys.push(y);
			}
	}
	const x: [number, number] = xs.length ? mplLimits(Math.min(...xs), Math.max(...xs)) : [0, 1];
	const y: [number, number] = ys.length ? mplLimits(Math.min(...ys), Math.max(...ys)) : [0, 1];
	return {
		x,
		y,
		xticks: mplTicks(...x, { nbins: NBINS.x }),
		yticks: mplTicks(...y, { nbins: NBINS.y })
	};
}

/** Does the figure get a legend? Some layer has colour. */
export function legend(st: State): boolean {
	return layers(st).some((l) => l.color !== null);
}

/** seaborn.objects' theme (content: what the library draws). */
export const THEME = {
	face: '#ffffff',
	axes: '#eaeaf2',
	grid: '#ffffff',
	ink: '#262626',
	/** Dots: pointsize 4 (diameter, pt), fill alpha 0.2, edge 0.75 pt. */
	dot: { r: 2, fillAlpha: 0.2, stroke: 0.75 },
	line: 1.5
} as const;

// ---- The code ------------------------------------------------------------------------------------

export function plotCall(st: State): string {
	const color = st.color === 'plot' ? ', color="sex"' : '';
	const lines = [`so.Plot(blackcaps, x="wing_mm", y="mass_g"${color})`];
	for (const l of layers(st)) {
		const args = [l.mark, l.stat, l.move].filter(Boolean);
		if (l.color === 'own') args.push('color="sex"');
		lines.push(`.add(${args.join(', ')})`);
	}
	return lines.length === 1 ? lines[0] : `(\n    ${lines.join('\n    ')}\n)`;
}

export function code(st: State): string {
	return String.raw`import pandas as pd
import seaborn.objects as so

captures = pd.read_csv("captures.csv")
blackcaps = captures[captures["species"] == "BLACA"]

${plotCall(st)}
`;
}

export function allStates(): State[] {
	const out: State[] = [];
	for (const points of POINTS)
		for (const means of MEANS)
			for (const fit of FITS)
				for (const color of COLORS) {
					const s = { points, means, fit, color };
					if (valid(s)) out.push(s);
				}
	return out;
}
