// The lesson's figure: the captures per month of the three strategies (as in figure-and-axes), in a
// figure W × 3.6 in, with the months named on the x axis in one of four ways. Every axis has a
// locator (where the ticks go) and a formatter (what each label says). AutoLocator returns the
// ticks one step past each end of the view too (matplotlib draws only those inside); a FixedFormatter
// hands out its labels by position in that list, so `set_xticklabels` alone starts at the hidden
// tick. ticks-and-formatters.test.ts checks every width and way against matplotlib in .venv.
import { SERIES, XLIM, YLIM } from '../figure-and-axes/anatomy.ts';
import { maxNLocator, mplNbins } from '#lib/viz/ticks.ts';

export { SERIES, XLIM, YLIM };

export const HEIGHT = 3.6;
export const WIDTH = { min: 2.4, max: 9.6, step: 0.4 } as const;
export const WIDTHS = Array.from(
	{ length: Math.round((WIDTH.max - WIDTH.min) / WIDTH.step) + 1 },
	(_, i) => Math.round((WIDTH.min + i * WIDTH.step) * 10) / 10
);
/** The default subplot fractions: the Axes spans 77.5 % of the width and 77 % of the height. */
const AXES = { left: 0.125, right: 0.9, bottom: 0.11, top: 0.88 };

export const MONTHS = [3, 4, 5, 6, 7, 8, 9, 10, 11];
export const NAMES = ['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
const nameOf = (m: number) => NAMES[MONTHS.indexOf(m)] ?? '';

/**
 * Widths of the tick labels in points, DejaVu Sans at 10 pt (measured in matplotlib, pinned in the
 * test): every digit about 6.36 pt, the month names differ.
 */
export const DIGIT = 6.36;
export const NAME_WIDTH: Record<string, number> = {
	Mar: 18.99,
	Apr: 17.37,
	May: 20.79,
	Jun: 15.48,
	Jul: 11.97,
	Aug: 19.53,
	Sep: 18.81,
	Oct: 17.28,
	Nov: 19.53
};
/** An x label's width: a month name, or a whole number. */
export const labelWidth = (s: string) => NAME_WIDTH[s] ?? s.length * DIGIT;

export const WAYS = ['numbers', 'labels', 'ticks', 'formatter'] as const;
export type Way = (typeof WAYS)[number];
export const YFORMATS = ['default', 'comma'] as const;
export type YFormat = (typeof YFORMATS)[number];

/** What each way leaves on the x axis: locator and formatter classes. */
export const CLASSES: Record<Way, { locator: string; formatter: string }> = {
	numbers: { locator: 'AutoLocator', formatter: 'ScalarFormatter' },
	labels: { locator: 'AutoLocator', formatter: 'FixedFormatter' },
	// With a FixedLocator, set_ticklabels builds a FuncFormatter that looks up each tick's label.
	ticks: { locator: 'FixedLocator', formatter: 'FuncFormatter' },
	formatter: { locator: 'AutoLocator', formatter: 'FuncFormatter' }
};
export const Y_CLASSES: Record<YFormat, string> = {
	default: 'ScalarFormatter',
	comma: 'StrMethodFormatter'
};

export interface Tick {
	at: number;
	label: string;
	/** Inside the view, so drawn. */
	shown: boolean;
	/** The label names a month other than the one at the tick. */
	wrong: boolean;
}

export interface State {
	width: number;
	way: Way;
	yformat: YFormat;
	/** The Axes in points. */
	axes: { x: number; y: number; width: number; height: number };
	/** Every tick the locator returns, in order (`ax.get_xticks()`), with its label. */
	xticks: Tick[];
	yticks: { at: number; label: string }[];
	/** Pairs of neighbouring shown x labels that overlap. */
	overlaps: number;
	wrong: number;
	px: (x: number) => number;
	py: (y: number) => number;
}

const commas = (v: number) => Math.round(v).toLocaleString('en-US');

export function state(width: number, way: Way, yformat: YFormat): State {
	const W = width * 72;
	const H = HEIGHT * 72;
	const axes = {
		x: AXES.left * W,
		y: AXES.bottom * H,
		width: (AXES.right - AXES.left) * W,
		height: (AXES.top - AXES.bottom) * H
	};
	const inView = (t: number, [lo, hi]: readonly [number, number]) => {
		const eps = 1e-10 * (hi - lo);
		return t >= lo - eps && t <= hi + eps;
	};
	const auto = maxNLocator(...XLIM, { nbins: mplNbins(axes.width / 72, 'x') });
	const locs = way === 'ticks' ? MONTHS : auto;
	// ScalarFormatter gives every label as many decimals as the finest tick in view needs.
	const decimals = Math.max(
		0,
		...locs.filter((t) => inView(t, XLIM)).map((t) => (String(t).split('.')[1] ?? '').length)
	);
	const label = (t: number, i: number): string => {
		switch (way) {
			case 'numbers':
				return t.toFixed(decimals);
			// FixedFormatter: the i-th label for the i-th tick the locator returned, '' past the end.
			case 'labels':
			case 'ticks':
				return NAMES[i] ?? '';
			case 'formatter':
				return nameOf(t);
		}
	};
	const xticks = locs.map((at, i) => {
		const l = label(at, i);
		const shown = inView(at, XLIM);
		return { at, label: l, shown, wrong: shown && way !== 'numbers' && l !== nameOf(at) };
	});
	const ylocs = maxNLocator(...YLIM, { nbins: mplNbins(axes.height / 72, 'y') });
	const yticks = ylocs
		.filter((t) => inView(t, YLIM))
		.map((at) => ({ at, label: yformat === 'comma' ? commas(at) : String(at) }));
	const px = (x: number) => axes.x + ((x - XLIM[0]) / (XLIM[1] - XLIM[0])) * axes.width;
	const py = (y: number) => axes.y + ((y - YLIM[0]) / (YLIM[1] - YLIM[0])) * axes.height;
	const shown = xticks.filter((t) => t.shown && t.label);
	let overlaps = 0;
	for (let i = 1; i < shown.length; i++) {
		const gap = px(shown[i].at) - px(shown[i - 1].at);
		if (gap < (labelWidth(shown[i].label) + labelWidth(shown[i - 1].label)) / 2) overlaps++;
	}
	return {
		width,
		way,
		yformat,
		axes,
		xticks,
		yticks,
		overlaps,
		wrong: xticks.filter((t) => t.wrong).length,
		px,
		py
	};
}

const PREAMBLE = String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
species = pd.read_csv("species.csv")
captures["strategy"] = captures["species"].map(species.set_index("code")["strategy"])
captures["month"] = captures["caught_at"].dt.month
months = captures.groupby(["month", "strategy"]).size().unstack(fill_value=0)
names = ["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"]`;

const WAY_CODE: Record<Way, string> = {
	numbers: '# the month numbers, as the locator and formatter give them',
	labels: 'ax.set_xticklabels(names)  # labels by position, on whatever ticks there are',
	ticks: 'ax.set_xticks(months.index, labels=names)  # one tick per month, each with its name',
	formatter: String.raw`month_name = dict(zip(months.index, names))
ax.xaxis.set_major_formatter(lambda x, pos: month_name[x] if x in month_name else "")`
};

/** The script for a state. */
export function code(width: number, way: Way, yformat: YFormat): string {
	return [
		PREAMBLE,
		'',
		`fig, ax = plt.subplots(figsize=(${width}, ${HEIGHT}))`,
		'for strategy in months.columns:',
		'    ax.plot(months.index, months[strategy], label=strategy)',
		WAY_CODE[way],
		...(yformat === 'comma' ? ['ax.yaxis.set_major_formatter("{x:,.0f}")'] : []),
		'ax.set_title("Captures per month, 2026")',
		'ax.set_ylabel("captures")',
		'plt.show()'
	].join('\n');
}
