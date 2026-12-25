// The lesson's two scripts, line by line: the same two panels (captures per month of long-distance
// and short-distance migrants) written with pyplot, whose functions act on the current Axes, and
// with the Axes objects themselves. `run` replays the first k lines and says what the figure holds:
// which Axes exist, which one is current, and each one's lines, title and y label. The pyplot script
// sets both titles after the second panel, so both land there. pyplot-vs-object.test.ts runs every
// prefix of both scripts in matplotlib and compares.
import type { Strategy } from '#lib/modules/choosing/composition/months.ts';

export const MODES = ['pyplot', 'object'] as const;
export type Mode = (typeof MODES)[number];
export type Side = 'left' | 'right';

export interface AxesState {
	lines: Strategy[];
	title: string;
	ylabel: string;
}

export interface FigureState {
	figure: boolean;
	axes: Partial<Record<Side, AxesState>>;
	/** The current Axes (`plt.gca()` would return it; with none, gca would make one). */
	current: Side | null;
}

export interface Step {
	code: string;
	/** What the line acts on: the figure, the current Axes, or an Axes it names. */
	on: 'figure' | 'current' | Side;
	apply: (s: FigureState) => FigureState;
}

const empty = (): AxesState => ({ lines: [], title: '', ylabel: '' });
const edit = (
	s: FigureState,
	side: Side,
	change: Partial<AxesState> | ((a: AxesState) => Partial<AxesState>)
) => {
	const a = s.axes[side]!;
	return {
		...s,
		axes: { ...s.axes, [side]: { ...a, ...(typeof change === 'function' ? change(a) : change) } }
	};
};
const onCurrent =
	(change: Partial<AxesState> | ((a: AxesState) => Partial<AxesState>)) => (s: FigureState) =>
		edit(s, s.current!, change);
const plot = (strategy: Strategy) => (a: AxesState) => ({ lines: [...a.lines, strategy] });

export const LD = 'Long-distance migrants';
export const SD = 'Short-distance migrants';

export const STEPS: Record<Mode, Step[]> = {
	pyplot: [
		{
			code: 'plt.figure(figsize=(9, 3.5))',
			on: 'figure',
			apply: (s) => ({ ...s, figure: true })
		},
		{
			code: 'plt.subplot(1, 2, 1)',
			on: 'figure',
			apply: (s) => ({ ...s, axes: { ...s.axes, left: empty() }, current: 'left' })
		},
		{
			code: 'plt.plot(months.index, months["long-distance"])',
			on: 'current',
			apply: onCurrent(plot('long-distance'))
		},
		{
			code: 'plt.subplot(1, 2, 2)',
			on: 'figure',
			apply: (s) => ({ ...s, axes: { ...s.axes, right: empty() }, current: 'right' })
		},
		{
			code: 'plt.plot(months.index, months["short-distance"])',
			on: 'current',
			apply: onCurrent(plot('short-distance'))
		},
		{ code: `plt.title("${LD}")`, on: 'current', apply: onCurrent({ title: LD }) },
		{ code: `plt.title("${SD}")`, on: 'current', apply: onCurrent({ title: SD }) },
		{ code: 'plt.ylabel("captures")', on: 'current', apply: onCurrent({ ylabel: 'captures' }) }
	],
	object: [
		{
			code: 'fig, (left, right) = plt.subplots(1, 2, figsize=(9, 3.5))',
			on: 'figure',
			// plt.subplots makes both at once; the last one made is current, as with plt.subplot.
			apply: () => ({ figure: true, axes: { left: empty(), right: empty() }, current: 'right' })
		},
		{
			code: 'left.plot(months.index, months["long-distance"])',
			on: 'left',
			apply: (s) => edit(s, 'left', plot('long-distance'))
		},
		{
			code: 'right.plot(months.index, months["short-distance"])',
			on: 'right',
			apply: (s) => edit(s, 'right', plot('short-distance'))
		},
		{ code: `left.set_title("${LD}")`, on: 'left', apply: (s) => edit(s, 'left', { title: LD }) },
		{
			code: `right.set_title("${SD}")`,
			on: 'right',
			apply: (s) => edit(s, 'right', { title: SD })
		},
		{
			code: 'left.set_ylabel("captures")',
			on: 'left',
			apply: (s) => edit(s, 'left', { ylabel: 'captures' })
		}
	]
};

export const START: FigureState = { figure: false, axes: {}, current: null };

/** The figure after the first k lines of a script. */
export function run(mode: Mode, k: number): FigureState {
	return STEPS[mode].slice(0, k).reduce((s, step) => step.apply(s), START);
}

/** The Axes a line acts on, given the state before it (pyplot: whichever is current). */
export function target(mode: Mode, k: number): 'figure' | Side {
	const step = STEPS[mode][k];
	return step.on === 'current' ? run(mode, k).current! : step.on;
}

/** pyplot's functions and the Axes methods they call on the current Axes. */
export const PAIRS: [string, string][] = [
	['plt.plot', 'ax.plot'],
	['plt.title', 'ax.set_title'],
	['plt.xlabel', 'ax.set_xlabel'],
	['plt.ylabel', 'ax.set_ylabel'],
	['plt.xlim', 'ax.set_xlim'],
	['plt.xticks', 'ax.set_xticks'],
	['plt.legend', 'ax.legend']
];
