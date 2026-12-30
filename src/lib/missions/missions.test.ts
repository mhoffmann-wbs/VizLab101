// Every mission is playable: each goal's solution in every library it accepts draws one figure that
// reaches that goal (and no other), the start code doesn't reach every goal, and the texts exist in
// both languages. The reference is the solution in the mission's own library, as on the page.
import { beforeAll, describe, expect, it } from 'vitest';
import { langs } from '#lib/i18n/langs.ts';
import { chapters } from '#lib/modules/chapters.ts';
import type { FigSpec } from '#lib/python/figspec.ts';
import { hasVenvPython, runCells, runSnippet, type CellJob } from '#lib/python/testing.ts';
import { accepted, reachedGoals, referenceCode, startCode, type Expected } from './check.ts';
import { figspecsOf } from './figures.ts';
import { missions } from './index.ts';

describe('mission definitions', () => {
	it('have unique ids, known chapters, unique goal ids and a solution in their own library', () => {
		expect(new Set(missions.map((m) => m.id)).size).toBe(missions.length);
		for (const m of missions) {
			expect(
				chapters.some((c) => c.id === m.chapter),
				m.id
			).toBe(true);
			expect(m.id.startsWith(`${m.chapter}-`), m.id).toBe(true);
			expect(m.goals.length, m.id).toBeGreaterThan(0);
			expect(new Set(m.goals.map((g) => g.id)).size, m.id).toBe(m.goals.length);
			expect(m.hints.length, m.id).toBeGreaterThan(0);
			for (const g of m.goals)
				expect(g.solutions[m.library], `${m.id}/${g.id}: a ${m.library} solution`).toBeTruthy();
		}
	});

	it('have every text in every language', () => {
		for (const m of missions) {
			const texts = [m.title, m.story, m.success, ...m.hints, ...m.goals.map((g) => g.label)];
			for (const text of texts) for (const l of langs) expect(text[l]?.trim(), m.id).toBeTruthy();
		}
	});
});

describe.skipIf(!hasVenvPython())('missions in .venv', () => {
	// Vega draws time axes in the viewer's time zone; pandas and the figspecs use UTC.
	process.env.TZ = 'UTC';
	// One Python process for everything: each solution in each library in a fresh namespace, then the
	// start code as the page runs it.
	type Plan = { refs: Record<string, Record<string, number>>; start: number };
	const plans = new Map<string, Plan>();
	let figures: (FigSpec | null)[][] = [];
	let errors: (string | null)[] = [];

	beforeAll(async () => {
		const jobs: CellJob[] = [];
		const add = (job: CellJob) => jobs.push({ ...job, fresh: true, figures: true }) - 1;
		for (const m of missions) {
			const refs: Plan['refs'] = {};
			for (const g of m.goals)
				refs[g.id] = Object.fromEntries(
					accepted(g).map((lib) => [
						lib,
						add({ code: referenceCode(m, g, lib), scope: `ref:${m.id}:${g.id}:${lib}` })
					])
				);
			plans.set(m.id, { refs, start: add({ code: startCode(m), scope: m.id, display: true }) });
		}
		const out = runCells(jobs);
		errors = out.map((o) => (o.ok ? null : o.error));
		figures = await Promise.all(out.map((o) => (o.ok ? figspecsOf(o.figures ?? []) : [])));
	}, 180_000);

	it.each(missions.map((m) => ({ id: m.id, m })))('$id', ({ m }) => {
		const plan = plans.get(m.id)!;
		const figureOf = (i: number, what: string) => {
			expect(errors[i], what).toBeNull();
			expect(figures[i], `${what}: one figure`).toHaveLength(1);
			expect(figures[i][0], `${what}: its figspec`).toBeTruthy();
			return figures[i][0]!;
		};
		const expected: Expected = {};
		for (const g of m.goals)
			expected[g.id] = figureOf(plan.refs[g.id][m.library], `${g.id} (${m.library})`);
		// Each solution, in every library the goal accepts, reaches its goal and no other.
		for (const g of m.goals)
			for (const lib of accepted(g)) {
				const fs = figureOf(plan.refs[g.id][lib], `${g.id} (${lib})`);
				expect(reachedGoals(m.goals, [fs], expected), `${g.id} in ${lib}`).toEqual([g.id]);
			}
		// The start code leaves goals open.
		expect(errors[plan.start], 'start code').toBeNull();
		const reached = reachedGoals(m.goals, figures[plan.start], expected);
		expect(reached.length, 'start code').toBeLessThan(m.goals.length);
	});
});

describe.skipIf(!hasVenvPython())('mission claims', () => {
	it('choosing-first-years: 3,102 first-years, 1,397 adults; both wing medians 72 mm; 25 species', () => {
		const out = runSnippet(String.raw`import pandas as pd
c = pd.read_csv("captures.csv")
print(c["age"].value_counts().to_dict())
print(c.groupby("age")["wing_mm"].median().to_dict())
print(c["species"].nunique())`);
		expect(out.trim().split('\n')).toEqual([
			"{'first-year': 3102, 'adult': 1397}",
			"{'adult': 72.0, 'first-year': 72.0}",
			'25'
		]);
	});
});
