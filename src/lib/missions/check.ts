// Checking your run against a mission's goals. Pure functions, used by the mission page and the tests.
import type { Library } from '#lib/gg/codegen/common.ts';
import type { FigSpec } from '#lib/python/figspec.ts';
import { compareFigspec, type CompareOptions, type Mismatch } from './compare.ts';
import type { Goal, Mission } from './types.ts';

/** The reference figure's figspec per goal id. */
export type Expected = Record<string, FigSpec>;

/** The imports each library's code starts with (the starter code and every solution). */
export const IMPORTS: Record<Library, string> = {
	matplotlib: 'import matplotlib.pyplot as plt',
	seaborn: 'import matplotlib.pyplot as plt\nimport seaborn as sns',
	plotly: 'import plotly.express as px',
	altair: 'import altair as alt'
};

/** How the page names each library. */
export const LIBRARY_NAMES: Record<Library, string> = {
	matplotlib: 'matplotlib',
	seaborn: 'seaborn',
	plotly: 'plotly',
	altair: 'Altair'
};

/** The figspec `library` a library's figures carry: seaborn draws matplotlib figures. */
export const FAMILY: Record<Library, FigSpec['library']> = {
	matplotlib: 'matplotlib',
	seaborn: 'matplotlib',
	plotly: 'plotly',
	altair: 'vegalite'
};

export function optionsOf(goal: Goal): CompareOptions {
	const { order, bins, only, numbers, colors, text } = goal;
	return { order, bins, only, numbers, colors, text };
}

/** The libraries a goal accepts, in the order of its solutions. */
export const accepted = (goal: Goal) => Object.keys(goal.solutions) as Library[];

const program = (lib: Library, setup: string, body: string) =>
	`${IMPORTS[lib]}\n${setup.trim()}\n\n${body.trim()}\n`;

/** The code that draws a goal's figure in `lib` (default: the mission's library), in a fresh namespace. */
export function referenceCode(
	mission: Mission,
	goal: Goal,
	lib: Library = mission.library
): string {
	const solution = goal.solutions[lib];
	if (solution === undefined) throw new Error(`${mission.id}/${goal.id}: no ${lib} solution`);
	return program(lib, mission.setup, solution);
}

/** The code in the editor when the mission opens. */
export function startCode(mission: Mission): string {
	return program(mission.library, mission.setup, mission.start);
}

/** Ids of the goals that one of the run's figures reaches. */
export function reachedGoals(
	goals: Goal[],
	figures: (FigSpec | null)[],
	expected: Expected
): string[] {
	return goals
		.filter((g) => figures.some((fs) => fs && reaches(g, fs, expected[g.id])))
		.map((g) => g.id);
}

function reaches(goal: Goal, fs: FigSpec, reference: FigSpec | undefined): boolean {
	if (!reference) return false;
	if (!accepted(goal).some((lib) => FAMILY[lib] === fs.library)) return false;
	return compareFigspec(fs, reference, optionsOf(goal)) === null;
}

export type Feedback =
	| { kind: 'noFigure' }
	| { kind: 'none' }
	| ({ goal: Goal } & ({ kind: 'library'; accepted: Library[] } | Mismatch));

// How close a mismatch is: only a text wrong, …, a different chart altogether.
const RANK: Record<Mismatch['kind'] | 'library', number> = {
	text: 0,
	colors: 1,
	order: 2,
	values: 3,
	count: 4,
	legend: 5,
	colorbar: 5,
	extra: 6,
	marks: 7,
	categories: 8,
	scale: 9,
	coord: 10,
	panels: 10,
	library: 11
};

/**
 * Why your run reaches none of the open goals: for the figure and goal that come closest, the first
 * rule the figure breaks. Ties go to the first open goal, then to your last figure.
 */
export function feedback(
	openGoals: Goal[],
	figures: (FigSpec | null)[],
	expected: Expected
): Feedback {
	const drawn = figures.filter((f): f is FigSpec => f !== null).reverse();
	if (!drawn.length) return { kind: 'noFigure' };
	let best: { rank: number; f: Feedback } | null = null;
	for (const goal of openGoals) {
		const reference = expected[goal.id];
		if (!reference) continue;
		for (const fs of drawn) {
			const libs = accepted(goal);
			const m = libs.some((lib) => FAMILY[lib] === fs.library)
				? compareFigspec(fs, reference, optionsOf(goal))
				: ({ kind: 'library', accepted: libs } as const);
			if (!m) continue;
			const rank = RANK[m.kind];
			if (!best || rank < best.rank) best = { rank, f: { goal, ...m } };
		}
	}
	return best?.f ?? { kind: 'none' };
}
