// The lesson's figure: the captures per month of the three migration strategies, drawn as matplotlib
// lays it out for a figure W × H inches at a given dpi. Everything here is in points (1/72 inch), the
// unit matplotlib sizes text, ticks and the legend in; pixels are points × dpi / 72. The Axes sits at
// matplotlib's default subplot parameters (fractions of the figure), the ticks come from AutoLocator
// for the Axes' length in inches, and the text keeps its size in points whatever the figure's size.
// figure-and-axes.test.ts checks every state of the lesson against matplotlib in .venv.
import { MONTHS, STRATEGIES, type Strategy } from '#lib/modules/choosing/composition/months.ts';
import { mplLimits, mplNbins, mplTicks } from '#lib/viz/ticks.ts';

export { STRATEGIES, type Strategy };

/** matplotlib's defaults: `figure.figsize`, `figure.dpi`, `figure.subplot.*`. */
export const DEFAULTS = {
	width: 6.4,
	height: 4.8,
	dpi: 100,
	subplot: { left: 0.125, right: 0.9, bottom: 0.11, top: 0.88 }
} as const;

/** The lesson's choices: figure width and height in inches (sliders), and three dpi. */
export const WIDTH = { min: 3.2, max: 9.6, step: 0.4 } as const;
export const HEIGHT = { min: 2.4, max: 7.2, step: 0.4 } as const;
export const DPIS = [72, 100, 200] as const;
export type Dpi = (typeof DPIS)[number];

/** Every width and height the sliders reach. */
const steps = (r: { min: number; max: number; step: number }) =>
	Array.from(
		{ length: Math.round((r.max - r.min) / r.step) + 1 },
		(_, i) => Math.round((r.min + i * r.step) * 10) / 10
	);
export const WIDTHS = steps(WIDTH);
export const HEIGHTS = steps(HEIGHT);

/** The data: captures per month (March to November) of each strategy, 0 where none. */
export const SERIES = STRATEGIES.map((s) => ({
	strategy: s,
	points: MONTHS.map((m) => ({ x: m.month, y: m.n[s] }))
}));
const xs = MONTHS.map((m) => m.month);
const ys = SERIES.flatMap((s) => s.points.map((p) => p.y));

/** The view limits: the data plus matplotlib's 5 % margin. They don't depend on the figure's size. */
export const XLIM = mplLimits(Math.min(...xs), Math.max(...xs));
export const YLIM = mplLimits(Math.min(...ys), Math.max(...ys));

/**
 * Sizes in points, measured in matplotlib (DejaVu Sans, 10 pt text, 12 pt title; pinned in the test):
 * from the Axes' left edge to the y label's left edge (tick 3.5 + pad 3.5 + "1400" + labelpad 4 +
 * the label's own 10), from its bottom edge to the x label's bottom (tick, pad, a tick label 10 high,
 * labelpad, the label), from its top edge to the title's top (pad 6, minus the descent, plus 13 high),
 * and the legend's box with the title "strategy" and three entries, 5 pt in from the Axes' corner.
 */
export const TEXT = {
	yLabel: 46.25,
	xLabel: 31,
	title: 16,
	titleWidth: 159.1,
	legend: { width: 107.75, height: 63, inset: 5 },
	fontSize: 10,
	titleSize: 12
} as const;

export interface Box {
	x: number;
	y: number;
	width: number;
	height: number;
}

export interface Layout {
	width: number;
	height: number;
	dpi: number;
	/** The figure in points (origin bottom left, as matplotlib's display coordinates). */
	figure: Box;
	axes: Box;
	/** The Axes as fractions of the figure: `ax.get_position().bounds`. */
	position: [number, number, number, number];
	pixels: { width: number; height: number };
	/** Ticks AutoLocator draws inside the view. */
	xticks: number[];
	yticks: number[];
	legend: Box;
	/** Share of the Axes the legend covers. */
	legendShare: number;
	/** Each axis label's and the title's box; `out` is how many points of it lie past the figure's edge. */
	text: Record<'yLabel' | 'xLabel' | 'title', Box & { out: number }>;
	/** Data → points inside the Axes. */
	px: (x: number) => number;
	py: (y: number) => number;
}

export function layout(width: number, height: number, dpi: number): Layout {
	const { left, right, bottom, top } = DEFAULTS.subplot;
	const W = width * 72;
	const H = height * 72;
	const axes = {
		x: left * W,
		y: bottom * H,
		width: (right - left) * W,
		height: (top - bottom) * H
	};
	const xticks = mplTicks(...XLIM, { nbins: mplNbins((right - left) * width, 'x') });
	const yticks = mplTicks(...YLIM, { nbins: mplNbins((top - bottom) * height, 'y') });
	const { legend: L } = TEXT;
	const legend = {
		x: axes.x + L.inset,
		y: axes.y + axes.height - L.inset - L.height,
		width: L.width,
		height: L.height
	};
	const axesTop = axes.y + axes.height;
	const yLabel = { x: axes.x - TEXT.yLabel, y: axes.y, width: TEXT.fontSize, height: axes.height };
	const xLabel = { x: axes.x, y: axes.y - TEXT.xLabel, width: axes.width, height: TEXT.fontSize };
	const title = {
		x: axes.x + axes.width / 2 - TEXT.titleWidth / 2,
		y: axesTop + TEXT.title - 13,
		width: TEXT.titleWidth,
		height: 13
	};
	return {
		width,
		height,
		dpi,
		figure: { x: 0, y: 0, width: W, height: H },
		axes,
		position: [left, bottom, right - left, top - bottom],
		pixels: { width: Math.round(width * dpi), height: Math.round(height * dpi) },
		xticks,
		yticks,
		legend,
		legendShare: (L.width * L.height) / (axes.width * axes.height),
		text: {
			yLabel: { ...yLabel, out: Math.max(0, -yLabel.x) },
			xLabel: { ...xLabel, out: Math.max(0, -xLabel.y) },
			title: { ...title, out: Math.max(0, title.y + title.height - H) }
		},
		px: (x) => axes.x + ((x - XLIM[0]) / (XLIM[1] - XLIM[0])) * axes.width,
		py: (y) => axes.y + ((y - YLIM[0]) / (YLIM[1] - YLIM[0])) * axes.height
	};
}

/** The parts of the figure the lesson names, each an Artist you can reach from `fig` or `ax`. */
export const PARTS = [
	'figure',
	'axes',
	'title',
	'xaxis',
	'yaxis',
	'spines',
	'lines',
	'legend'
] as const;
export type Part = (typeof PARTS)[number];

/** Each part's class (what `type(…).__name__` prints) and how to reach it. */
export const ARTISTS: Record<Part, { cls: string; code: string }> = {
	figure: { cls: 'Figure', code: 'fig' },
	axes: { cls: 'Axes', code: 'ax  # or fig.axes[0]' },
	title: { cls: 'Text', code: 'ax.title' },
	xaxis: { cls: 'XAxis', code: 'ax.xaxis  # ticks, tick labels, ax.xaxis.label' },
	yaxis: { cls: 'YAxis', code: 'ax.yaxis' },
	spines: { cls: 'Spine', code: 'ax.spines["left"]  # also "right", "top", "bottom"' },
	lines: { cls: 'Line2D', code: 'ax.lines  # a list: one per plot call' },
	legend: { cls: 'Legend', code: 'ax.get_legend()' }
};

/** The box around a part, in points, for the highlight. */
export function partBox(l: Layout, part: Part): Box {
	switch (part) {
		case 'figure':
			return l.figure;
		case 'axes':
		case 'spines':
		case 'lines':
			return l.axes;
		case 'title':
			return l.text.title;
		case 'legend':
			return l.legend;
		case 'xaxis':
			return { x: l.axes.x, y: l.axes.y - TEXT.xLabel, width: l.axes.width, height: TEXT.xLabel };
		case 'yaxis':
			return { x: l.axes.x - TEXT.yLabel, y: l.axes.y, width: TEXT.yLabel, height: l.axes.height };
	}
}

/** The narrowest width at which the y label stays inside the figure, and the lowest height for the x label. */
export const Y_LABEL_FITS_FROM = TEXT.yLabel / (DEFAULTS.subplot.left * 72);
export const X_LABEL_FITS_FROM = TEXT.xLabel / (DEFAULTS.subplot.bottom * 72);
