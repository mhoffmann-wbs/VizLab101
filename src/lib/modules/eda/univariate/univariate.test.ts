// Pins every number the lesson and content.{en,de}.md state: the bins against seaborn's histplot, the
// species medians and their order against pandas, the flagged rows for each threshold the text names,
// and the notebook page and its TryThis changes in .venv.
import { describe, expect, it } from 'vitest';
import { DECIMAL_SLIPS, SWAPPED } from '#lib/data/skerryholm.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import { mean, median } from '#lib/viz/stats.ts';
import examples from './examples.ts';
import {
	BIRDS,
	COLUMNS,
	ERRORS,
	MEDIANS,
	THRUSHES,
	bins,
	flagged,
	order,
	ratio,
	values,
	type Column
} from './columns.ts';

const ids = (col: Column, k: number) => flagged(col, k).map((b) => b.id);
const clean = (col: Column) => BIRDS.filter((b) => !ERRORS[col].includes(b.id));
const ratios = (col: Column) => clean(col).map((b) => ratio(b, col));
const isThrush = (b: (typeof BIRDS)[number]) => THRUSHES.includes(b.species);

describe('the columns', () => {
	it('4,499 birds of 25 species; the errors are the generator’s', () => {
		expect(BIRDS).toHaveLength(4499);
		expect(MEDIANS.mass_g.size).toBe(25);
		expect(ERRORS.mass_g).toEqual([...DECIMAL_SLIPS, SWAPPED].sort((a, b) => a - b));
		expect(ERRORS.mass_g).toEqual([538, 1336, 1706, 2278, 3337]);
		expect(ERRORS.wing_mm).toEqual([1706]);
	});

	it('wing: mean 77.9 above the median 72; a gap from 102 mm (wheatear) to 108 mm (redwing)', () => {
		expect(mean(values('wing_mm'))).toBeCloseTo(77.87, 2);
		expect(median(values('wing_mm'))).toBe(72);
		const small = clean('wing_mm').filter((b) => !isThrush(b));
		const big = BIRDS.filter(isThrush);
		const top = small.reduce((a, b) => (b.wing_mm > a.wing_mm ? b : a));
		const bottom = big.reduce((a, b) => (b.wing_mm < a.wing_mm ? b : a));
		expect([top.wing_mm, top.species]).toEqual([102, 'WHEAT']);
		expect([bottom.wing_mm, bottom.species]).toEqual([108, 'REDWI']);
	});

	it('wing: each species a narrow band, at most 20 mm wide (blackbird 120–140)', () => {
		const range = (sp: string) => {
			const xs = clean('wing_mm')
				.filter((b) => b.species === sp)
				.map((b) => b.wing_mm);
			return [Math.min(...xs), Math.max(...xs)];
		};
		const widths = [...MEDIANS.wing_mm.keys()].map((sp) => range(sp)[1] - range(sp)[0]);
		expect(Math.max(...widths)).toBe(20);
		expect(range('BLABI')).toEqual([120, 140]);
		// Species medians from the wren's 48 mm to the fieldfare's 145.
		expect(order('wing_mm')[0]).toBe('Wren');
		expect(order('wing_mm').at(-1)).toBe('Fieldfare');
		expect([MEDIANS.wing_mm.get('WREN'), MEDIANS.wing_mm.get('FIELD')]).toEqual([48, 145]);
	});

	it('mass: mean 25.5 against a median of 16.9; the real birds end at 31.8 g and start again at 53.1 g', () => {
		expect(mean(values('mass_g'))).toBeCloseTo(25.52, 2);
		expect(median(values('mass_g'))).toBe(16.9);
		const small = clean('mass_g').filter((b) => !isThrush(b));
		const big = BIRDS.filter(isThrush);
		expect(Math.max(...small.map((b) => b.mass_g))).toBe(31.8);
		expect(Math.min(...big.map((b) => b.mass_g))).toBe(53.1);
		expect(Math.max(...big.map((b) => b.mass_g))).toBe(125.4);
	});

	it('the groups differ by a factor: goldcrest 5.9 g / fieldfare 104.1 g (about 18×), wings 54 / 145 mm (under 3×)', () => {
		const [g, f] = [MEDIANS.mass_g.get('GOLDC')!, MEDIANS.mass_g.get('FIELD')!];
		expect([g, f]).toEqual([5.9, 104.1]);
		expect(Math.round(f / g)).toBe(18);
		const [gw, fw] = [MEDIANS.wing_mm.get('GOLDC')!, MEDIANS.wing_mm.get('FIELD')!];
		expect([gw, fw]).toEqual([54, 145]);
		expect(fw / gw).toBeLessThan(3);
		expect(MEDIANS.mass_g.size).toBe(25);
	});

	it('where the five hide: two at 63 g among the redwings (53.1–80.4), 126 and 131 just above the heaviest fieldfare, 192 alone', () => {
		const err = BIRDS.filter((b) => ERRORS.mass_g.includes(b.id)).map((b) => b.mass_g);
		expect(err.sort((a, b) => a - b)).toEqual([63, 63, 126, 131, 192]);
		const redwings = BIRDS.filter((b) => b.species === 'REDWI').map((b) => b.mass_g);
		expect([Math.min(...redwings), Math.max(...redwings)]).toEqual([53.1, 80.4]);
	});

	it('the histograms: mass 131 bins of 1.43 g (the 192 g bar one bird tall), on log 39 bins with 5 empty from 31.8 to 51.1 g', () => {
		const lin = bins('mass_g', 'linear');
		expect(lin).toHaveLength(131);
		expect(lin[0].x1 - lin[0].x0).toBeCloseTo(1.429, 3);
		expect(lin.at(-1)!.count).toBe(1);
		const lg = bins('mass_g', 'log');
		expect(lg).toHaveLength(39);
		const empty = lg.map((b, i) => (b.count ? -1 : i)).filter((i) => i >= 0);
		expect(empty).toEqual([20, 21, 22, 23, 24, 35, 36, 37]);
		expect(lg[20].x0).toBeCloseTo(31.83, 2);
		expect(lg[24].x1).toBeCloseTo(51.07, 2);
		expect(bins('wing_mm', 'linear')).toHaveLength(63);
	});

	it('flagging: real masses lie within 0.77–1.29× their median, the errors at 6.6–10.9×; any k from 1.3 to 6.6 flags the same five', () => {
		expect(Math.min(...ratios('mass_g'))).toBeCloseTo(0.77, 2);
		expect(Math.max(...ratios('mass_g'))).toBeCloseTo(1.29, 2);
		const err = BIRDS.filter((b) => ERRORS.mass_g.includes(b.id)).map((b) => ratio(b, 'mass_g'));
		expect(Math.min(...err)).toBeCloseTo(6.63, 2);
		expect(Math.max(...err)).toBeCloseTo(10.92, 2);
		for (const k of [1.3, 2, 4, 6.6]) expect(ids('mass_g', k)).toEqual(ERRORS.mass_g);
		expect(ids('mass_g', 1.2)).toHaveLength(97);
		expect(ids('mass_g', 1.25)).toHaveLength(27);
		expect(ids('mass_g', 6.7)).toEqual([538, 1336, 2278, 3337]);
	});

	it('flagging: real wings lie within 0.90–1.11×, the swapped one at 0.12×', () => {
		expect(Math.min(...ratios('wing_mm'))).toBeCloseTo(0.9, 2);
		expect(Math.max(...ratios('wing_mm'))).toBeCloseTo(1.11, 2);
		const swapped = BIRDS.find((b) => b.id === SWAPPED)!;
		expect(ratio(swapped, 'wing_mm')).toBeCloseTo(0.12, 2);
		for (const k of [1.2, 2, 8]) expect(ids('wing_mm', k)).toEqual([SWAPPED]);
		expect(ids('wing_mm', 1.1).length).toBeGreaterThan(1);
	});
});

describe.skipIf(!hasVenvPython())('against seaborn and pandas in .venv', () => {
	it('the bins are seaborn histplot’s (linear and log_scale=True), the medians and order pandas’', () => {
		const out = runSnippet(`import json
import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt
captures = pd.read_csv("captures.csv")
species = pd.read_csv("species.csv")
captures = captures.merge(species[["code", "name"]], left_on="species", right_on="code")
out = {}
for col in ["wing_mm", "mass_g"]:
    for log in [False, True]:
        ax = sns.histplot(captures, x=col, log_scale=log)
        ps = ax.patches
        x0 = [p.get_x() for p in ps]
        x1 = [p.get_x() + p.get_width() for p in ps]
        out[f"{col} {log}"] = [x0, x1, [p.get_height() for p in ps]]
        plt.close("all")
    out[f"{col} medians"] = captures.groupby("species")[col].median().to_dict()
    out[f"{col} order"] = list(captures.groupby("name")[col].median().sort_values(kind="stable").index)
print(json.dumps(out, default=float))`);
		const py = JSON.parse(out);
		for (const col of COLUMNS) {
			for (const scale of ['linear', 'log'] as const) {
				const [x0, x1, n] = py[`${col} ${scale === 'log' ? 'True' : 'False'}`];
				const ours = bins(col, scale);
				expect(ours.map((b) => b.count)).toEqual(n);
				// On a log axis too, seaborn's patches are in data units.
				ours.forEach((b, i) => {
					expect(b.x0).toBeCloseTo(x0[i], 9);
					expect(b.x1).toBeCloseTo(x1[i], 9);
				});
			}
			expect(Object.fromEntries(MEDIANS[col])).toEqual(py[`${col} medians`]);
			expect(order(col)).toEqual(py[`${col} order`]);
		}
	});

	it('the notebook page: the numbers, the five suspects, two panels', () => {
		const { stdout, figures } = runFigures(examples.column);
		expect(stdout).toMatch(/mean\s+25\.52\nmedian\s+16\.90\nskew\s+1\.88/);
		const rows = stdout.split('\n').filter((l) => /^\s+\d+\s+[A-Z]/.test(l));
		expect(rows.map((l) => Number(l.trim().split(/\s+/)[0]))).toEqual(ERRORS.mass_g);
		expect(stdout).toMatch(/538\s+Robin\s+73\.0\s+192\.0\s+10\.55/);
		expect(stdout).toMatch(/1706\s+Willow Warbler\s+8\.2\s+63\.0\s+6\.63/);
		expect(figures).toHaveLength(1);
		const fs = figures[0].figspec!;
		expect(fs.panels.map((p) => [p.title, p.marks.map((m) => m.kind)])).toEqual([
			['The whole column', ['bar']],
			['One row per species', ['point']]
		]);
		// 39 bins, 8 of them empty (figspec leaves those out).
		expect(fs.panels[0].marks[0].bars).toHaveLength(31);
		expect(fs.panels[1].y?.categories).toEqual(order('mass_g'));
	});

	it('the TryThis changes: wing_mm flags only the swapped bird; k = 1.2 flags 97; without log the 192 g bar is one bird tall', () => {
		const wing = runSnippet(
			examples.column.replace('col = "mass_g"', 'col = "wing_mm"').split('\norder =')[0]
		);
		expect(wing).toMatch(/mean\s+77\.87\nmedian\s+72\.00\nskew\s+1\.17/);
		expect(wing).toMatch(/1706\s+Willow Warbler\s+8\.2\s+63\.0\s+0\.12/);
		expect(wing.split('\n').filter((l) => /^\s+\d+\s+[A-Z]/.test(l))).toHaveLength(1);

		const loose = runSnippet(
			`${examples.column.replace('k = 2', 'k = 1.2').split('\norder =')[0]}\nprint(len(suspects))`
		);
		expect(loose.trim().split('\n').at(-1)).toBe('97');

		const { figures } = runFigures(
			examples.column.replace(
				'sns.histplot(captures, x=col, log_scale=True',
				'sns.histplot(captures, x=col'
			)
		);
		// [[x0, x1], y0, y1] per bar; empty bins left out.
		const bars = figures[0].figspec!.panels[0].marks[0].bars! as [
			[number, number],
			number,
			number
		][];
		expect(bars.length).toBeLessThan(131);
		const last = bars.reduce((a, b) => (b[0][1] > a[0][1] ? b : a));
		expect(last[0][1]).toBeCloseTo(192, 6);
		expect(last[2]).toBe(1);
	});
});
