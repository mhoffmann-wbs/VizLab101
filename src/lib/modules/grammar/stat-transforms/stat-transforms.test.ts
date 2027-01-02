// Pins every number content.{en,de}.md and the lesson state: the 421 goldcrests, the counts and means
// per hour, the fitted line and the y axis it gets alone, the matplotlib snippet's printout, what
// each TryThis edit gives (median, two-hour bins, loess, plotly without histfunc), that the panels'
// code is what the grammar engine writes (seaborn refuses the mean per bin, plotly the fit), and all
// four stats crosschecked in .venv.
import { describe, expect, it } from 'vitest';
import type { TopLevelSpec } from 'vega-lite';
import { codegen, LIBRARIES } from '#lib/gg/codegen/index.ts';
import { crosscheck } from '#lib/gg/crosscheck.ts';
import { linearFit, render, rowsOf } from '#lib/gg/render.ts';
import { vegaFigure } from '#lib/gg/vega.ts';
import { docMembers, usedMembers } from '#lib/docs/index.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import meta from './meta.ts';
import { STATS, specOf } from './stats.ts';
import { FAT_BARS, FEW, FULL_AT, MIN_OPACITY, opacityOf } from './fat.ts';

const birds = rowsOf(specOf('none')).map((r) => ({
	hour: r.hour as number,
	mass: r.mass_g as number
}));
const bars = (stat: 'count' | 'mean') =>
	render(specOf(stat)).panels[0].bars.map((b) => [(b.x as number[])[0], b.y1] as [number, number]);
const round = (v: number, d: number) => Math.round(v * 10 ** d) / 10 ** d;

describe('the goldcrests', () => {
	it('421 birds, caught from 3.83 to 16.52 h, weighed to 0.1 g; they scatter by 0.46 g', () => {
		expect(birds).toHaveLength(421);
		const hours = birds.map((b) => b.hour);
		expect([Math.min(...hours), Math.max(...hours)].map((v) => round(v, 2))).toEqual([3.83, 16.52]);
		expect(birds.every((b) => Math.abs(b.mass * 10 - Math.round(b.mass * 10)) < 1e-9)).toBe(true);
		const m = birds.reduce((a, b) => a + b.mass, 0) / birds.length;
		const sd = Math.sqrt(birds.reduce((a, b) => a + (b.mass - m) ** 2, 0) / (birds.length - 1));
		expect(round(sd, 2)).toBe(0.46);
	});
});

describe('the stats, as the lesson shows them', () => {
	it('bin + count: 14 one-hour bins, 85 birds between 7 and 8, most between 6 and 9', () => {
		const c = bars('count');
		expect(c).toHaveLength(14);
		expect(c.map((b) => b[0])).toEqual([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);
		expect(c.map((b) => b[1])).toEqual([1, 12, 29, 60, 85, 73, 52, 30, 24, 21, 17, 9, 7, 1]);
		expect(60 + 85 + 73).toBeGreaterThan(421 / 2);
	});

	it('bin + mean: 5.67 g at 4, 6.31 g at 14; one bird at 3 and at 16, seven at 15 (a dip)', () => {
		const m = new Map(bars('mean').map(([h, v]) => [h, round(v, 2)]));
		expect(m.get(4)).toBe(5.67);
		expect(m.get(14)).toBe(6.31);
		expect(m.get(15)).toBeLessThan(m.get(14)!);
		expect(round(6.31 - 5.67, 1)).toBe(0.6);
		const c = new Map(bars('count'));
		expect([c.get(3), c.get(16), c.get(15)]).toEqual([1, 1, 7]);
	});

	it('bin + mean: the bars start at 0 (Altair’s y domain [0, 6.5])', () => {
		expect(render(specOf('mean')).y.domain).toEqual([0, 6.5]);
	});

	it('fit: mass_g = 5.50 + 0.0454 · hour, 0.58 g over the day; alone its y axis spans 5.65–6.3 g', () => {
		const { intercept, slope } = linearFit(birds.map((b) => ({ x: b.hour, y: b.mass })));
		expect(round(intercept, 2)).toBe(5.5);
		expect(round(slope, 4)).toBe(0.0454);
		expect(round(slope, 3)).toBe(0.045);
		expect(round(slope * (16.516666666666666 - 3.8333333333333335), 2)).toBe(0.58);
		const r = render(specOf('fit'));
		expect(r.y.domain).toEqual([5.65, 6.3]);
		expect(r.panels[0].series[0].points).toHaveLength(2);
		// the points alone: 4.8 to 7.2 g
		expect(render(specOf('none')).y.domain).toEqual([4.8, 7.2]);
	});
});

describe('the code', () => {
	it('the three-library panel is what the engine writes for the mean per hour; seaborn refuses it', () => {
		for (const lib of LIBRARIES) {
			const g = codegen(specOf('mean'), lib);
			if (lib === 'seaborn') expect(g.ok).toBe(false);
			else expect(g.ok && g.code, lib).toBe(examples.libraries[lib as 'altair']);
		}
		expect(Object.keys(examples.libraries)).toEqual(['matplotlib', 'plotly', 'altair']);
	});

	it('plotly refuses the fit (statsmodels); seaborn draws it with regplot', () => {
		expect(codegen(specOf('fit'), 'plotly').ok).toBe(false);
		const g = codegen(specOf('fit'), 'seaborn');
		expect(g.ok && g.code).toContain('sns.regplot(');
	});

	it('every stat has Altair code, and meta.docs covers every call in every snippet', () => {
		const documented = new Set(meta.docs.flatMap(docMembers));
		const codes = [examples.tables, examples.fat, ...Object.values(examples.libraries)];
		for (const s of STATS) {
			const g = codegen(specOf(s), 'altair');
			expect(g.ok, s).toBe(true);
			if (g.ok) codes.push(g.code);
		}
		const missing = new Set(codes.flatMap(usedMembers).filter((m) => !documented.has(m)));
		expect([...missing]).toEqual([]);
	});
});

crosscheck(
	'stat-transforms: every stat the lesson offers',
	Object.fromEntries(STATS.map((s) => [s, specOf(s)]))
);

const altairOf = (s: (typeof STATS)[number]) => {
	const g = codegen(specOf(s), 'altair');
	return g.ok ? g.code : '';
};
const vegaOf = async (code: string) => {
	const { figures } = runFigures(code);
	expect(figures).toHaveLength(1);
	return vegaFigure((figures[0] as unknown as { parsed: TopLevelSpec }).parsed);
};

describe.skipIf(!hasVenvPython())('the matplotlib snippet, run in .venv', () => {
	it('prints 421 birds, 14 bins, the counts and means, and the fit', () => {
		const out = runSnippet(examples.tables).trim().split('\n');
		expect(out[0]).toBe('421 birds in, 14 bins out');
		expect(out[2]).toMatch(/^count\s+1\.0\s+12\.00\s+29\.00\s+60\.0\s+85\.00/);
		expect(out[3]).toMatch(/^mean\s+5\.8\s+5\.67\s+5\.77/);
		expect(out[3]).toMatch(/6\.31\s+5\.89\s+6\.4$/);
		expect(out.at(-1)).toBe('fit: mass_g = 5.50 + 0.0454 * hour');
	});

	it('draws four Axes: 421 points, 14 bars, 14 bars, one line', () => {
		const { figures } = runFigures(examples.tables);
		const panels = figures[0].figspec!.panels;
		expect(panels.map((p) => p.marks.map((m) => `${m.kind} ${m.n}`))).toEqual([
			['point 421'],
			['bar 14'],
			['bar 14'],
			['line 1']
		]);
	});

	it('TryThis: two-hour bins, 8 rows, the mean climbing from 5.74 to 6.12 g', () => {
		const code = examples.tables.replace('goldcrests["hour"] // 1', 'goldcrests["hour"] // 2 * 2');
		expect(code).not.toBe(examples.tables);
		const out = runSnippet(code).trim().split('\n');
		expect(out[0]).toBe('421 birds in, 8 bins out');
		const means = out[3].trim().split(/\s+/).slice(1).map(Number);
		expect(means).toEqual([5.8, 5.74, 5.82, 5.9, 6.03, 6.08, 6.12, 6.4]);
		// one bird each in the outer bins (2–4 and 16–18)
		expect(out[2].trim().split(/\s+/).slice(1).map(Number)).toEqual([
			1, 41, 145, 125, 54, 38, 16, 1
		]);
	});
});

describe.skipIf(!hasVenvPython())('Altair and plotly, run in .venv', () => {
	it('TryThis: median instead of mean: 5.6 g at 4, 6.5 g at 14', async () => {
		const code = altairOf('mean').replace('mean(mass_g)', 'median(mass_g)');
		expect(code).not.toBe(altairOf('mean'));
		const vf = await vegaOf(code);
		const b = vf.panels[0].marks[0].bars!.map((x) => [(x[0] as number[])[0], round(x[2], 2)]);
		const at = new Map(b as [number, number][]);
		expect([at.get(4), at.get(14)]).toEqual([5.6, 6.5]);
	});

	it('TryThis: transform_loess gives a curve, not a straight line', async () => {
		const code = altairOf('fit').replace('.transform_regression(', '.transform_loess(');
		expect(code).not.toBe(altairOf('fit'));
		const vf = await vegaOf(code);
		const pts = vf.panels[0].marks[0].points![0];
		expect(pts.length).toBeGreaterThan(2);
		// slopes between neighbouring points change sign somewhere: it bends with the local means
		const slopes = pts.slice(1).map((p, i) => (p[1] - pts[i][1]) / (p[0] - pts[i][0]));
		expect(slopes.some((v) => v < 0)).toBe(true);
		expect(slopes.some((v) => v > 0)).toBe(true);
	});

	it(
		'TryThis: plotly without histfunc sums the masses (496.3 between 7 and 8, 85 × 5.84 g); the title stays',
		{ timeout: 120_000 },
		() => {
			const code = examples.libraries.plotly.replace(', histfunc="avg"', '');
			expect(code).not.toBe(examples.libraries.plotly);
			const out = runSnippet(`${code}
print(fig.data[0].histfunc, fig.layout.yaxis.title.text)
print(round(captures[(captures["hour"] >= 7) & (captures["hour"] < 8)]["mass_g"].sum(), 1))`)
				.trim()
				.split('\n');
			expect(out).toEqual(['sum mass_g', '496.3']);
			expect(round(85 * 5.839, 1)).toBeCloseTo(496.3, 0);
		}
	);
});

describe('the garden warblers by fat score (Fat.svelte, the second example)', () => {
	const by = (f: number) => FAT_BARS.find((b) => b.fat === f)!;

	it('184 birds in seven groups (scores 0 to 6): 6, 19, 50, 63, 32, 12, 2', () => {
		expect(FAT_BARS.map((b) => b.fat)).toEqual([0, 1, 2, 3, 4, 5, 6]);
		expect(FAT_BARS.map((b) => b.n)).toEqual([6, 19, 50, 63, 32, 12, 2]);
		expect(FAT_BARS.reduce((a, b) => a + b.n, 0)).toBe(184);
	});

	it('the means rise from 17.78 g to 23.30 g; the lowest rests on 6 birds, the highest on 2', () => {
		expect(FAT_BARS.map((b) => round(b.mean, 2))).toEqual([
			17.78, 18.88, 19.93, 20.78, 21.51, 22.54, 23.3
		]);
		const means = FAT_BARS.map((b) => b.mean);
		expect(means).toEqual([...means].sort((a, b) => a - b));
		expect([by(0).n, by(6).n]).toEqual([6, 2]);
	});

	it('scores 1 to 5 hold 176 birds (12 to 63 each), the two ends 8; only those two are under FEW', () => {
		expect(by(1).n + by(2).n + by(3).n + by(4).n + by(5).n).toBe(176);
		expect(by(0).n + by(6).n).toBe(8);
		expect(Math.min(...[1, 2, 3, 4, 5].map((f) => by(f).n))).toBe(12);
		expect(FAT_BARS.filter((b) => b.n < FEW).map((b) => b.fat)).toEqual([0, 6]);
	});

	it('the shade: 0.15 for no bird, 1 from 70 birds; 2 birds 0.17, 63 birds 0.92', () => {
		expect([MIN_OPACITY, FULL_AT]).toEqual([0.15, 70]);
		expect([opacityOf(0), opacityOf(70), opacityOf(200)]).toEqual([0.15, 1, 1]);
		expect([round(opacityOf(2), 2), round(opacityOf(63), 2)]).toEqual([0.17, 0.92]);
	});

	it('TryThis: a range of 0.5 to 1 gives 0.51 and 0.95; the gap shrinks from 0.74 to 0.44', () => {
		const at = (lo: number, n: number) => lo + ((1 - lo) * n) / FULL_AT;
		expect([round(at(0.5, 2), 2), round(at(0.5, 63), 2)]).toEqual([0.51, 0.95]);
		expect(round(at(0.15, 63) - at(0.15, 2), 2)).toBe(0.74);
		expect(round(at(0.5, 63) - at(0.5, 2), 2)).toBe(0.44);
	});
});

describe.skipIf(!hasVenvPython())('the fat snippet, run in .venv', () => {
	type Layer = {
		mark: { type: string };
		encoding: Record<string, { scale?: unknown; range?: unknown } & Record<string, unknown>>;
	};
	const snippetOut = (code: string) => runSnippet(code).trim().split('\n');
	const row = (line: string) => line.trim().split(/\s+/).slice(1).map(Number);

	it('prints the counts and means pandas computes: the model numbers', () => {
		const out = snippetOut(examples.fat);
		expect(out[0].trim().split(/\s+/)).toEqual(['fat', '0', '1', '2', '3', '4', '5', '6']);
		expect(row(out[1])).toEqual(FAT_BARS.map((b) => b.n));
		expect(row(out[2])).toEqual(FAT_BARS.map((b) => round(b.mean, 2)));
	});

	it('draws one layered chart: bars of the means, the count as opacity and as text; 7 bars', async () => {
		const { figures } = runFigures(examples.fat);
		expect(figures).toHaveLength(1);
		expect(figures[0].kind).toBe('vegalite');
		const parsed = (figures[0] as unknown as { parsed: { layer: Layer[] } }).parsed;
		const [bars, labels] = parsed.layer;
		expect(bars.mark.type).toBe('bar');
		expect(bars.encoding.y).toMatchObject({ aggregate: 'mean', field: 'mass_g' });
		expect(bars.encoding.opacity).toMatchObject({ aggregate: 'count' });
		expect(bars.encoding.opacity.scale).toEqual({ domain: [0, FULL_AT], range: [MIN_OPACITY, 1] });
		expect(labels.mark.type).toBe('text');
		expect(labels.encoding.text).toMatchObject({ aggregate: 'count' });
		const vf = await vegaFigure(parsed as unknown as TopLevelSpec);
		const b = vf.panels[0].marks.find((m) => m.kind === 'bar')!.bars!;
		expect(b).toHaveLength(7);
		const at = new Map(b.map((x) => [x[0], round(x[2], 2)]));
		expect([...at.keys()].sort()).toEqual(['0', '1', '2', '3', '4', '5', '6']);
		expect(FAT_BARS.map((f) => at.get(String(f.fat)))).toEqual(
			FAT_BARS.map((f) => round(f.mean, 2))
		);
	});

	it('TryThis: song thrush: six scores with 38, 42, 56, 29, 11 and 4 birds; the highest mean 83.7 g is over 4', () => {
		const code = examples.fat.replace('"GARWA"', '"SONTH"');
		expect(code).not.toBe(examples.fat);
		const out = snippetOut(code);
		expect(out[0].trim().split(/\s+/)).toEqual(['fat', '0', '1', '2', '3', '4', '5']);
		expect(row(out[1])).toEqual([38, 42, 56, 29, 11, 4]);
		const means = row(out[2]);
		expect(Math.max(...means)).toBe(83.7);
		expect(means.indexOf(83.7)).toBe(5);
	});

	it('TryThis: range=[0.5, 1] changes the scale in the spec', () => {
		const code = examples.fat.replace('range=[0.15, 1]', 'range=[0.5, 1]');
		expect(code).not.toBe(examples.fat);
		const { figures } = runFigures(code);
		const parsed = (figures[0] as unknown as { parsed: { layer: Layer[] } }).parsed;
		expect(parsed.layer[0].encoding.opacity.scale).toEqual({
			domain: [0, FULL_AT],
			range: [0.5, 1]
		});
	});
});
