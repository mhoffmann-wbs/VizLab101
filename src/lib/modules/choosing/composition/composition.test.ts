// Pins every number the questions and content.{en,de}.md state: captures per month and strategy as the
// grammar engine counts them (months.ts, the hand-built chart), the same numbers from pandas and
// seaborn in .venv (the panel), the four-library 100 % bars, and what the TryThis edits do.
import { describe, expect, it } from 'vitest';
import type { TopLevelSpec } from 'vega-lite';
import { codegen, LIBRARIES } from '#lib/gg/codegen/index.ts';
import { render } from '#lib/gg/render.ts';
import { vegaFigure } from '#lib/gg/vega.ts';
import type { FigSpec } from '#lib/python/figspec.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import {
	KINDS,
	LAYOUTS,
	MONTHS,
	QUESTIONS,
	STRATEGIES,
	YEAR,
	YEAR_TOTAL,
	byMonth,
	share,
	spec
} from './months.ts';

const pct = (v: number) => Math.round(v * 100);

describe('the months', () => {
	it('March to November; the year: 4,499 birds, 2,624 / 1,523 / 352 (58 / 34 / 8 %)', () => {
		expect(MONTHS.map((m) => m.month)).toEqual([3, 4, 5, 6, 7, 8, 9, 10, 11]);
		expect(YEAR_TOTAL).toBe(4499);
		expect(YEAR).toEqual({ 'long-distance': 1523, resident: 352, 'short-distance': 2624 });
		expect(STRATEGIES.map((s) => pct(YEAR[s] / YEAR_TOTAL))).toEqual([34, 8, 58]);
	});

	it('each question: one per kind, a best layout, right months, texts in both languages', () => {
		expect(QUESTIONS.map((q) => q.kind)).toEqual([...KINDS]);
		expect(QUESTIONS.map((q) => q.best).sort()).toEqual([...LAYOUTS].sort());
		for (const q of QUESTIONS) for (const l of ['en', 'de'] as const) expect(q.why[l]).not.toBe('');
	});

	it('busiest: October, 1,394, far ahead; June has 94', () => {
		const sorted = [...MONTHS].sort((a, b) => b.total - a.total);
		expect(sorted[0].month).toBe(10);
		expect(sorted[0].total).toBe(1394);
		expect(QUESTIONS[0].right).toEqual([10]);
		expect(byMonth(6).total).toBe(94);
	});

	it('residents above half only in June (66 %) and July (65 %)', () => {
		const over = MONTHS.filter((m) => share(m, 'resident') > 0.5).map((m) => m.month);
		expect(over).toEqual([6, 7]);
		expect(QUESTIONS[1].right).toEqual(over);
		expect([pct(share(byMonth(6), 'resident')), pct(share(byMonth(7), 'resident'))]).toEqual([
			66, 65
		]);
		expect(share(byMonth(6), 'resident').toFixed(2)).toBe('0.66');
	});

	it('short-distance: September 530 vs April 444; segments start at 414 and 89; shares 56 / 83 %', () => {
		const [apr, sep] = [byMonth(4), byMonth(9)];
		expect([apr.n['short-distance'], sep.n['short-distance']]).toEqual([444, 530]);
		expect(QUESTIONS[2].right).toEqual([9]);
		const below = (m: typeof apr) => m.n['long-distance'] + m.n.resident;
		expect([below(apr), below(sep)]).toEqual([89, 414]);
		expect([pct(share(apr, 'short-distance')), pct(share(sep, 'short-distance'))]).toEqual([
			83, 56
		]);
	});
});

describe('the 100 % bars in four libraries', () => {
	it.each(LIBRARIES)('%s: the snippet is what the grammar engine writes for spec', (lib) => {
		const g = codegen(spec, lib);
		expect(g.ok && g.code).toBe(examples.shares[lib]);
	});

	it('the engine: every month sums to 1; June residents 0.66', () => {
		const bars = render(spec, { style: 'matplotlib' }).panels[0].bars;
		for (const m of MONTHS) {
			const top = Math.max(...bars.filter((b) => b.x === String(m.month)).map((b) => b.y1));
			expect(top).toBeCloseTo(1, 12);
		}
		const june = bars.find((b) => b.x === '6' && b.group === 'resident')!;
		expect((june.y1 - june.y0).toFixed(2)).toBe('0.66');
	});
});

/** Bar rectangles of the seaborn figure's Axes `i`, as [centre x, bottom, height]. */
const PATCHES = (i: number) => String.raw`
import json
print(json.dumps([[float(p.get_x() + p.get_width() / 2), float(p.get_y()), float(p.get_height())] for p in axes[${i}].patches]))`;

describe.skipIf(!hasVenvPython())('the panels, run in .venv', () => {
	it('crosstab prints the counts and totals as months.ts has them', () => {
		const out = runFigures(examples.threeLayouts).stdout;
		for (const m of MONTHS) {
			const row = [m.month, ...STRATEGIES.map((s) => m.n[s]), m.total].join('\\s+');
			expect(out).toMatch(new RegExp(`^${row}\\s*$`, 'm'));
		}
		expect(out).toMatch(/^All\s+1523\s+352\s+2624\s+4499\s*$/m);
	});

	it('three panels as titled; stack, fill and dodge draw the months.ts numbers', () => {
		const { figures } = runFigures(examples.threeLayouts);
		const fs = figures[0].figspec as FigSpec;
		expect(fs.panels.map((p) => p.title)).toEqual([
			'multiple="stack"',
			'multiple="fill"',
			'multiple="dodge"'
		]);
		const code = examples.threeLayouts.replace('plt.show()', '');
		const rects = (i: number) =>
			JSON.parse(
				runSnippet(code + PATCHES(i))
					.trim()
					.split('\n')
					.at(-1)!
			) as number[][];
		// Each month's bars, matched by their x (month j sits at j; dodge puts the three within ±0.4).
		const at = (rs: number[][], j: number) =>
			rs
				.filter((p) => Math.round(p[0]) === j && p[2] > 0)
				.map((p) => [p[1], p[2]])
				.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
		const [stack, fill, dodge] = [rects(0), rects(1), rects(2)];
		MONTHS.forEach((m, j) => {
			// Stacked bottom to top: long-distance, resident, short-distance (as months.ts).
			let base = 0;
			const expected: number[][] = [];
			for (const st of STRATEGIES) {
				if (m.n[st] > 0) expected.push([base, m.n[st]]);
				base += m.n[st];
			}
			expect(at(stack, j)).toEqual(expected);
			at(fill, j).forEach(([y0, h], k) => {
				expect(y0).toBeCloseTo(expected[k][0] / m.total, 12);
				expect(h).toBeCloseTo(expected[k][1] / m.total, 12);
			});
			expect(at(dodge, j).map((p) => p[1])).toEqual(
				STRATEGIES.map((st) => m.n[st])
					.filter((v) => v > 0)
					.sort((a, b) => a - b)
			);
			expect(at(dodge, j).every((p) => p[0] === 0)).toBe(true);
		});
	});

	it('TryThis: crosstab(normalize="index") gives June residents 0.66', () => {
		const code = examples.threeLayouts.replace('margins=True', 'normalize="index"');
		expect(code).not.toBe(examples.threeLayouts);
		const out = runFigures(code).stdout;
		expect(out).toMatch(/^6\s+0\.32\S*\s+0\.65957\S*\s+0\.0106\S*\s*$/m);
	});

	it('TryThis: "layer" as a fourth layout: four panels, the bars all start at zero', () => {
		const code = examples.threeLayouts
			.replace('plt.subplots(3, 1,', 'plt.subplots(4, 1,')
			.replace('["stack", "fill", "dodge"]', '["stack", "fill", "dodge", "layer"]')
			.replace('plt.show()', '');
		expect(code).toContain('"layer"');
		const r = JSON.parse(
			runSnippet(code + PATCHES(3))
				.trim()
				.split('\n')
				.at(-1)!
		) as number[][];
		expect(r).toHaveLength(27);
		expect(r.every((p) => p[1] === 0)).toBe(true);
	});

	it.each(['matplotlib', 'seaborn', 'plotly'] as const)(
		'%s draws nine bars of shares, legend the three strategies',
		(lib) => {
			const fs = runFigures(examples.shares[lib]).figures[0].figspec as FigSpec;
			expect(fs.title).toBe('Captures per month by strategy');
			expect([...(fs.legend?.entries ?? [])].sort()).toEqual([...STRATEGIES]);
			expect(fs.x.categories).toEqual(MONTHS.map((m) => String(m.month)));
			const bars = fs.panels[0].marks.find((m) => m.kind === 'bar')!.bars!;
			for (const m of MONTHS) {
				const top = Math.max(...bars.filter((b) => b[0] === String(m.month)).map((b) => b[2]));
				expect(top).toBeCloseTo(1, 9);
			}
		}
	);

	it('Altair: Vega scales every month to 1; TryThis without stack="normalize" gives counts', async () => {
		const tops = async (code: string) => {
			const f = runFigures(code).figures[0] as { spec: string };
			const v = await vegaFigure(JSON.parse(f.spec) as TopLevelSpec);
			const bars = v.panels[0].marks.find((m) => m.kind === 'bar')!.bars!;
			return MONTHS.map((m) =>
				Math.max(...bars.filter((b) => b[0] === String(m.month)).map((b) => b[2]))
			);
		};
		(await tops(examples.shares.altair)).forEach((t) => expect(t).toBeCloseTo(1, 9));
		const counts = examples.shares.altair.replace('stack="normalize", ', '');
		expect(counts).not.toBe(examples.shares.altair);
		(await tops(counts)).forEach((t, i) => expect(t).toBeCloseTo(MONTHS[i].total, 9));
	});
});
