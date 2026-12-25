// The lesson's figure (the captures per month of the three strategies, as in figure-and-axes) under a
// style sheet, with or without a few rcParams of your own on top, set before or after `plt.subplots`.
// matplotlib reads an rcParam when it makes the artist that needs it: the Figure and the Axes (with
// its spines, grid, colour cycle, ticks and axis labels) are made by `plt.subplots`, a line by
// `ax.plot`, the title by `ax.set_title`, the legend by `ax.legend`. Set after `plt.subplots`, a style
// reaches only the last three. Colours are written as matplotlib's `to_hex` gives them.
// styling-rcparams.test.ts checks the style sheets against `mpl.style.library` and every state of
// the lesson against the figure matplotlib draws.
import { SERIES, XLIM, YLIM } from '../figure-and-axes/anatomy.ts';
import { mplNbins, mplTicks } from '#lib/viz/ticks.ts';

export { SERIES, XLIM, YLIM };

export const STYLES = ['default', 'ggplot', 'fivethirtyeight', 'seaborn-v0_8-whitegrid'] as const;
export type Style = (typeof STYLES)[number];
export const WHENS = ['before', 'after'] as const;
export type When = (typeof WHENS)[number];

/** The figure: matplotlib's default size, in points. */
export const FIGSIZE = [6.4, 4.8] as const;

/** matplotlib's relative font sizes (`font_manager.font_scalings`), as far as the styles use them. */
export const SCALINGS = { medium: 1, large: 1.2, 'x-large': 1.44 } as const;
type Scaled = keyof typeof SCALINGS;

/** The rcParams the lesson shows, with matplotlib's defaults. */
export const DEFAULTS = {
	'figure.facecolor': '#ffffff',
	'figure.subplot.left': 0.125,
	'figure.subplot.right': 0.9,
	'figure.subplot.bottom': 0.11,
	'figure.subplot.top': 0.88,
	'axes.facecolor': '#ffffff',
	'axes.edgecolor': '#000000',
	'axes.linewidth': 0.8,
	'axes.spines.top': true,
	'axes.spines.right': true,
	'axes.grid': false,
	'grid.color': '#b0b0b0',
	'grid.linewidth': 0.8,
	'axes.prop_cycle': ['#1f77b4', '#ff7f0e', '#2ca02c'],
	'font.size': 10,
	'xtick.major.size': 3.5,
	'xtick.color': '#000000',
	'axes.labelsize': 'medium' as Scaled,
	'axes.labelcolor': '#000000',
	'lines.linewidth': 1.5,
	'axes.titlesize': 'large' as Scaled,
	'axes.titlelocation': 'center' as 'center' | 'left',
	'text.color': '#000000',
	'legend.frameon': true
};
export type Rc = typeof DEFAULTS;
export type Key = keyof Rc;
export const KEYS = Object.keys(DEFAULTS) as Key[];

/**
 * What each style sheet changes among those keys (`mpl.style.library[name]`; a style sets `xtick` and
 * `ytick` alike, the lesson names the x one). The colour cycle: the first three colours, one per line.
 */
export const STYLE_RC: Record<Style, Partial<Rc>> = {
	default: {},
	ggplot: {
		'axes.facecolor': '#e5e5e5',
		'axes.edgecolor': '#ffffff',
		'axes.linewidth': 1,
		'axes.grid': true,
		'grid.color': '#ffffff',
		'axes.prop_cycle': ['#e24a33', '#348abd', '#988ed5'],
		'xtick.color': '#555555',
		'axes.labelsize': 'large',
		'axes.labelcolor': '#555555',
		'axes.titlesize': 'x-large'
	},
	fivethirtyeight: {
		'figure.facecolor': '#f0f0f0',
		'figure.subplot.left': 0.08,
		'figure.subplot.right': 0.95,
		'figure.subplot.bottom': 0.07,
		'axes.facecolor': '#f0f0f0',
		'axes.edgecolor': '#f0f0f0',
		'axes.linewidth': 3,
		'axes.grid': true,
		'grid.color': '#cbcbcb',
		'grid.linewidth': 1,
		'axes.prop_cycle': ['#008fd5', '#fc4f30', '#e5ae38'],
		'font.size': 14,
		'xtick.major.size': 0,
		'axes.labelsize': 'large',
		'lines.linewidth': 4,
		'axes.titlesize': 'x-large'
	},
	'seaborn-v0_8-whitegrid': {
		'axes.edgecolor': '#cccccc',
		'axes.linewidth': 1,
		'axes.grid': true,
		'grid.color': '#cccccc',
		'xtick.major.size': 0,
		'xtick.color': '#262626',
		'axes.labelcolor': '#262626',
		'text.color': '#262626',
		'legend.frameon': false
	}
};

/** The legend frame's edge (`legend.edgecolor`, '0.8'), the same in every style here. */
export const LEGEND_EDGE = '#cccccc';

/** Your own rcParams, set after the style: they win where both set a key. */
export const MINE: Partial<Rc> = {
	'axes.spines.top': false,
	'axes.spines.right': false,
	'font.size': 11,
	'lines.linewidth': 2.5,
	'axes.titlelocation': 'left'
};

/** Who makes the artist that reads a key: `plt.subplots` (the Figure and the Axes) or a later call. */
export type Reader = 'plt.subplots' | 'ax.plot' | 'ax.set_title' | 'ax.legend';

/** The rows of the lesson's table: what you see, the keys behind it, who reads them. */
export const ROWS = [
	{
		id: 'figure',
		keys: ['figure.facecolor'],
		reader: 'plt.subplots'
	},
	{
		id: 'position',
		keys: [
			'figure.subplot.left',
			'figure.subplot.right',
			'figure.subplot.bottom',
			'figure.subplot.top'
		],
		reader: 'plt.subplots'
	},
	{ id: 'background', keys: ['axes.facecolor'], reader: 'plt.subplots' },
	{ id: 'edges', keys: ['axes.edgecolor', 'axes.linewidth'], reader: 'plt.subplots' },
	{ id: 'spines', keys: ['axes.spines.top', 'axes.spines.right'], reader: 'plt.subplots' },
	{ id: 'grid', keys: ['axes.grid', 'grid.color', 'grid.linewidth'], reader: 'plt.subplots' },
	{ id: 'cycle', keys: ['axes.prop_cycle'], reader: 'plt.subplots' },
	{ id: 'ticks', keys: ['font.size', 'xtick.major.size', 'xtick.color'], reader: 'plt.subplots' },
	{
		id: 'labels',
		keys: ['axes.labelsize', 'axes.labelcolor', 'font.size'],
		reader: 'plt.subplots'
	},
	{ id: 'width', keys: ['lines.linewidth'], reader: 'ax.plot' },
	{
		id: 'title',
		keys: ['axes.titlesize', 'axes.titlelocation', 'font.size'],
		reader: 'ax.set_title'
	},
	{ id: 'legend', keys: ['legend.frameon', 'font.size'], reader: 'ax.legend' }
] as const satisfies readonly { id: string; keys: readonly Key[]; reader: Reader }[];
export type RowId = (typeof ROWS)[number]['id'];

/** Where a value comes from; `late` is a value the style or your rcParams set after the reader ran. */
export type Source = 'default' | 'style' | 'mine' | 'late';

export interface State {
	style: Style;
	mine: boolean;
	when: When;
	/** rcParams once every line has run, and as each reader found them. */
	rc: Rc;
	at: Record<Reader, Rc>;
	/** Each row: where its value comes from. */
	sources: Record<RowId, Source>;
	/** What the figure ends up with. */
	figure: {
		facecolor: string;
		/** The Axes in points (origin bottom left). */
		axes: { x: number; y: number; width: number; height: number };
		facecolor2: string;
		edgecolor: string;
		spineWidth: number;
		spines: { top: boolean; right: boolean };
		grid: false | { color: string; width: number };
		colors: string[];
		lineWidth: number;
		tick: { size: number; length: number; color: string };
		label: { size: number; color: string };
		title: { size: number; loc: 'center' | 'left'; color: string };
		legend: { frameon: boolean; size: number };
		xticks: number[];
		yticks: number[];
	};
}

const size = (rc: Rc, k: 'axes.labelsize' | 'axes.titlesize') => SCALINGS[rc[k]] * rc['font.size'];

/** The rcParams with the style and, if chosen, your own on top. */
export function rcFor(style: Style, mine: boolean): Rc {
	return { ...DEFAULTS, ...STYLE_RC[style], ...(mine ? MINE : {}) };
}

export function resolve(style: Style, mine: boolean, when: When): State {
	const rc = rcFor(style, mine);
	// Set after plt.subplots, the style and your rcParams reach only the later calls.
	const early = when === 'before' ? rc : DEFAULTS;
	const at: Record<Reader, Rc> = {
		'plt.subplots': early,
		'ax.plot': rc,
		'ax.set_title': rc,
		'ax.legend': rc
	};
	const sourceOf = (k: Key): Source =>
		mine && k in MINE ? 'mine' : k in STYLE_RC[style] ? 'style' : 'default';
	const sources = Object.fromEntries(
		ROWS.map((row) => {
			const own = row.keys.map(sourceOf);
			const src: Source = own.includes('mine')
				? 'mine'
				: own.includes('style')
					? 'style'
					: 'default';
			const late = src !== 'default' && row.reader === 'plt.subplots' && when === 'after';
			return [row.id, late ? 'late' : src];
		})
	) as Record<RowId, Source>;

	const e = at['plt.subplots'];
	const [W, H] = FIGSIZE.map((v) => v * 72);
	const left = e['figure.subplot.left'];
	const bottom = e['figure.subplot.bottom'];
	const axes = {
		x: left * W,
		y: bottom * H,
		width: (e['figure.subplot.right'] - left) * W,
		height: (e['figure.subplot.top'] - bottom) * H
	};
	const tickSize = e['font.size'];
	// How many ticks fit is worked out when the figure is drawn, from the rcParams of that moment
	// (`Axis.get_tick_space`), so it follows the late font size, on the Axes made before.
	const spaceSize = rc['font.size'];
	return {
		style,
		mine,
		when,
		rc,
		at,
		sources,
		figure: {
			facecolor: e['figure.facecolor'],
			axes,
			facecolor2: e['axes.facecolor'],
			edgecolor: e['axes.edgecolor'],
			spineWidth: e['axes.linewidth'],
			spines: { top: e['axes.spines.top'], right: e['axes.spines.right'] },
			grid: e['axes.grid'] ? { color: e['grid.color'], width: e['grid.linewidth'] } : false,
			colors: e['axes.prop_cycle'],
			lineWidth: rc['lines.linewidth'],
			tick: { size: tickSize, length: e['xtick.major.size'], color: e['xtick.color'] },
			label: { size: size(e, 'axes.labelsize'), color: e['axes.labelcolor'] },
			title: {
				size: size(rc, 'axes.titlesize'),
				loc: rc['axes.titlelocation'],
				// The title's Text is made with the Axes, and its colour with it; set_title sets the size.
				color: e['text.color']
			},
			legend: { frameon: rc['legend.frameon'], size: rc['font.size'] },
			xticks: mplTicks(...XLIM, { nbins: mplNbins(axes.width / 72, 'x', spaceSize) }),
			yticks: mplTicks(...YLIM, { nbins: mplNbins(axes.height / 72, 'y', spaceSize) })
		}
	};
}

/** Every state of the lesson. */
export const STATES = STYLES.flatMap((style) =>
	[false, true].flatMap((mine) => WHENS.map((when) => resolve(style, mine, when)))
);

/** A Python literal for an rcParam's value. */
export function pyValue(v: Rc[Key]): string {
	if (typeof v === 'boolean') return v ? 'True' : 'False';
	if (typeof v === 'number') return String(v);
	if (Array.isArray(v)) return `[${v.map((c) => `"${c}"`).join(', ')}]`;
	return `"${v}"`;
}

const PREAMBLE = String.raw`import pandas as pd
import matplotlib as mpl
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
species = pd.read_csv("species.csv")
captures["strategy"] = captures["species"].map(species.set_index("code")["strategy"])
captures["month"] = captures["caught_at"].dt.month
months = captures.groupby(["month", "strategy"]).size().unstack(fill_value=0)`;

/** The lines that set the style and your rcParams. */
function settings(style: Style, mine: boolean): string {
	const lines = [`plt.style.use("${style}")`];
	if (mine) {
		const items = (Object.keys(MINE) as Key[]).map(
			(k) => `    "${k}": ${pyValue(MINE[k] as Rc[Key])},`
		);
		lines.push(['mpl.rcParams.update({', ...items, '})'].join('\n'));
	}
	return lines.join('\n');
}

/** The script for a state: the same lines, with the style set before or after `plt.subplots`. */
export function code(style: Style, mine: boolean, when: When): string {
	const set = settings(style, mine);
	const make = 'fig, ax = plt.subplots(figsize=(6.4, 4.8))';
	return [
		PREAMBLE,
		'',
		when === 'before'
			? `${set}\n${make}`
			: `${make}\n# set after plt.subplots: the Figure and the Axes are made already\n${set}`,
		'for strategy in months.columns:',
		'    ax.plot(months.index, months[strategy], label=strategy)',
		'ax.set_title("Captures per month, 2026")',
		'ax.set_xlabel("month")',
		'ax.set_ylabel("captures")',
		'ax.legend(title="strategy", loc="upper left")',
		'plt.show()'
	].join('\n');
}
