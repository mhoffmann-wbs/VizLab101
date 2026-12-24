// Pins every number the questions' readings and content.{en,de}.md state: the whitethroats' wings as
// whitethroats.ts computes them (the hand-built charts), the same numbers from pandas, matplotlib and
// seaborn in .venv (the panel), and what the TryThis edits do.
import { describe, expect, it } from 'vitest';
import type { TopLevelSpec } from 'vega-lite';
import { codegen, LIBRARIES } from '#lib/gg/codegen/index.ts';
import { render } from '#lib/gg/render.ts';
import { vegaFigure } from '#lib/gg/vega.ts';
import type { FigSpec } from '#lib/python/figspec.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import { kde } from '#lib/viz/kde.ts';
import examples from './examples.ts';
import { KINDS, QUESTIONS, VIEWS } from './questions.ts';
import {
	BIRDS,
	BOX,
	COUNTS,
	DENSITY,
	PEAKS,
	SHORTER_THAN,
	WINGS,
	boxSpec,
	ecdf,
	shareShorter
} from './whitethroats.ts';

const peaksOf = (g: { x: number; y: number }[]) =>
	g
		.filter((p, i) => i > 0 && i < g.length - 1 && p.y > g[i - 1].y && p.y > g[i + 1].y)
		.map((p) => p.x);
const count = (mm: number) => COUNTS.find((c) => c.mm === mm)!.n;

describe('the questions', () => {
	it('one per kind, each with at least one right chart and a reading for every chart', () => {
		expect(QUESTIONS.map((q) => q.kind)).toEqual([...KINDS]);
		for (const q of QUESTIONS) {
			expect(q.right.length).toBeGreaterThan(0);
			for (const v of VIEWS) {
				expect(q.reads[v].en.length).toBeGreaterThan(0);
				expect(q.reads[v].de.length).toBeGreaterThan(0);
			}
		}
	});
});

describe('the wings', () => {
	it('265 birds, 112 LESWH and 153 WHITE, 59 to 78 mm, whole millimetres', () => {
		expect(WINGS).toHaveLength(265);
		expect(BIRDS.filter((b) => b.species === 'LESWH')).toHaveLength(112);
		expect(BIRDS.filter((b) => b.species === 'WHITE')).toHaveLength(153);
		expect([Math.min(...WINGS), Math.max(...WINGS)]).toEqual([59, 78]);
		expect(WINGS.every(Number.isInteger)).toBe(true);
	});

	it('box: median 70, quartiles 65 and 73, whiskers 59 to 78, no outliers', () => {
		expect([BOX.q1, BOX.median, BOX.q3, BOX.whiskerLow, BOX.whiskerHigh]).toEqual([
			65, 70, 73, 59, 78
		]);
		expect(BOX.outliers).toEqual([]);
	});

	it('two humps: counts peak at 65 mm, a dip of 7 birds at 68 mm; density peaks 65.0 and 72.6', () => {
		expect(count(65)).toBe(Math.max(...COUNTS.filter((c) => c.mm < 68).map((c) => c.n)));
		expect(count(68)).toBe(7);
		expect(count(68)).toBeLessThan(Math.min(count(66), count(70)));
		expect(PEAKS.map((p) => p.toFixed(1))).toEqual(['65.0', '72.6']);
	});

	it('the median 70 lies between the humps; the density grid starts at 54.7 mm', () => {
		expect(BOX.median).toBeGreaterThan(PEAKS[0]);
		expect(BOX.median).toBeLessThan(PEAKS[1]);
		expect(DENSITY.grid[0].x.toFixed(1)).toBe('54.7');
	});

	it('share below 68 mm: nine bars, 108 birds, 0.41; the ECDF crosses 0.5 at 70 mm', () => {
		const below = COUNTS.filter((c) => c.mm < SHORTER_THAN);
		expect(below).toHaveLength(9);
		expect(below.reduce((a, c) => a + c.n, 0)).toBe(108);
		expect(shareShorter.toFixed(2)).toBe('0.41');
		expect(ecdf(SHORTER_THAN - 1)).toBe(shareShorter);
		expect(ecdf(69)).toBeLessThan(0.5);
		expect(ecdf(70)).toBeGreaterThanOrEqual(0.5);
	});

	it('TryThis: species medians 65 and 72; wings overlap from 67 to 69 mm', () => {
		const of = (sp: string) => BIRDS.filter((b) => b.species === sp).map((b) => b.wing);
		const med = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
		expect([med(of('LESWH')), med(of('WHITE'))]).toEqual([65, 72]);
		expect([Math.min(...of('WHITE')), Math.max(...of('LESWH'))]).toEqual([67, 69]);
	});

	it('TryThis: bw_adjust=2 leaves one peak, at about 71 mm', () => {
		const p = peaksOf(kde(WINGS, { bwAdjust: 2 }).grid);
		expect(p).toHaveLength(1);
		expect(Math.round(p[0])).toBe(71);
	});
});

/** One box per species: [group, q1, median, q3, whisker ends, outliers]. */
const BOXES = [
	['LESWH', 63, 65, 66, 59, 69, 0],
	['WHITE', 70, 72, 74, 67, 78, 0]
];

describe('one box per species', () => {
	it.each(LIBRARIES)('%s: the snippet is what the grammar engine writes for boxSpec', (lib) => {
		const g = codegen(boxSpec, lib);
		expect(g.ok && g.code).toBe(examples.boxes[lib]);
	});

	it('the boxes; plotly.js’s quartile rule gives the same boxes for these wings', () => {
		for (const quantiles of ['numpy', 'plotly'] as const) {
			const boxes = render(boxSpec, { quantiles }).panels[0].boxes.map(({ group, stats: b }) => [
				group,
				b.q1,
				b.median,
				b.q3,
				b.whiskerLow,
				b.whiskerHigh,
				b.outliers.length
			]);
			expect(boxes).toEqual(BOXES);
		}
	});
});

const LINES = String.raw`
import json
def lines(ax):
    return [[float(v) for v in l.get_xdata()] for l in ax.lines], [[float(v) for v in l.get_ydata()] for l in ax.lines]
`;

describe.skipIf(!hasVenvPython())('the panel, run in .venv', () => {
	it('describe(): 25 / 50 / 75 % are 65, 70, 73; share below 68 mm 0.408', () => {
		const out = runFigures(examples.fiveViews).stdout;
		expect(out).toMatch(/25%\s+65\.0/);
		expect(out).toMatch(/50%\s+70\.0/);
		expect(out).toMatch(/75%\s+73\.0/);
		expect(out).toContain('share below 68 mm: 0.408');
	});

	it('five panels: 265 dots, the histogram = COUNTS, a KDE line, a box, an ECDF', () => {
		const fs = runFigures(examples.fiveViews).figures[0].figspec as FigSpec;
		expect(fs.panels).toHaveLength(5);
		expect(fs.panels.map((p) => p.title)).toEqual([
			'strip',
			'histogram',
			'density',
			'box plot',
			'ECDF'
		]);
		expect(fs.panels[0].marks).toEqual([
			{ kind: 'point', n: 265, shapes: { circle: 265 }, opacity: 1 }
		]);
		const bars = fs.panels[1].marks.find((m) => m.kind === 'bar')!.bars!;
		expect(bars.map((b) => [(b[0] as number[])[0] + 0.5, b[2]])).toEqual(
			COUNTS.filter((c) => c.n > 0).map((c) => [c.mm, c.n])
		);
	});

	it('seaborn: KDE grid and peaks as whitethroats.ts; box stats as matplotlib computes them', () => {
		const code = examples.fiveViews.replace('plt.show()', '');
		const out = runSnippet(String.raw`${code}
${LINES}
from matplotlib.cbook import boxplot_stats
xs, ys = lines(axes[2])
s = boxplot_stats(wings["wing_mm"])[0]
print(json.dumps({"x": xs[0], "y": ys[0], "box": [float(s[k]) for k in ("q1", "med", "q3", "whislo", "whishi")], "fliers": len(s["fliers"])}))`);
		const r = JSON.parse(out.trim().split('\n').at(-1)!);
		expect(r.x).toHaveLength(DENSITY.grid.length);
		r.x.forEach((x: number, i: number) => expect(x).toBeCloseTo(DENSITY.grid[i].x, 9));
		r.y.forEach((y: number, i: number) => expect(y).toBeCloseTo(DENSITY.grid[i].y, 9));
		expect(r.box).toEqual([65, 70, 73, 59, 78]);
		expect(r.fliers).toBe(0);
	});

	it('TryThis: hue="species" splits the histogram (legend LESWH, WHITE)', () => {
		const code = examples.fiveViews.replace('discrete=True,', 'discrete=True, hue="species",');
		expect(code).not.toBe(examples.fiveViews);
		const fs = runFigures(code).figures[0].figspec as FigSpec;
		expect([...(fs.legend?.entries ?? [])].sort()).toEqual(['LESWH', 'WHITE']);
	});

	it('TryThis: kdeplot(bw_adjust=2) draws one peak at about 71 mm', () => {
		const code = examples.fiveViews
			.replace('sns.kdeplot(wings, x="wing_mm",', 'sns.kdeplot(wings, x="wing_mm", bw_adjust=2,')
			.replace('plt.show()', '');
		expect(code).toContain('bw_adjust=2');
		const out = runSnippet(String.raw`${code}
${LINES}
xs, ys = lines(axes[2])
print(json.dumps({"x": xs[0], "y": ys[0]}))`);
		const r = JSON.parse(out.trim().split('\n').at(-1)!);
		const p = peaksOf(r.x.map((x: number, i: number) => ({ x, y: r.y[i] })));
		expect(p).toHaveLength(1);
		expect(Math.round(p[0])).toBe(71);
	});

	it('TryThis: boxplot with y="species" draws two boxes, medians 65 and 72', () => {
		const code = examples.fiveViews
			.replace(
				'sns.boxplot(wings, x="wing_mm", ax=axes[3])',
				'sns.boxplot(wings, x="wing_mm", y="species", ax=axes[3])'
			)
			.replace('plt.show()', '');
		expect(code).toContain('y="species"');
		const out = runSnippet(String.raw`${code}
from matplotlib.cbook import boxplot_stats
for sp in ["LESWH", "WHITE"]:
    print(sp, boxplot_stats(wings[wings["species"] == sp]["wing_mm"])[0]["med"])
print(len(axes[3].get_yticklabels()))`);
		expect(out).toContain('LESWH 65.0');
		expect(out).toContain('WHITE 72.0');
		expect(out.trim().split('\n').at(-1)).toBe('2');
	});

	it.each(['matplotlib', 'seaborn', 'plotly'] as const)(
		'%s draws the two boxes, LESWH on top',
		(lib) => {
			const fs = runFigures(examples.boxes[lib]).figures[0].figspec as FigSpec;
			expect(fs.title).toBe('Wing length per species');
			expect(fs.y.categories).toEqual(['LESWH', 'WHITE']);
			const boxes = fs.panels[0].marks.find((m) => m.kind === 'box')!.boxes!;
			expect([...boxes].sort((a, b) => (a[0] < b[0] ? -1 : 1))).toEqual(BOXES);
		}
	);

	it('Altair draws the two boxes, LESWH on top (Vega)', async () => {
		const f = runFigures(examples.boxes.altair).figures[0] as { spec: string };
		const v = await vegaFigure(JSON.parse(f.spec) as TopLevelSpec);
		expect(v.y.domain).toEqual(['LESWH', 'WHITE']);
		const boxes = v.panels[0].marks.find((m) => m.kind === 'box')!.boxes!;
		expect([...boxes].sort((a, b) => (a[0] < b[0] ? -1 : 1))).toEqual(BOXES);
	});
});
