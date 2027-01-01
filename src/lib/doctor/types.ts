// A Chart Doctor case: a broken chart from the observatory, the faults it has (from the fixed list in
// faults.ts), and the fix as a goal (missions/types.ts): the same chart in each library the fix
// accepts, compared with yours through figspecs. UI-free; doctor.test.ts plays every case in .venv.
import type { Localized } from '#lib/i18n/langs.ts';
import type { Library } from '#lib/gg/codegen/index.ts';
import type { Goal } from '#lib/missions/types.ts';
import type { FaultId } from './faults.ts';

export interface DoctorCase {
	/** Unique and stable (progress is stored under it). */
	id: string;
	/** The library of the broken code and of the solution shown; the reference figure is its. */
	library: Library;
	title: Localized;
	/** Who made the chart and what it claims. Paragraphs separated by a blank line; `code` and **bold**. */
	story: Localized;
	/** Runs after the library's imports, before the broken code and every solution. */
	setup: string;
	/** The code that draws the broken chart, after the imports and `setup`: the editor starts with it. */
	broken: string;
	/** What is wrong with it, from the fixed list. */
	faults: FaultId[];
	/** What the treated chart shows; `solutions` draw it, the mission library's is the reference. */
	fix: Goal;
	/** Shown one at a time during the treatment, from a nudge to nearly the answer. */
	hints: Localized[];
	/** After the fix: what the honest chart shows that the broken one hid. */
	success: Localized;
}
