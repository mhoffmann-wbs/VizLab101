// Pins every number content.{en,de}.md and the lesson state: the 265 wings, the counts of every width
// from every start (against NumPy), the dip of each, the RS rounding at 1 mm, the two species, the
// defaults of matplotlib/seaborn (10 bins of 1.9 mm) and Altair (`bin=True`: 2 mm from 58), the
// panels, the honest histogram in four libraries (Altair's bins from headless Vega), and the TryThis
// edits.
import { describe, expect, it } from 'vitest';
import type { TopLevelSpec } from 'vega-lite';
import { vegaFigure } from '#lib/gg/vega.ts';
import type { FigSpec } from '#lib/python/figspec.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import { BIRDS, HEAPING, MAX, MIN, WIDTHS, bins, dip, edges, starts } from './dips.ts';

const pct = (w: number, s: number) => Math.round(dip(bins(w, s)).depth * 100);
const counts = (w: number, s: number) => bins(w, s).map((b) => b.count);

describe('the wings', () => {
	it('265 whitethroats, 112 Lesser and 153 Common, whole millimetres from 59 to 78', () => {
		expect(BIRDS.length).toBe(265);
		expect(BIRDS.filter((b) => b.species === 'LESWH').length).toBe(112);
		expect([MIN, MAX]).toEqual([59, 78]);
		expect(BIRDS.every((b) => Number.isInteger(b.wing))).toBe(true);
	});

	it('Lesser 59–69 mm, Common 67–78: they overlap at 67–69', () => {
		const range = (sp: string) => {
			const w = BIRDS.filter((b) => b.species === sp).map((b) => b.wing);
			return [Math.min(...w), Math.max(...w)];
		};
		expect(range('LESWH')).toEqual([59, 69]);
		expect(range('WHITE')).toEqual([67, 78]);
	});

	it('w starts per width, edges halfway between whole millimetres', () => {
		expect(starts(4)).toEqual([58.5, 57.5, 56.5, 55.5]);
		expect(edges(4, 56.5)).toEqual([56.5, 60.5, 64.5, 68.5, 72.5, 76.5, 80.5]);
		for (const w of WIDTHS)
			for (const s of starts(w)) expect(counts(w, s).reduce((a, b) => a + b)).toBe(265);
	});

	it('1 mm: the tallest bars at 65 (32) and 70 (23), 13 and 15 of them by RS; the dip 70 % at 68', () => {
		const b = bins(1, 58.5);
		const at = (mm: number) => b.find((x) => x.x0 === mm - 0.5)!.count;
		expect([at(65), at(70), at(64), at(66), at(69), at(71)]).toEqual([32, 23, 13, 20, 13, 21]);
		const rs = (mm: number) => BIRDS.filter((x) => x.wing === mm && x.ringer === HEAPING).length;
		expect([rs(65), rs(70)]).toEqual([13, 15]);
		const d = dip(b);
		expect([d.valley!.x0, d.valley!.count, pct(1, 58.5)]).toEqual([67.5, 7, 70]);
	});

	it('the dip per width and start: deep up to 3 mm, the start decides at 4 and 5, none from 6', () => {
		const table = WIDTHS.map((w) => starts(w).map((s) => pct(w, s)));
		expect(table).toEqual([
			[70],
			[61, 55],
			[31, 54, 40],
			[35, 30, 0, 15],
			[0, 0, 19, 0, 0],
			[0, 0, 0, 0, 0, 0],
			[0, 0, 0, 0, 0, 0, 0]
		]);
	});

	it('4 mm from 56.5: 41, 69, 76, 72, one hump; from 58.5: 82, 53, 84', () => {
		expect(counts(4, 56.5)).toEqual([5, 41, 69, 76, 72, 2]);
		expect(counts(4, 58.5)).toEqual([16, 82, 53, 84, 30]);
		expect(counts(5, 56.5)).toEqual([7, 91, 74, 91, 2]);
	});

	it('2 mm from 58.5: the humps 52 at 64.5–66.5 and 44 at 72.5–74.5, the dip 17 at 66.5–68.5', () => {
		const d = dip(bins(2, 58.5));
		expect([d.left!.x0, d.left!.count, d.right!.x0, d.right!.count]).toEqual([64.5, 52, 72.5, 44]);
		expect([d.valley!.x0, d.valley!.count]).toEqual([66.5, 17]);
	});
});

describe.skipIf(!hasVenvPython())('the panels, run in .venv', () => {
	it('prints 265, 59–78, whole, and the four starts of 4 mm', () => {
		const out = runSnippet(examples.numbers);
		expect(out).toContain('265 59.0 78.0 True');
		for (const s of starts(4))
			expect(out).toContain(
				`${s} [${counts(4, s)
					.map((c) => String(c).padStart(2))
					.join(' ')}]`
			);
	});

	it('NumPy agrees with dips.ts for every width and start', () => {
		const out = runSnippet(String.raw`import pandas as pd, numpy as np
captures = pd.read_csv("captures.csv")
wings = captures[captures["species"].isin(["WHITE", "LESWH"])]["wing_mm"]
for w in range(1, 8):
    for i in range(w):
        s = 58.5 - i
        print(w, s, np.histogram(wings, bins=np.arange(s, wings.max() + w, w))[0].tolist())`);
		for (const w of WIDTHS)
			for (const s of starts(w)) expect(out).toContain(`${w} ${s} [${counts(w, s).join(', ')}]`);
	});

	it('the defaults: plt.hist and sns.histplot 10 bins of 1.9 mm from 59, the counts of 2 mm from 58.5', () => {
		const out = runSnippet(String.raw`import pandas as pd, numpy as np
import matplotlib.pyplot as plt, seaborn as sns
captures = pd.read_csv("captures.csv")
wings = captures[captures["species"].isin(["WHITE", "LESWH"])]["wing_mm"]
n, e, _ = plt.hist(wings)
print(len(n), e[0], round(e[1] - e[0], 6), n.astype(int).tolist())
plt.figure()
ax = sns.histplot(wings)
print(len(ax.patches), round(ax.patches[0].get_width(), 6), [int(p.get_height()) for p in ax.patches])`);
		const c = counts(2, 58.5).join(', ');
		expect(out).toContain(`10 59.0 1.9 [${c}]`);
		expect(out).toContain(`10 1.9 [${c}]`);
	});

	it('four starts side by side', () => {
		const fs = runFigures(examples.starts).figures[0].figspec as FigSpec;
		expect(fs.panels.map((p) => p.marks[0].bars!.map((b) => b[2]))).toEqual(
			starts(4).map((s) => counts(4, s).filter((c) => c > 0))
		);
	});

	const TEN = bins(2, 58.5).map((b) => [[b.x0, b.x1], 0, b.count]);

	it.each(['matplotlib', 'seaborn', 'plotly'] as const)(
		'%s: 2 mm bins from 58.5, the same ten bars',
		(lib) => {
			const fs = runFigures(examples.libraries[lib]).figures[0].figspec as FigSpec;
			expect(fs.panels[0].marks[0].bars).toEqual(TEN);
			expect(fs.x.label).toBe('wing_mm (2 mm bins from 58.5)');
		}
	);

	const altair = async (code: string) => {
		const f = runFigures(code).figures[0] as { spec: string };
		const v = await vegaFigure(JSON.parse(f.spec) as TopLevelSpec);
		return v.panels[0].marks[0]
			.bars!.map(([x, , y]) => [x, 0, Math.round(y)] as const)
			.sort((a, b) => (a[0] as number[])[0] - (b[0] as number[])[0]);
	};

	it('Altair: anchor=58.5 gives the same ten bars; bin=True 2 mm from 58 on whole millimetres', async () => {
		expect(await altair(examples.libraries.altair)).toEqual(TEN);
		const code = examples.libraries.altair.replace('bin=alt.Bin(step=2, anchor=58.5)', 'bin=True');
		expect(code).not.toBe(examples.libraries.altair);
		const own = await altair(code);
		expect(own.map((b) => (b[0] as number[])[0])).toEqual([58, 60, 62, 64, 66, 68, 70, 72, 74, 76]);
		// 66–68 holds 66 and 67, 68–70 holds 68 and 69: the dip moves to 68–70 (20 birds)
		expect(own.map((b) => b[2])).toEqual([1, 6, 26, 45, 30, 20, 44, 41, 44, 8]);
	});

	it('TryThis: binwidth=5 in seaborn gives 33, 82, 98, 52: one hump', () => {
		const code = examples.libraries.seaborn.replace('binwidth=2', 'binwidth=5');
		expect(code).not.toBe(examples.libraries.seaborn);
		const fs = runFigures(code).figures[0].figspec as FigSpec;
		expect(fs.panels[0].marks[0].bars!.map((b) => b[2])).toEqual([33, 82, 98, 52]);
	});

	it('TryThis: hue="species", multiple="stack" in seaborn: two species, one bar stack per bin', () => {
		const code = examples.libraries.seaborn.replace(
			'binrange=(58.5, 78.5)',
			'binrange=(58.5, 78.5), hue="species", multiple="stack"'
		);
		expect(code).not.toBe(examples.libraries.seaborn);
		const fs = runFigures(code).figures[0].figspec as FigSpec;
		expect(fs.legend).toMatchObject({ title: 'species', entries: ['WHITE', 'LESWH'] });
		const bars = fs.panels[0].marks[0].bars!;
		const at = (x0: number) => bars.filter((b) => (b[0] as number[])[0] === x0);
		// the dip bin 66.5–68.5 holds both species
		expect(at(66.5).length).toBe(2);
	});
});
