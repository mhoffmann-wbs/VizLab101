// Captures per net, drawn the way matplotlib draws it when every bar gets its own `label`: a colour per
// bar from the default cycle (tab10, so N11 and N12 repeat N01 and N02), a legend that repeats the x
// labels, a grid on both axes, a frame on four sides. Six steps remove one kind of clutter each, and
// `inventory` counts what is left besides the bars. declutter.test.ts pins the counts against the
// figure matplotlib draws in .venv.
import { counts } from '../../perception/encoding-ranking/experiment.ts';
import { TAB10 } from '#lib/viz/palettes.ts';
import { mplAxis } from '#lib/viz/scales.ts';

export const NETS = counts.map((c) => c.net);
export const PER_NET = counts;
export const TOTAL = counts.reduce((a, c) => a + c.n, 0);
export const TOP = counts.reduce((a, c) => (c.n > a.n ? c : a));

/** The y axis matplotlib gives bars from 0 to the largest count (bars stick to 0). */
export const Y = mplAxis([0, TOP.n], { sticky: [0] });

/** The colour each bar gets from matplotlib's default cycle, one `ax.bar` call per net. */
export const CYCLE_COLOR: Record<string, string> = Object.fromEntries(
	NETS.map((n, i) => [n, TAB10[i % TAB10.length]])
);
/** One colour for all: the first bar's (tab10 blue, "C0"). */
export const ONE_COLOR = TAB10[0];

export const STEPS = ['frame', 'grid', 'legend', 'colour', 'ticks', 'yaxis'] as const;
export type Step = (typeof STEPS)[number];
/** Which steps are done (clutter removed). */
export type Done = Record<Step, boolean>;

export const NONE_DONE: Done = Object.fromEntries(STEPS.map((s) => [s, false])) as Done;
export const ALL_DONE: Done = Object.fromEntries(STEPS.map((s) => [s, true])) as Done;

export interface Inventory {
	/** Top and right spine. */
	frame: number;
	/** Grid lines: one per y tick and, with `ax.grid(True)`, one per x tick too. */
	grid: number;
	/** Legend: its box, its title, a swatch and a label per net. */
	legend: number;
	/** Tick marks on both axes (on x only once the y axis is gone). */
	ticks: number;
	/** The y axis (its line, tick labels and title), or the numbers on the bars that replace it. */
	values: number;
	/** The x axis: its line, the net names and its title. */
	xaxis: number;
	/** Distinct bar colours. */
	colours: number;
}

export function inventory(done: Done): Inventory {
	const yTicks = Y.ticks.length;
	const nets = NETS.length;
	return {
		frame: done.frame ? 0 : 2,
		grid: done.grid ? 0 : yTicks + nets,
		legend: done.legend ? 0 : 2 + 2 * nets,
		ticks: done.ticks ? 0 : nets + (done.yaxis ? 0 : yTicks),
		values: done.yaxis ? nets : 2 + yTicks,
		xaxis: 2 + nets,
		colours: done.colour ? 1 : new Set(Object.values(CYCLE_COLOR)).size
	};
}

/** Everything on the chart besides the bars (colours not counted: they sit on the bars). */
export const elements = (inv: Inventory) =>
	inv.frame + inv.grid + inv.legend + inv.ticks + inv.values + inv.xaxis;
