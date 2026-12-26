// The lesson's figure: the captures per month of the three strategies (as in figure-and-axes),
// 6.4 × 3.6 in, with the legend outside the Axes on the right (`bbox_to_anchor=(1.02, 1)`), saved with
// `fig.savefig` in one of three layouts, at one of four dpi, as PNG, SVG or PDF.
//
// - default: the file is the figure, 6.4 × 3.6 in; the legend runs past its right edge and is cut.
// - tight (`bbox_inches="tight"`): the file is the box round everything drawn plus `pad_inches`
//   (0.1 in) on each side: the legend is whole, but the file is 7.47 × 3.43 in, not what figsize said.
// - constrained (`layout="constrained"`): the Axes shrinks until the legend fits; the file stays
//   6.4 × 3.6 in.
//
// A PNG has pixels: inches × dpi. An SVG or PDF is drawn in points (72 to the inch) whatever the dpi.
// Every number below was measured in matplotlib; saving.test.ts pins them against .venv.
import { SERIES, XLIM, YLIM } from '../figure-and-axes/anatomy.ts';

export { SERIES, XLIM, YLIM };

export const FIGSIZE = { w: 6.4, h: 3.6 } as const;
export const LAYOUTS = ['default', 'tight', 'constrained'] as const;
export type Layout = (typeof LAYOUTS)[number];
export const DPIS = [72, 100, 150, 300] as const;
export type Dpi = (typeof DPIS)[number];
export const FORMATS = ['png', 'svg', 'pdf'] as const;
export type Format = (typeof FORMATS)[number];
/** `pad_inches`: what `bbox_inches="tight"` adds round the box of everything drawn. */
export const PAD = 0.1;

/** A box in inches from the figure's bottom left corner: [x0, y0, x1, y1]. */
export type Box = [number, number, number, number];

export interface Geometry {
	axes: Box;
	legend: Box;
	legendTitle: Box;
	/** The three entries' labels and line samples, top to bottom (as `SERIES`). */
	texts: Box[];
	handles: Box[];
	title: Box;
	ylabel: Box;
	/** `fig.get_tightbbox()`: the box round everything drawn. */
	tight: Box;
}

/** Where matplotlib draws each part, at 100 dpi (the tight layout draws the default figure). */
export const GEOMETRY: Record<'default' | 'constrained', Geometry> = {
	default: {
		axes: [0.8, 0.396, 5.76, 3.168],
		legend: [5.929, 2.219, 7.422, 3.099],
		legendTitle: [6.385, 2.903, 6.966, 3.043],
		texts: [
			[6.373, 2.694, 7.311, 2.834],
			[6.373, 2.484, 6.939, 2.624],
			[6.373, 2.275, 7.367, 2.415]
		],
		handles: [
			[5.984, 2.772, 6.262, 2.772],
			[5.984, 2.563, 6.262, 2.563],
			[5.984, 2.353, 6.262, 2.353]
		],
		title: [2.182, 3.211, 4.378, 3.391],
		ylabel: [0.156, 1.48, 0.296, 2.085],
		tight: [0.156, 0.159, 7.422, 3.392]
	},
	constrained: {
		axes: [0.686, 0.279, 4.715, 3.335],
		legend: [4.865, 2.386, 6.359, 3.266],
		legendTitle: [5.321, 3.07, 5.902, 3.21],
		texts: [
			[5.309, 2.861, 6.247, 3.001],
			[5.309, 2.651, 5.876, 2.791],
			[5.309, 2.442, 6.303, 2.582]
		],
		handles: [
			[4.921, 2.939, 5.198, 2.939],
			[4.921, 2.73, 5.198, 2.73],
			[4.921, 2.52, 5.198, 2.52]
		],
		title: [1.603, 3.378, 3.798, 3.558],
		ylabel: [0.042, 1.504, 0.182, 2.109],
		tight: [0.042, 0.042, 6.358, 3.558]
	}
};

export const XTICKS = [3, 4, 5, 6, 7, 8, 9, 10, 11];
export const YTICKS = [0, 200, 400, 600, 800, 1000, 1200, 1400];

export const geometry = (layout: Layout) =>
	GEOMETRY[layout === 'constrained' ? 'constrained' : 'default'];

/** The part of the figure that goes into the file, in inches. */
export function fileBox(layout: Layout): Box {
	if (layout !== 'tight') return [0, 0, FIGSIZE.w, FIGSIZE.h];
	const [x0, y0, x1, y1] = GEOMETRY.default.tight;
	return [x0 - PAD, y0 - PAD, x1 + PAD, y1 + PAD];
}

/**
 * The PNG's size in pixels, as matplotlib writes it. Not quite inches × dpi: it truncates (6.4 in at
 * 72 dpi is 460 px), and text measured at 72 dpi is a little narrower, so the tight box is too.
 */
export const PIXELS: Record<Layout, Record<Dpi, [number, number]>> = {
	default: { 72: [460, 259], 100: [640, 360], 150: [960, 540], 300: [1920, 1080] },
	tight: { 72: [537, 246], 100: [746, 343], 150: [1119, 511], 300: [2240, 1025] },
	constrained: { 72: [460, 259], 100: [640, 360], 150: [960, 540], 300: [1920, 1080] }
};

/** An SVG's or PDF's size in points (72 to the inch), the same at every dpi. */
export const POINTS: Record<Layout, [number, number]> = {
	default: [460.8, 259.2],
	tight: [537.47, 245.78],
	constrained: [460.8, 259.2]
};

/**
 * File sizes in KB (1,000 bytes), as matplotlib 3.10 writes them in .venv; the test allows 10 %, and
 * the lesson rounds them ("about 32 KB"). A vector file doesn't depend on the dpi. Pyodide's
 * matplotlib writes the same SVG and PDF bytes, but its PNGs come out 5–16 % larger (measured in
 * Pyodide 314.0.7: 34.9 KB for the 31.8 KB file), which the lesson says rather than pins.
 */
export const KB: Record<Layout, Record<Dpi, number> & { svg: number; pdf: number }> = {
	default: { 72: 20.7, 100: 31.8, 150: 51.8, 300: 117.6, svg: 31.9, pdf: 13.8 },
	tight: { 72: 23.6, 100: 37.0, 150: 60.5, 300: 139.2, svg: 32.2, pdf: 13.9 },
	constrained: { 72: 22.7, 100: 35.2, 150: 59.1, 300: 134.0, svg: 32.1, pdf: 13.9 }
};

export const fileName = (format: Format) => `captures.${format}`;

export interface SavedState {
	box: Box;
	/** Inches. */
	size: [number, number];
	/** PNG only. */
	pixels?: [number, number];
	points?: [number, number];
	kb: number;
	/** The share of the legend's width inside the file (1 = whole). */
	legendIn: number;
	/** Whether any of the legend's names is cut by the file's edge. */
	namesCut: boolean;
}

export function saved(layout: Layout, dpi: Dpi, format: Format): SavedState {
	const box = fileBox(layout);
	const g = geometry(layout);
	const [lx0, , lx1] = g.legend;
	const legendIn = Math.max(0, Math.min(1, (Math.min(lx1, box[2]) - lx0) / (lx1 - lx0)));
	return {
		box,
		size: [box[2] - box[0], box[3] - box[1]],
		pixels: format === 'png' ? PIXELS[layout][dpi] : undefined,
		points: format === 'png' ? undefined : POINTS[layout],
		kb: format === 'png' ? KB[layout][dpi] : KB[layout][format],
		legendIn,
		namesCut: g.texts.some((t) => t[2] > box[2])
	};
}

/** The line width matplotlib draws the data with, in points (rcParams["lines.linewidth"]). */
export const LINE_WIDTH = 1.5;

/**
 * The pixel grid under a square of `side` inches round the point (cx, cy) in inches, for the
 * magnifier: each pixel's share covered by a line `LINE_WIDTH` points wide through (x0, y0)–(x1, y1),
 * from its centre's distance to the line (the anti-aliasing Agg does, simplified). Pixel edges sit on
 * multiples of 1/dpi from the figure's corner, as in the file.
 */
export function pixelGrid(
	dpi: number,
	line: { x0: number; y0: number; x1: number; y1: number },
	center: { x: number; y: number },
	side: number
): { n: number; origin: { x: number; y: number }; cells: { i: number; j: number; a: number }[] } {
	const step = 1 / dpi;
	const ox = Math.floor((center.x - side / 2) / step) * step;
	const oy = Math.floor((center.y - side / 2) / step) * step;
	const n = Math.round(side / step);
	const dx = line.x1 - line.x0;
	const dy = line.y1 - line.y0;
	const len = Math.hypot(dx, dy);
	const half = (LINE_WIDTH / 72 / 2) * dpi; // in pixels
	const cells = [];
	for (let i = 0; i < n; i++) {
		for (let j = 0; j < n; j++) {
			const px = ox + (i + 0.5) * step;
			const py = oy + (j + 0.5) * step;
			const dist = (Math.abs(dy * (px - line.x0) - dx * (py - line.y0)) / len) * dpi;
			const a = Math.max(0, Math.min(1, half - dist + 0.5));
			if (a > 0.02) cells.push({ i, j, a });
		}
	}
	return { n, origin: { x: ox, y: oy }, cells };
}

const PREAMBLE = String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
species = pd.read_csv("species.csv")
captures["strategy"] = captures["species"].map(species.set_index("code")["strategy"])
captures["month"] = captures["caught_at"].dt.month
months = captures.groupby(["month", "strategy"]).size().unstack(fill_value=0)`;

export { PREAMBLE };

/** The figure, made in `layout` (default or constrained). */
export function figureCode(layout: Layout): string {
	const lay = layout === 'constrained' ? ', layout="constrained"' : '';
	return String.raw`fig, ax = plt.subplots(figsize=(6.4, 3.6)${lay})
for strategy in months.columns:
    ax.plot(months.index, months[strategy], label=strategy)
ax.set_title("Captures per month, 2026")
ax.set_ylabel("captures")
# the legend outside the Axes, to its right
ax.legend(title="strategy", loc="upper left", bbox_to_anchor=(1.02, 1))`;
}

/** The `savefig` line: a vector file needs no dpi. */
export function saveCode(layout: Layout, dpi: Dpi, format: Format): string {
	const args = [`"${fileName(format)}"`];
	if (format === 'png') args.push(`dpi=${dpi}`);
	if (layout === 'tight') args.push('bbox_inches="tight"');
	return `fig.savefig(${args.join(', ')})`;
}

/** The lesson's script for a state: the panel shows the figure, and the file it saved below it. */
export function code(layout: Layout, dpi: Dpi, format: Format): string {
	return `${PREAMBLE}

${figureCode(layout)}

${saveCode(layout, dpi, format)}`;
}
