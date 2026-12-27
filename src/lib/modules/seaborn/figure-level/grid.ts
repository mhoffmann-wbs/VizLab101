// The 323 blackcaps as `sns.relplot(x="wing_mm", y="mass_g")` lays them out with `col`, `row`,
// `col_wrap`, `height` and `aspect`: a figure-level function makes the figure itself, a FacetGrid of
// one panel per level, and sizes it from the panel, `height` inches tall and `height × aspect` wide.
// The rules as seaborn 0.13 applies them (figure-level-test.ts pins every state in .venv):
//  - Facet levels: a text column in order of first appearance (`sex`: M, F; `age`: adult,
//    first-year), a number sorted (`month`: 3 … 11). Only levels in the data get a panel: no blackcap
//    in July, so no July panel.
//  - Without `col_wrap`: nrow × ncol panels, figure `ncol·height·aspect × nrow·height` inches. With
//    `col_wrap=k`: k columns and ceil(n / k) rows, whatever n is (2 panels with `col_wrap=3` keep room
//    for 3), and `g.axes` is flat.
//  - Shared axes (sharex, sharey): one set of limits for all panels; tick labels and axis labels only
//    on the outer panels: y on the first column, x on the panels with nothing below them.
//  - `col_wrap` with `row`, or without `col`, raises a ValueError (the messages below).
// The axes inside each panel are placed by tight_layout from the text sizes; AXES_MARGIN is a fit to
// it, good enough to pick the same ticks as matplotlib in every state (pinned), and used to draw.
import { skerryholm } from '#lib/data/index.ts';
import { TAB10 } from '#lib/viz/palettes.ts';
import { maxNLocator, mplLimits, mplNbins } from '#lib/viz/ticks.ts';

const captures = skerryholm.find((t) => t.name === 'captures')!;
const colIx = (name: string) => captures.columns.findIndex((c) => c.name === name);
const [iSpecies, iWing, iMass, iSex, iAge, iCaught] = [
	'species',
	'wing_mm',
	'mass_g',
	'sex',
	'age',
	'caught_at'
].map(colIx);

export interface Bird {
	wing_mm: number;
	mass_g: number;
	sex: string;
	age: string;
	month: number;
}

/** The blackcaps in the order of captures.csv. */
export const BIRDS: Bird[] = captures.rows
	.filter((r) => r[iSpecies] === 'BLACA')
	.map((r) => ({
		wing_mm: r[iWing] as number,
		mass_g: r[iMass] as number,
		sex: r[iSex] as string,
		age: r[iAge] as string,
		month: Number(String(r[iCaught]).slice(5, 7))
	}));

export type Col = 'none' | 'sex' | 'month';
export type Row = 'none' | 'age';
export type Wrap = 'none' | 3 | 4;
export type Height = 2.5 | 3.5 | 5;
export type Aspect = 1 | 1.5;
export const COLS: Col[] = ['none', 'sex', 'month'];
export const ROWS: Row[] = ['none', 'age'];
export const WRAPS: Wrap[] = ['none', 3, 4];
export const HEIGHTS: Height[] = [2.5, 3.5, 5];
export const ASPECTS: Aspect[] = [1, 1.5];

export interface State {
	col: Col;
	row: Row;
	wrap: Wrap;
	height: Height;
	aspect: Aspect;
}
export const DEFAULT: State = { col: 'none', row: 'none', wrap: 'none', height: 5, aspect: 1 };

type Facet = 'sex' | 'month' | 'age';

/** The levels seaborn makes panels of: a number sorted, text in order of first appearance. */
export function levels(c: Facet): (string | number)[] {
	const unique = [...new Set(BIRDS.map((b) => b[c]))];
	return c === 'month' ? (unique as number[]).sort((a, b) => a - b) : unique;
}

/** What FacetGrid raises before it draws anything. */
export const ERRORS = {
	rowWrap: 'Cannot use `row` and `col_wrap` together.',
	noCol: 'Number of rows must be a positive integer, not 0'
} as const;

export function error(st: State): keyof typeof ERRORS | null {
	if (st.wrap === 'none') return null;
	if (st.row !== 'none') return 'rowWrap';
	if (st.col === 'none') return 'noCol';
	return null;
}

export interface Panel {
	/** As seaborn writes it: `sex = M`, `age = adult | sex = M`, or '' for a single panel. */
	title: string;
	/** Grid cell. */
	r: number;
	c: number;
	birds: Bird[];
	/** Tick labels and axis label shown (the outer panels only). */
	xOuter: boolean;
	yOuter: boolean;
}

export interface Grid {
	nrow: number;
	ncol: number;
	/** Figure size in inches. */
	width: number;
	height: number;
	panels: Panel[];
	/** Cells of the grid without a panel (col_wrap). */
	empty: number;
	/** The Axes of one panel in inches (fitted to tight_layout). */
	axes: { width: number; height: number };
	/** Top-left corner of the Axes in grid cell (r, c), inches from the figure's top left. */
	origin: (r: number, c: number) => [number, number];
}

/** Fitted to tight_layout's result for these labels and fonts (see the header). */
export const AXES_MARGIN = {
	left: 0.6,
	right: 0.18,
	top: 0.3,
	bottom: 0.4,
	wspace: 0.21,
	hspace: 0.45
};

export function grid(st: State): Grid | null {
	if (error(st)) return null;
	const cols = st.col === 'none' ? [null] : levels(st.col);
	const rows = st.row === 'none' ? [null] : levels(st.row);
	const wrap = st.wrap === 'none' ? null : st.wrap;
	const ncol = wrap ?? cols.length;
	const nrow = wrap ? Math.ceil(cols.length / wrap) : rows.length;
	const panels: Panel[] = [];
	const name = (f: Facet, v: string | number) => `${f} = ${v}`;
	rows.forEach((rv, ri) =>
		cols.forEach((cv, ci) => {
			const i = ri * cols.length + ci;
			const [r, c] = wrap ? [Math.floor(i / wrap), i % wrap] : [ri, ci];
			const title = [
				rv === null ? null : name(st.row as Facet, rv),
				cv === null ? null : name(st.col as Facet, cv)
			]
				.filter(Boolean)
				.join(' | ');
			const birds = BIRDS.filter(
				(b) =>
					(rv === null || b[st.row as Facet] === rv) && (cv === null || b[st.col as Facet] === cv)
			);
			const xOuter = wrap ? i + wrap >= cols.length : r === nrow - 1;
			panels.push({ title, r, c, birds, xOuter, yOuter: c === 0 });
		})
	);
	const width = ncol * st.height * st.aspect;
	const height = nrow * st.height;
	const m = AXES_MARGIN;
	const axW = (width - m.left - m.right - (ncol - 1) * m.wspace) / ncol;
	const axH = (height - m.top - m.bottom - (nrow - 1) * m.hspace) / nrow;
	return {
		nrow,
		ncol,
		width,
		height,
		panels,
		empty: nrow * ncol - panels.length,
		axes: { width: axW, height: axH },
		origin: (r, c) => [m.left + c * (axW + m.wspace), m.top + r * (axH + m.hspace)]
	};
}

/** Shared limits: matplotlib's margins round every bird, the same in every panel. */
export const X_DOMAIN = mplLimits(
	Math.min(...BIRDS.map((b) => b.wing_mm)),
	Math.max(...BIRDS.map((b) => b.wing_mm))
);
export const Y_DOMAIN = mplLimits(
	Math.min(...BIRDS.map((b) => b.mass_g)),
	Math.max(...BIRDS.map((b) => b.mass_g))
);

/** All ticks AutoLocator puts on a panel's axes (some fall outside the view; seaborn's get_xticks has them). */
export function ticks(g: Grid): { x: number[]; y: number[] } {
	return {
		x: maxNLocator(...X_DOMAIN, { nbins: mplNbins(g.axes.width, 'x') }),
		y: maxNLocator(...Y_DOMAIN, { nbins: mplNbins(g.axes.height, 'y') })
	};
}

/** matplotlib's defaults the lesson draws with (content): white figure, black text, the first colour of the cycle. */
export const MPL = { face: '#ffffff', ink: '#000000', point: TAB10[0] } as const;
/** `figure.dpi` (and savefig's "figure"): pixels per inch of the PNG the panel gets. */
export const DPI = 100;

// ---- The code ------------------------------------------------------------------------------------

export function call(st: State): string {
	const args: string[] = [];
	if (st.col !== 'none') args.push(`col="${st.col}"`);
	if (st.row !== 'none') args.push(`row="${st.row}"`);
	if (st.wrap !== 'none') args.push(`col_wrap=${st.wrap}`);
	if (st.height !== 5) args.push(`height=${st.height}`);
	if (st.aspect !== 1) args.push(`aspect=${st.aspect}`);
	const head = 'blackcaps, x="wing_mm", y="mass_g"';
	return args.length
		? `g = sns.relplot(\n    ${head},\n    ${args.join(', ')},\n)`
		: `g = sns.relplot(${head})`;
}

export function code(st: State): string {
	return String.raw`import pandas as pd
import seaborn as sns

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
blackcaps = captures[captures["species"] == "BLACA"]
blackcaps["month"] = blackcaps["caught_at"].dt.month

${call(st)}
print(g.axes.shape, g.figure.get_size_inches())
`;
}

export function allStates(): State[] {
	const out: State[] = [];
	for (const col of COLS)
		for (const row of ROWS)
			for (const wrap of WRAPS)
				for (const height of HEIGHTS)
					for (const aspect of ASPECTS) out.push({ col, row, wrap, height, aspect });
	return out;
}
