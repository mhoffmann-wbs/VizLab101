// Pins what content.{en,de}.md says about wing_mm and mass_g (describe numbers, bins, the two groups,
// the 192 g robin, the 8.2 mm wing) against describe.ts and against pandas / matplotlib in .venv.
import { describe as group, expect, it } from 'vitest';
import { skerryholm } from '#lib/data/index.ts';
import { DECIMAL_SLIPS, SWAPPED } from '#lib/data/skerryholm.ts';
import type { FigSpec } from '#lib/python/figspec.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import { PANDAS_BINS, bins, describe, values } from './describe.ts';

const r1 = (v: number) => Math.round(v * 10) / 10;
const captures = skerryholm.find((t) => t.name === 'captures')!;
const col = (n: string) => captures.columns.findIndex((c) => c.name === n);
const thrushes = new Set(
	skerryholm
		.find((t) => t.name === 'species')!
		.rows.filter((r) => r[3] === 'Turdidae')
		.map((r) => r[0])
);
const row = (pred: (r: (typeof captures.rows)[number]) => boolean) => captures.rows.find(pred)!;

group('the numbers the text quotes', () => {
	it('wing_mm: 4,499 birds, mean 77.9, quartiles 64 / 72 / 83, min 8.2, max 153', () => {
		const d = describe(values.wing_mm);
		expect([d.count, r1(d.mean), d.q1, d.median, d.q3, d.min, d.max]).toEqual([
			4499, 77.9, 64, 72, 83, 8.2, 153
		]);
	});

	it('wing_mm in 10 bins: the gap bin 95.1–109.6 holds 33; tallest 1,753; the first bin 1 bird', () => {
		const b = bins(values.wing_mm, 10);
		expect([r1(b[6].x0), r1(b[6].x1), b[6].count]).toEqual([95.1, 109.6, 33]);
		expect(Math.max(...b.map((x) => x.count))).toBe(1753);
		expect(b[0].count).toBe(1);
	});

	it('wing_mm in 30 bins: 104.7–109.6 holds 5', () => {
		const b = bins(values.wing_mm, 30).find((x) => r1(x.x0) === 104.7)!;
		expect([r1(b.x1), b.count]).toEqual([109.6, 5]);
	});

	it('the groups: thrushes 108–153 mm, all others (bar the swapped bird) 45–102 mm, all thrushes above q3', () => {
		const wings = (pick: boolean) =>
			captures.rows
				.filter(
					(r) => thrushes.has(r[col('species')]) === pick && (r[col('wing_mm')] as number) > 20
				)
				.map((r) => r[col('wing_mm')] as number);
		expect([Math.min(...wings(true)), Math.max(...wings(true))]).toEqual([108, 153]);
		expect([Math.min(...wings(false)), Math.max(...wings(false))]).toEqual([45, 102]);
		expect(Math.min(...wings(true))).toBeGreaterThan(describe(values.wing_mm).q3);
	});

	it('mass_g: mean 25.5, median 16.9, max 192; 10 bins put 3,527 in 4.8–23.5', () => {
		const d = describe(values.mass_g);
		expect([r1(d.mean), d.median, d.max, d.min]).toEqual([25.5, 16.9, 192, 4.8]);
		const b = bins(values.mass_g, 10)[0];
		expect([b.x0, r1(b.x1), b.count]).toEqual([4.8, 23.5, 3527]);
	});

	it('the 192 g bird is a decimal slip on a robin, heavier than any fieldfare', () => {
		const robin = row((r) => r[col('mass_g')] === 192);
		expect(robin[col('species')]).toBe('ROBIN');
		expect(DECIMAL_SLIPS).toContain(robin[col('capture_id')]);
		const field = captures.rows
			.filter((r) => r[col('species')] === 'FIELD')
			.map((r) => r[col('mass_g')] as number);
		expect(Math.max(...field)).toBeLessThan(192);
		// "The bars end before 140 g": the next heaviest bird.
		expect(Math.max(...values.mass_g.filter((m) => m < 192))).toBeLessThan(140);
	});

	it('the 8.2 mm wing is the swapped willow warbler, 63 g', () => {
		const bird = row((r) => r[col('wing_mm')] === 8.2);
		expect([bird[col('capture_id')], bird[col('species')], bird[col('mass_g')]]).toEqual([
			SWAPPED,
			'WILWA',
			63
		]);
	});
});

group.skipIf(!hasVenvPython())('the code, run in .venv', () => {
	it('describe() prints the numbers; hist draws 10 bins per column with the same counts', () => {
		const { stdout, figures } = runFigures(examples.firstLook);
		expect(stdout).toMatch(/mean\s+77\.9\s+25\.5/);
		expect(stdout).toMatch(/50%\s+72\.0\s+16\.9/);
		expect(stdout).toMatch(/max\s+153\.0\s+192\.0/);
		const fs = figures[0].figspec as FigSpec;
		expect(fs.panels.map((p) => p.title)).toEqual(['wing_mm', 'mass_g']);
		fs.panels.forEach((p, i) => {
			const col = (['wing_mm', 'mass_g'] as const)[i];
			// figspec leaves out empty bins (matplotlib draws no patch of height 0 there).
			const want = bins(values[col], PANDAS_BINS).filter((b) => b.count > 0);
			const got = p.marks.find((m) => m.kind === 'bar')!.bars!;
			expect(got.map((b) => b[2])).toEqual(want.map((b) => b.count));
			got.forEach((b, j) => expect((b[0] as [number, number])[0]).toBeCloseTo(want[j].x0, 9));
		});
	});

	it('pandas: DataFrame.hist defaults to 10 bins; describe agrees with describe.ts', () => {
		const out = runSnippet(String.raw`import inspect, json, pandas as pd
print(inspect.signature(pd.DataFrame.hist).parameters["bins"].default)
c = pd.read_csv("captures.csv")
print(json.dumps({k: c[k].describe().tolist() for k in ["wing_mm", "mass_g"]}))`);
		const [bins10, json] = out.trim().split('\n');
		expect(Number(bins10)).toBe(PANDAS_BINS);
		const py = JSON.parse(json) as Record<'wing_mm' | 'mass_g', number[]>;
		for (const k of ['wing_mm', 'mass_g'] as const) {
			const d = describe(values[k]);
			[d.count, d.mean, d.std, d.min, d.q1, d.median, d.q3, d.max].forEach((v, i) =>
				expect(v).toBeCloseTo(py[k][i], 9)
			);
		}
	});

	it('TryThis: bins=60 gives the 192 g robin its own bar at the right edge', () => {
		const fs = runFigures(examples.firstLook.replace('bins=10', 'bins=60')).figures[0]
			.figspec as FigSpec;
		const mass = fs.panels[1].marks.find((m) => m.kind === 'bar')!.bars!;
		// Empty bins are left out: the last bar is the robin alone, and the bar before it ends 18
		// bins earlier (bin width (192 − 4.8) / 60 = 3.12 g).
		const [last, before] = [mass.at(-1)!, mass.at(-2)!];
		expect(last[2]).toBe(1);
		expect((last[0] as [number, number])[1]).toBeCloseTo(192, 9);
		const width = (192 - 4.8) / 60;
		expect(
			((last[0] as [number, number])[0] - (before[0] as [number, number])[1]) / width
		).toBeCloseTo(18, 6);
	});

	it('TryThis: nsmallest(1, "wing_mm") is a willow warbler with 63 g', () => {
		const out = runSnippet(String.raw`import pandas as pd
c = pd.read_csv("captures.csv")
r = c.nsmallest(1, "wing_mm").iloc[0]
print(r["species"], r["wing_mm"], r["mass_g"])`);
		expect(out.trim()).toBe('WILWA 8.2 63.0');
	});
});
