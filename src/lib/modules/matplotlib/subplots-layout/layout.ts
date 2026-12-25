// The lesson's dashboard: four panels about the season at Skerryholm (captures per month, wing lengths,
// captures per net, captures per hour), laid out by `plt.subplot_mosaic` on a 2 × 2 grid or with the
// season panel spanning the top row, in a figure W × 0.75 W inches, with no layout engine or with
// `layout="constrained"`. Everything is in points (1/72 inch), origin bottom left as in matplotlib.
//
// Without an engine the grid divides the figure by fractions (`figure.subplot.*`, wspace and hspace
// as fractions of the average Axes), whatever the text around each Axes needs. Constrained layout
// first measures each Axes' decorations (tick labels, axis labels, title) and then sizes the grid so
// they fit: per column the widest left and right decoration plus a pad, per row the tallest top and
// bottom, and the rest shared out in equal cells (`_constrained_layout.py`). The decorations here are
// measured in matplotlib (DejaVu Sans, 10 pt labels, 12 pt titles); only the right one changes: the
// last x tick label can stick out past the Axes' right edge, by how much depends on the ticks
// AutoLocator picks for the Axes' width. Constrained layout runs twice (the second pass measures the
// decorations where the first one put the Axes), as matplotlib does. subplots-layout.test.ts checks
// every position and decoration against matplotlib in .venv.
import { column } from '#lib/data/index.ts';
import { histogram, histogramEdges } from '#lib/viz/bins.ts';
import { mplLimits, mplNbins, mplTicks } from '#lib/viz/ticks.ts';

export const PANELS = ['season', 'wings', 'nets', 'hours'] as const;
export type Panel = (typeof PANELS)[number];

export const GRIDS = {
	square: [
		['season', 'wings'],
		['nets', 'hours']
	],
	wide: [
		['season', 'season'],
		['wings', 'nets']
	]
} as const satisfies Record<string, Panel[][]>;
export type Grid = keyof typeof GRIDS;
export const GRID_NAMES = Object.keys(GRIDS) as Grid[];

export const LAYOUTS = ['none', 'constrained'] as const;
export type LayoutEngine = (typeof LAYOUTS)[number];

/** The figure's width in inches (a slider); its height is three quarters of it, as 8 × 6. */
export const WIDTH = { min: 5, max: 10, step: 0.5 } as const;
export const WIDTHS = Array.from(
	{ length: (WIDTH.max - WIDTH.min) / WIDTH.step + 1 },
	(_, i) => WIDTH.min + i * WIDTH.step
);
export const DEFAULT_WIDTH = 8;
export const heightOf = (width: number) => width * 0.75;

/** matplotlib's defaults: `figure.subplot.*` and `figure.constrained_layout.*` (pads in points). */
export const SUBPLOT = {
	left: 0.125,
	right: 0.9,
	bottom: 0.11,
	top: 0.88,
	wspace: 0.2,
	hspace: 0.2
};
export const CONSTRAINED = { pad: 3, wspace: 0.02, hspace: 0.02 };

/** Each panel's title and labels, as the snippets set them. */
export const LABELS: Record<Panel, { title: string; x: string; y: string }> = {
	season: { title: 'Captures per month', x: 'month', y: 'captures' },
	wings: { title: 'Wing length', x: 'wing (mm)', y: 'birds' },
	nets: { title: 'Captures per net', x: 'captures', y: 'net' },
	hours: { title: 'Captures per hour', x: 'hour (UTC)', y: 'captures' }
};

export interface Deco {
	left: number;
	right: number;
	bottom: number;
	top: number;
}

/**
 * How far each panel's decorations reach past its Axes, in points (the tight bbox minus the Axes):
 * left the y tick labels ("1400", "800", "N01", "700") + the y label, bottom the x tick labels + the
 * x label (the same on all four), top the title. The right side is `overhang`.
 */
export const DECO: Record<Panel, Omit<Deco, 'right'>> = {
	season: { left: 46.37, bottom: 31.16, top: 16.08 },
	wings: { left: 40.07, bottom: 31.16, top: 16.08 },
	nets: { left: 41.33, bottom: 31.16, top: 16.08 },
	hours: { left: 40.07, bottom: 31.16, top: 16.08 }
};

/**
 * The width of a tick label in points, as Agg measures it (DejaVu Sans, 10 pt): only the labels that
 * end up last on an x axis somewhere in the lesson ("150" and "160" on the wing histogram; pinned in
 * the test, which also checks that no other label sticks out).
 */
export const LABEL_WIDTH: Record<string, number> = { '150': 18.99, '160': 19.08 };

/**
 * The ticks AutoLocator puts on a panel's x axis when its Axes is `width` points wide, and how far
 * the last one's label (centred on its tick) reaches past the Axes' right edge.
 */
export function lastTick(p: Panel, width: number): { tick: number; label: string; x: number } {
	const [lo, hi] = XLIM[p];
	const ticks = mplTicks(lo, hi, { nbins: mplNbins(width / 72, 'x') });
	const tick = ticks[ticks.length - 1];
	return { tick, label: String(tick), x: ((tick - lo) / (hi - lo)) * width };
}

export function overhang(p: Panel, width: number): number {
	const { label, x } = lastTick(p, width);
	const w = LABEL_WIDTH[label];
	return w === undefined ? 0 : Math.max(0, x + w / 2 - width);
}

/** A panel's decorations for its Axes box. */
export const decoOf = (p: Panel, b: Box): Deco => ({ ...DECO[p], right: overhang(p, b.x1 - b.x0) });

export interface Box {
	x0: number;
	y0: number;
	x1: number;
	y1: number;
}

/** Where a panel sits in the grid: rows from the top, as in the mosaic. */
interface Span {
	rows: [number, number];
	cols: [number, number];
}

function spans(grid: Grid): Record<string, Span> {
	const out: Record<string, Span> = {};
	GRIDS[grid].forEach((row, r) =>
		row.forEach((p, c) => {
			const s = out[p];
			if (!s) out[p] = { rows: [r, r], cols: [c, c] };
			else {
				s.rows[1] = Math.max(s.rows[1], r);
				s.cols[1] = Math.max(s.cols[1], c);
			}
		})
	);
	return out;
}

/** Equal cells across `total`, with `space` (a fraction of the average cell) between neighbours. */
function cells(start: number, total: number, n: number, space: number): [number, number][] {
	const cell = total / (n + space * (n - 1));
	return Array.from({ length: n }, (_, i) => {
		const a = start + i * cell * (1 + space);
		return [a, a + cell];
	});
}

export interface Layout {
	width: number;
	height: number;
	/** The figure in points. */
	W: number;
	H: number;
	panels: Panel[];
	/** Each Axes in points. */
	axes: Partial<Record<Panel, Box>>;
	/** Each Axes as fractions of the figure: `ax.get_position().extents`. */
	position: Partial<Record<Panel, Box>>;
	/** Each Axes' decorations where it ends up. */
	deco: Partial<Record<Panel, Deco>>;
	/** The share of the figure the Axes cover. */
	axesShare: number;
	/** Every gap the decorations must fit into: between neighbours and to the figure's edges. */
	gaps: Gap[];
}

export interface Gap {
	kind: 'row' | 'column' | 'left' | 'right' | 'bottom' | 'top';
	/** The panels on either side (one for an edge of the figure). */
	panels: Panel[];
	/** The space there, and how much the decorations on both sides need, in points. */
	space: number;
	need: number;
	/** Where they overlap each other or run off the figure, in points (empty if they fit). */
	clash: Box | null;
}

type Boxes = Partial<Record<Panel, Box>>;

/** No layout engine: the grid's cells at the figure's subplot fractions. */
function fractions(grid: Grid, W: number, H: number): Boxes {
	const S = SUBPLOT;
	const g = GRIDS[grid];
	const xs = cells(S.left * W, (S.right - S.left) * W, g[0].length, S.wspace);
	const ys = cells(S.bottom * H, (S.top - S.bottom) * H, g.length, S.hspace).reverse();
	return boxes(grid, xs, ys);
}

/** Rows from the top, each [bottom, top]; columns [left, right]: each panel's box over its span. */
function boxes(grid: Grid, xs: [number, number][], ys: [number, number][]): Boxes {
	const span = spans(grid);
	return Object.fromEntries(
		Object.entries(span).map(([p, { rows, cols }]) => [
			p,
			{ x0: xs[cols[0]][0], x1: xs[cols[1]][1], y0: ys[rows[1]][0], y1: ys[rows[0]][1] }
		])
	);
}

/** One pass of constrained layout with the decorations measured on `at`. */
function constrained(grid: Grid, W: number, H: number, at: Boxes): Boxes {
	const span = spans(grid);
	const panels = PANELS.filter((p) => span[p]);
	const nrows = GRIDS[grid].length;
	const ncols = GRIDS[grid][0].length;
	// get_margin_from_padding: a pad on every side; between columns half of wspace per column if
	// that is larger than the pad (it is from 8.33 in wide), the same for rows.
	const { pad } = CONSTRAINED;
	const between = (space: number, n: number, size: number) =>
		Math.max(pad, ((space / 2) * size) / n);
	const wcb = between(CONSTRAINED.wspace, ncols, W);
	const hcb = between(CONSTRAINED.hspace, nrows, H);
	// margin per column and row: 'cb' is the pad part, the rest the decorations (max over the Axes
	// whose span starts or ends there)
	const left = Array<number>(ncols).fill(0);
	const right = Array<number>(ncols).fill(0);
	const top = Array<number>(nrows).fill(0);
	const bottom = Array<number>(nrows).fill(0);
	const leftcb = Array.from({ length: ncols }, (_, c) => (c > 0 ? wcb : pad));
	const rightcb = Array.from({ length: ncols }, (_, c) => (c < ncols - 1 ? wcb : pad));
	const topcb = Array.from({ length: nrows }, (_, r) => (r > 0 ? hcb : pad));
	const bottomcb = Array.from({ length: nrows }, (_, r) => (r < nrows - 1 ? hcb : pad));
	for (const p of panels) {
		const { rows, cols } = span[p];
		const d = decoOf(p, at[p]!);
		left[cols[0]] = Math.max(left[cols[0]], d.left);
		right[cols[1]] = Math.max(right[cols[1]], d.right);
		top[rows[0]] = Math.max(top[rows[0]], d.top);
		bottom[rows[1]] = Math.max(bottom[rows[1]], d.bottom);
	}
	// match_submerged_margins: inside a spanning Axes every inner margin is raised to the largest
	// inner margin *including* its pad, so the pad there counts twice (as matplotlib does it).
	const inner = (a: number[], cb: number[], from: number, to: number) =>
		Math.max(...a.slice(from, to).map((v, i) => v + cb[from + i]));
	for (const p of panels) {
		const { cols, rows } = span[p];
		if (cols[1] > cols[0]) {
			const maxL = inner(left, leftcb, cols[0] + 1, cols[1] + 1);
			const maxR = inner(right, rightcb, cols[0], cols[1]);
			for (let c = cols[0] + 1; c <= cols[1]; c++) left[c] = Math.max(left[c], maxL);
			for (let c = cols[0]; c < cols[1]; c++) right[c] = Math.max(right[c], maxR);
		}
		if (rows[1] > rows[0]) {
			const maxT = inner(top, topcb, rows[0] + 1, rows[1] + 1);
			const maxB = inner(bottom, bottomcb, rows[0], rows[1]);
			for (let r = rows[0] + 1; r <= rows[1]; r++) top[r] = Math.max(top[r], maxT);
			for (let r = rows[0]; r < rows[1]; r++) bottom[r] = Math.max(bottom[r], maxB);
		}
	}
	// what is left after the margins goes to equal inner cells
	const lm = left.map((v, c) => v + leftcb[c]);
	const rm = right.map((v, c) => v + rightcb[c]);
	const tm = top.map((v, r) => v + topcb[r]);
	const bm = bottom.map((v, r) => v + bottomcb[r]);
	const sum = (a: number[]) => a.reduce((s, v) => s + v, 0);
	const cw = (W - sum(lm) - sum(rm)) / ncols;
	const rh = (H - sum(tm) - sum(bm)) / nrows;
	const xs: [number, number][] = [];
	let x = 0;
	for (let c = 0; c < ncols; c++) {
		xs.push([x + lm[c], x + lm[c] + cw]);
		x += lm[c] + cw + rm[c];
	}
	const ys: [number, number][] = [];
	let y = H;
	for (let r = 0; r < nrows; r++) {
		ys.push([y - tm[r] - rh, y - tm[r]]);
		y -= tm[r] + rh + bm[r];
	}
	return boxes(grid, xs, ys);
}

export function layout(grid: Grid, engine: LayoutEngine, width: number): Layout {
	const height = heightOf(width);
	const W = width * 72;
	const H = height * 72;
	const start = fractions(grid, W, H);
	// constrained layout runs twice: first on the decorations at the default positions, then on
	// those where the first pass put the Axes (do_constrained_layout's `for _ in range(2)`)
	const axes = engine === 'none' ? start : constrained(grid, W, H, constrained(grid, W, H, start));
	const panels = PANELS.filter((p) => axes[p]);
	const position: Boxes = {};
	const deco: Partial<Record<Panel, Deco>> = {};
	for (const p of panels) {
		const b = axes[p]!;
		position[p] = { x0: b.x0 / W, x1: b.x1 / W, y0: b.y0 / H, y1: b.y1 / H };
		deco[p] = decoOf(p, b);
	}
	const axesShare =
		panels.reduce((s, p) => s + (axes[p]!.x1 - axes[p]!.x0) * (axes[p]!.y1 - axes[p]!.y0), 0) /
		(W * H);
	return {
		width,
		height,
		W,
		H,
		panels,
		axes,
		position,
		deco,
		axesShare,
		gaps: gaps(grid, axes, deco, W, H)
	};
}

/** The decorations' box around an Axes: the tight bbox matplotlib measures. */
export const outer = (b: Box, d: Deco): Box => ({
	x0: b.x0 - d.left,
	x1: b.x1 + d.right,
	y0: b.y0 - d.bottom,
	y1: b.y1 + d.top
});

const round2 = (v: number) => Math.round(v * 100) / 100;

function gaps(
	grid: Grid,
	axes: Boxes,
	deco: Partial<Record<Panel, Deco>>,
	W: number,
	H: number
): Gap[] {
	const g = GRIDS[grid];
	const out: Gap[] = [];
	const seen = new Set<string>();
	const pair = (kind: 'row' | 'column', a: Panel, b: Panel) => {
		const key = `${kind}:${a}:${b}`;
		if (a === b || seen.has(key)) return;
		seen.add(key);
		const A = axes[a]!;
		const B = axes[b]!;
		const da = deco[a]!;
		const db = deco[b]!;
		if (kind === 'row') {
			// a above b: a's x axis below it, b's title above b
			const space = A.y0 - B.y1;
			const need = da.bottom + db.top;
			const x0 = Math.max(A.x0, B.x0);
			const x1 = Math.min(A.x1, B.x1);
			const clash = need > space ? { x0, x1, y0: A.y0 - da.bottom, y1: B.y1 + db.top } : null;
			out.push({ kind, panels: [a, b], space: round2(space), need: round2(need), clash });
		} else {
			// a left of b: a's last tick label past its right edge, b's y axis to its left
			const space = B.x0 - A.x1;
			const need = da.right + db.left;
			const y0 = Math.max(A.y0, B.y0);
			const y1 = Math.min(A.y1, B.y1);
			const clash = need > space ? { x0: B.x0 - db.left, x1: A.x1 + da.right, y0, y1 } : null;
			out.push({ kind, panels: [a, b], space: round2(space), need: round2(need), clash });
		}
	};
	for (let r = 0; r < g.length - 1; r++)
		for (let c = 0; c < g[0].length; c++) pair('row', g[r][c], g[r + 1][c]);
	for (let r = 0; r < g.length; r++)
		for (let c = 0; c < g[0].length - 1; c++) pair('column', g[r][c], g[r][c + 1]);
	// the figure's edges: the panels along each one
	const edge = (kind: 'left' | 'right' | 'bottom' | 'top', ps: Panel[]) => {
		for (const p of [...new Set(ps)]) {
			const b = axes[p]!;
			const d = deco[p]!;
			const o = outer(b, d);
			const space = { left: b.x0, right: W - b.x1, bottom: b.y0, top: H - b.y1 }[kind];
			const need = d[kind];
			const clash =
				need > space
					? {
							left: { x0: o.x0, x1: 0, y0: b.y0, y1: b.y1 },
							right: { x0: W, x1: o.x1, y0: b.y0, y1: b.y1 },
							bottom: { x0: b.x0, x1: b.x1, y0: o.y0, y1: 0 },
							top: { x0: b.x0, x1: b.x1, y0: H, y1: o.y1 }
						}[kind]
					: null;
			out.push({ kind, panels: [p], space: round2(space), need: round2(need), clash });
		}
	};
	edge(
		'left',
		g.map((row) => row[0])
	);
	edge(
		'right',
		g.map((row) => row[row.length - 1])
	);
	edge('top', [...g[0]]);
	edge('bottom', [...g[g.length - 1]]);
	return out;
}

/** The space between the lower panel's title and the upper panel's x label, in points (negative:
 * they overlap), as the snippets print it. */
export function titleGap(l: Layout, upper: Panel, lower: Panel): number {
	return round2(
		l.axes[upper]!.y0 - l.deco[upper]!.bottom - (l.axes[lower]!.y1 + l.deco[lower]!.top)
	);
}

// The data each panel draws, for the sketch: counts per month, per hour and per net, and the wing
// lengths in 40 bins as `ax.hist(…, bins=40)` cuts them.
const at = column('captures', 'caught_at') as string[];
const count = (keys: (string | number)[]) => {
	const m = new Map<string | number, number>();
	for (const k of keys) m.set(k, (m.get(k) ?? 0) + 1);
	return [...m].sort((a, b) => (a[0] < b[0] ? -1 : 1));
};
export const PER_MONTH = count(at.map((t) => Number(t.slice(5, 7)))) as [number, number][];
export const PER_HOUR = count(at.map((t) => Number(t.slice(11, 13)))) as [number, number][];
export const PER_NET = count(column('captures', 'net_id') as string[]) as [string, number][];
const wings = (column('captures', 'wing_mm') as (number | null)[]).filter(
	(v): v is number => v !== null
);
const edges = histogramEdges(wings, 40);
export const WING_BINS = histogram(wings, edges);

/** Each panel's x view limits, as matplotlib autoscales them (bars and histograms stick to 0). */
export const XLIM: Record<Panel, [number, number]> = {
	season: mplLimits(PER_MONTH[0][0], PER_MONTH[PER_MONTH.length - 1][0]),
	wings: mplLimits(edges[0], edges[edges.length - 1]),
	nets: mplLimits(0, Math.max(...PER_NET.map(([, n]) => n)), { sticky: [0] }),
	hours: mplLimits(PER_HOUR[0][0] - 0.4, PER_HOUR[PER_HOUR.length - 1][0] + 0.4)
};

/** Each panel's marks in the unit square of its Axes (0–1 both ways), within matplotlib's limits. */
export interface Marks {
	line?: [number, number][];
	bars?: Box[];
}

const scale = (lo: number, hi: number) => (v: number) => (v - lo) / (hi - lo);

export const MARKS: Record<Panel, Marks> = (() => {
	const mx = scale(...XLIM.season);
	const my = scale(...mplLimits(...extent(PER_MONTH.map(([, n]) => n))));
	const top = (ns: number[]) => scale(...mplLimits(0, Math.max(...ns), { sticky: [0] }));
	const wx = scale(...XLIM.wings);
	const wy = top(WING_BINS.map((b) => b.count));
	const hx = scale(...XLIM.hours);
	const hy = top(PER_HOUR.map(([, n]) => n));
	const nx = scale(...XLIM.nets);
	const ny = scale(...mplLimits(-0.4, PER_NET.length - 0.6));
	return {
		season: { line: PER_MONTH.map(([m, n]) => [mx(m), my(n)]) },
		wings: {
			bars: WING_BINS.map((b) => ({ x0: wx(b.x0), x1: wx(b.x1), y0: wy(0), y1: wy(b.count) }))
		},
		nets: {
			bars: PER_NET.map(([, n], i) => ({ x0: nx(0), x1: nx(n), y0: ny(i - 0.4), y1: ny(i + 0.4) }))
		},
		hours: {
			bars: PER_HOUR.map(([h, n]) => ({ x0: hx(h - 0.4), x1: hx(h + 0.4), y0: hy(0), y1: hy(n) }))
		}
	};
})();

function extent(v: number[]): [number, number] {
	return [Math.min(...v), Math.max(...v)];
}
