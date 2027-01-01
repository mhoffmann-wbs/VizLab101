// Missions: a short story from the observatory, goals checked against the figures your code draws
// (through their figspec, never their pixels), progressive hints. UI-free; `missions.test.ts` plays
// every mission in .venv.
import type { Localized } from '#lib/i18n/langs.ts';
import type { Library } from '#lib/gg/codegen/index.ts';

/** What of a figure's text a goal checks: the reference's own text, or any text at all. */
export type TextRule = 'same' | 'set';

/**
 * A goal is reached when one figure of your run matches the reference: the figure the solution in
 * the mission's library draws, run after the imports and the mission's `setup` in a fresh namespace
 * (missions/compare.ts says what counts as matching).
 */
export interface Goal {
	id: string;
	label: Localized;
	/**
	 * The same chart in each library the goal accepts (at least the mission's own). The page shows
	 * the mission's library's as the solution; `missions.test.ts` checks that every one of them
	 * reaches the goal, so the rules really accept each library. matplotlib and seaborn draw the
	 * same kind of figure, so a goal that accepts one accepts the other.
	 */
	solutions: Partial<Record<Library, string>>;
	/** The order of the categories on a band axis counts (a goal about sorting). */
	order?: boolean;
	/** Histograms: the same bins, not only the same values counted. */
	bins?: boolean;
	/** Mark kinds the reference doesn't draw are not allowed (a goal about leaving things out). */
	only?: boolean;
	/** Compare the marks' numbers (default); false: their kinds and how many lines and points. */
	numbers?: boolean;
	/** The legend's (and colour bar's) colours count, entry by entry. */
	colors?: boolean;
	/** Which texts count: the title, the axis titles, the legend's title, the notes on the chart. */
	text?: Partial<Record<'title' | 'x' | 'y' | 'legend' | 'notes', TextRule>>;
}

export interface Mission {
	/** Unique and stable (progress is stored under it): '<chapter>-<slug>'. */
	id: string;
	chapter: string;
	/** The library of the starter code and of the solution shown; the reference figure is its. */
	library: Library;
	title: Localized;
	/** Paragraphs separated by a blank line; `code` and **bold** are allowed (see ui/RichText). */
	story: Localized;
	/** Runs after the library's imports, before every solution: the tables the mission reads. */
	setup: string;
	/** The code after the imports and `setup` in the editor when the mission opens: a first look. */
	start: string;
	goals: Goal[];
	/** Shown one at a time, from a nudge to nearly the answer. */
	hints: Localized[];
	success: Localized;
}
