// The two steps of a case, as pure functions for the page and the tests.
// 1. Diagnosis: the faults you ticked against the case's.
// 2. Treatment: a run is fixed when one of its figures matches the reference (missions/compare.ts,
//    with the fix goal's options) and trips no detector of the fault list (faults.ts). Otherwise the
//    feedback names a fault still there, or the closest mismatch with the reference.
import type { Library } from '#lib/gg/codegen/common.ts';
import { feedback, IMPORTS, reachedGoals, type Feedback } from '#lib/missions/check.ts';
import type { FigSpec } from '#lib/python/figspec.ts';
import { detected, FAULT_IDS, type FaultId } from './faults.ts';
import type { DoctorCase } from './types.ts';

const program = (lib: Library, setup: string, body: string) =>
	`${IMPORTS[lib]}\n${setup.trim()}\n\n${body.trim()}\n`;

/** The code in the editor when the case opens: the broken chart. */
export const brokenCode = (c: DoctorCase) => program(c.library, c.setup, c.broken);

/** The code that draws the treated chart in `lib` (default: the case's library). */
export function fixCode(c: DoctorCase, lib: Library = c.library): string {
	const solution = c.fix.solutions[lib];
	if (solution === undefined) throw new Error(`${c.id}: no ${lib} solution`);
	return program(lib, c.setup, solution);
}

export interface Diagnosis {
	found: FaultId[];
	missed: FaultId[];
	/** Ticked, but not a fault of this chart. */
	wrong: FaultId[];
	complete: boolean;
}

export function diagnose(c: DoctorCase, ticked: FaultId[]): Diagnosis {
	const found = FAULT_IDS.filter((f) => c.faults.includes(f) && ticked.includes(f));
	const missed = FAULT_IDS.filter((f) => c.faults.includes(f) && !ticked.includes(f));
	const wrong = FAULT_IDS.filter((f) => !c.faults.includes(f) && ticked.includes(f));
	return { found, missed, wrong, complete: !missed.length && !wrong.length };
}

export type Treatment =
	{ kind: 'fixed' } | { kind: 'fault'; fault: FaultId } | { kind: 'mismatch'; feedback: Feedback };

export function treat(c: DoctorCase, figures: (FigSpec | null)[], reference: FigSpec): Treatment {
	const expected = { [c.fix.id]: reference };
	const drawn = figures.filter((f): f is FigSpec => f !== null);
	const matching = drawn.filter((fs) => reachedGoals([c.fix], [fs], expected).length);
	if (matching.some((fs) => !detected(fs).length)) return { kind: 'fixed' };
	// The case's own faults first, then any other the figure has picked up on the way.
	const fault = (fs: FigSpec) => {
		const d = detected(fs);
		return d.find((f) => c.faults.includes(f)) ?? d[0];
	};
	// The right numbers with a fault left; or no match, and your last chart still has a fault of the case.
	if (matching.length) return { kind: 'fault', fault: fault(matching[matching.length - 1]) };
	const last = drawn[drawn.length - 1];
	const left = last && detected(last).find((f) => c.faults.includes(f));
	if (left) return { kind: 'fault', fault: left };
	return { kind: 'mismatch', feedback: feedback([c.fix], figures, expected) };
}
