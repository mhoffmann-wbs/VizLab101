// Pins every number content.{en,de}.md and the lesson state: the two clouds and the five errors as
// captures.ts counts them (the hand-built chart), the same counts from pandas, the hexagons matplotlib
// counts (lib/viz/hexbin.ts must match them exactly), the four-library panel (codegen + crosscheck,
// opacity included) and what the TryThis edits do.
import { describe, expect, it } from 'vitest';
import type { TopLevelSpec } from 'vega-lite';
import { codegen, LIBRARIES } from '#lib/gg/codegen/index.ts';
import { crosscheck } from '#lib/gg/crosscheck.ts';
import { vegaFigure } from '#lib/gg/vega.ts';
import type { FigSpec } from '#lib/python/figspec.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import { hexbin, roundHalfEven } from '#lib/viz/hexbin.ts';
import examples from './examples.ts';
import { BIRDS, COUNTS, FAT_EDGES, MASS_EDGES, POSITIONS } from './grid.ts';
import {
	ERRORS,
	FIRST_GRID,
	FIRST_OPACITY,
	GRIDS,
	POINTS,
	SHARE,
	SMALL,
	THRUSHES,
	extent,
	hexes,
	spec,
	toSaturate
} from './captures.ts';

describe('the two clouds', () => {
	it('4,499 captures: 3,704 small birds (82 %), 790 thrushes, 5 errors', () => {
		expect(POINTS).toHaveLength(4499);
		expect(SMALL).toHaveLength(3704);
		expect(THRUSHES).toHaveLength(790);
		expect(ERRORS).toHaveLength(5);
		expect(Math.round(SHARE * 100)).toBe(82);
		expect((SMALL.length / THRUSHES.length).toFixed(1)).toBe('4.7');
	});

	it('the errors: three decimal slips, the 63 g warbler, the swapped wing', () => {
		expect(ERRORS.map((p) => p.y).sort((a, b) => a - b)).toEqual([63, 63, 126, 131, 192]);
		expect(Math.min(...ERRORS.map((p) => p.x))).toBe(8.2);
	});

	it('the thrushes span 45 mm × 72 g, the small birds 57 mm × 27 g: 2.1 times the area', () => {
		const s = extent(SMALL);
		const t = extent(THRUSHES);
		expect([s.x, s.y]).toEqual([
			[45, 102],
			[4.8, 31.8]
		]);
		expect([t.x, t.y]).toEqual([
			[108, 153],
			[53.1, 125.4]
		]);
		const area = (e: typeof s) => (e.x[1] - e.x[0]) * (e.y[1] - e.y[0]);
		expect((area(t) / area(s)).toFixed(1)).toBe('2.1');
	});

	it('stacked dots reach 95 % ink: 29 at opacity 0.1, 59 at 0.05, 1 when opaque', () => {
		expect(FIRST_OPACITY).toBe(1);
		expect(toSaturate(1)).toBe(1);
		expect(toSaturate(0.1)).toBe(29);
		expect(toSaturate(0.05)).toBe(59);
		expect(toSaturate(0.02)).toBe(149);
	});
});

describe('hexagons', () => {
	it('rounds halves to even, as NumPy does', () => {
		expect([0.5, 1.5, 2.5, -0.5, 2.4, 2.6].map(roundHalfEven)).toEqual([0, 2, 2, 0, 2, 3]);
	});

	it('gridsize 30: 100 hexagons, the densest 539 birds (small birds), the densest thrush one 117', () => {
		expect(FIRST_GRID).toBe(30);
		const h = hexes(30).hexes;
		expect(h).toHaveLength(100);
		const top = h.reduce((a, b) => (b.count > a.count ? b : a));
		expect(top.count).toBe(539);
		expect(top.x).toBeLessThan(105);
		expect(top.y).toBeLessThan(40);
		expect(Math.max(...h.filter((q) => q.x >= 105).map((q) => q.count))).toBe(117);
		expect(h.filter((q) => q.count === 1)).toHaveLength(17);
		expect(h.reduce((a, q) => a + q.count, 0)).toBe(4499);
	});

	it('at gridsize 30 the errors sit in hexagons of 1 or 2 birds, some alone', () => {
		const { hexes: h, sx, sy } = hexes(30);
		// The hexagon a point falls in: the nearest centre, y scaled by √3 (as matplotlib measures).
		const home = (p: { x: number; y: number }) =>
			h.reduce((a, q) => {
				const d = (r: typeof q) => ((p.x - r.x) / sx) ** 2 + 3 * ((p.y - r.y) / sy) ** 2;
				return d(q) < d(a) ? q : a;
			});
		const counts = ERRORS.map((p) => home(p).count);
		expect(Math.max(...counts)).toBeLessThanOrEqual(2);
		expect(counts.filter((c) => c === 1).length).toBeGreaterThan(0);
	});

	it('the slider: 10 to 50 across; gridsize 15 has a densest hexagon of 1,188', () => {
		expect(GRIDS).toEqual([10, 50]);
		expect(Math.max(...hexes(15).hexes.map((q) => q.count))).toBe(1188);
	});

	it('without mincnt every hexagon of the grid comes back: 1,068 at gridsize 30', () => {
		const all = hexbin(POINTS, 30).hexes;
		expect(all).toHaveLength(31 * 18 + 30 * 17);
		expect(all).toHaveLength(1068);
		expect(all.filter((q) => q.count === 0)).toHaveLength(968);
	});
});

describe('the dots in four libraries', () => {
	it.each(LIBRARIES)('%s: the snippet is what the grammar engine writes for spec', (lib) => {
		const g = codegen(spec, lib);
		expect(g.ok && g.code).toBe(examples.libraries[lib]);
	});
});

crosscheck('overplotting: every capture at opacity 0.1', { spec });

describe.skipIf(!hasVenvPython())('the panels, run in .venv', () => {
	const strip = (code: string) => code.replace('plt.show()', '');

	it('prints 3,704 small birds (82 %), 790 thrushes and a densest hexagon of 539', () => {
		const out = runFigures(examples.three).stdout;
		expect(out).toContain('small birds: 3704 (82%)');
		expect(out).toContain('thrushes: 790');
		expect(out).toContain('densest hexagon: 539 birds');
	});

	it.each([30, 15])('matplotlib counts the same hexagons as hexbin.ts (gridsize %i)', (g) => {
		const code = strip(examples.three).replace('gridsize=30', `gridsize=${g}`);
		const out = runSnippet(`${code}
import json
print(json.dumps([hb.get_offsets().tolist(), hb.get_array().tolist()]))`);
		const [offsets, counts] = JSON.parse(out.trim().split('\n').at(-1)!) as [
			[number, number][],
			number[]
		];
		const h = hexes(g).hexes;
		expect(h.map((q) => q.count)).toEqual(counts);
		h.forEach((q, i) => {
			expect(q.x).toBeCloseTo(offsets[i][0], 9);
			expect(q.y).toBeCloseTo(offsets[i][1], 9);
		});
	});

	it('TryThis: without mincnt=1 matplotlib draws all 1,068 hexagons, empty ones at 0', () => {
		const code = strip(examples.three).replace(', mincnt=1', '');
		expect(code).not.toBe(strip(examples.three));
		const out = runSnippet(`${code}\nprint(len(hb.get_array()), int(hb.get_array().min()))`);
		expect(out.trim().split('\n').at(-1)).toBe('1068 0');
	});

	it('TryThis: bins="log" keeps the counts and puts the colours on a log scale from 1 to 539', () => {
		const code = strip(examples.three).replace('mincnt=1', 'mincnt=1, bins="log"');
		const out = runSnippet(
			`${code}\nprint(type(hb.norm).__name__, int(hb.norm.vmin), int(hb.norm.vmax), int(hb.get_array().max()))`
		);
		expect(out.trim().split('\n').at(-1)).toBe('LogNorm 1 539 539');
	});

	it('TryThis: seaborn’s kdeplot draws 10 contour levels, some around the thrushes', () => {
		const code = examples.libraries.seaborn.replace(
			'ax = sns.scatterplot(captures, x="wing_mm", y="mass_g", alpha=0.1)',
			'ax = sns.kdeplot(captures, x="wing_mm", y="mass_g")'
		);
		expect(code).not.toBe(examples.libraries.seaborn);
		const out = runSnippet(`${code}
import numpy as np
paths = ax.collections[0].get_paths()
xs = np.concatenate([p.vertices[:, 0] for p in paths if len(p.vertices)])
print(type(ax.collections[0]).__name__, len(paths), bool((xs > 105).any()), bool((xs < 105).any()))`);
		expect(out.trim().split('\n').at(-1)).toBe('QuadContourSet 10 True True');
	});

	it('the libraries draw all 4,499 dots at 10 % (matplotlib, seaborn, plotly)', () => {
		for (const lib of ['matplotlib', 'seaborn', 'plotly'] as const) {
			const fs = runFigures(examples.libraries[lib]).figures[0].figspec as FigSpec;
			const m = fs.panels[0].marks.find((k) => k.kind === 'point')!;
			expect([m.n, m.opacity]).toEqual([4499, 0.1]);
		}
	});

	it('without render_mode="svg" plotly express writes the 4,499 points as WebGL (scattergl)', () => {
		const code = examples.libraries.plotly.replace(', render_mode="svg"', '');
		expect(code).not.toBe(examples.libraries.plotly);
		const out = runSnippet(`${code.replace('fig.show()', '')}\nprint(fig.data[0].type)`);
		expect(out.trim().split('\n').at(-1)).toBe('scattergl');
	});

	it('TryThis: Altair’s own point is a hollow ring at opacity 0.7', async () => {
		const code = examples.libraries.altair.replace('filled=True, opacity=0.1', '');
		expect(code).not.toBe(examples.libraries.altair);
		const f = runFigures(code).figures[0] as { spec: string };
		const vf = await vegaFigure(JSON.parse(f.spec) as TopLevelSpec);
		const m = vf.panels[0].marks.find((k) => k.kind === 'point')!;
		expect([m.n, m.opacity]).toEqual([4499, 0.7]);
		expect(JSON.parse(f.spec).mark).toEqual({ type: 'point' });
	});
});

// ---- second example: on a grid ----------------------------------------------------------------------

describe('on a grid (model)', () => {
	it('421 goldcrests on 78 spots, 343 hidden, 18 on fat 1 at 5.7 g', () => {
		expect(BIRDS).toHaveLength(421);
		expect(POSITIONS).toHaveLength(78);
		expect(BIRDS.length - POSITIONS.length).toBe(343);
		expect(POSITIONS[0]).toEqual({ fat: 1, mass: 5.7, n: 18 });
		expect(POSITIONS[1].n).toBeLessThan(18);
	});

	it('the 2D histogram: 72 cells, 45 with birds, the fullest fat 1 at 5.55–5.75 g with 33', () => {
		expect(FAT_EDGES).toEqual([-0.5, 0.5, 1.5, 2.5, 3.5, 4.5, 5.5]);
		expect(MASS_EDGES[0]).toBe(4.75);
		expect(MASS_EDGES.at(-1)).toBe(7.15);
		const flat = COUNTS.flat();
		expect(flat).toHaveLength(72);
		expect(flat.filter(Boolean)).toHaveLength(45);
		expect(flat.reduce((a, b) => a + b, 0)).toBe(421);
		expect(Math.max(...flat)).toBe(33);
		const j = COUNTS[1].indexOf(33);
		expect([MASS_EDGES[j], MASS_EDGES[j + 1]]).toEqual([5.55, 5.75]);
	});

	it('no bird lands on a row edge (the edges lie between two weighings)', () => {
		for (const b of BIRDS)
			for (const e of MASS_EDGES) expect(Math.abs(b.mass - e)).toBeGreaterThan(0.04);
	});
});

/** Runs the grid snippet with `after` in place of plt.show() and parses its last printed line. */
const gridRun = (code: string, after: string) =>
	JSON.parse(runSnippet(code.replace('plt.show()', after)).trim().split('\n').at(-1)!);

describe.skipIf(!hasVenvPython())('on a grid: matplotlib counts what the lesson counts', () => {
	it('prints 421 birds on 78 spots, up to 18 on one', () => {
		const out = runSnippet(examples.grid);
		expect(out).toContain('421 birds on 78 spots, up to 18 on one');
	});

	it('hist2d: the same edges and counts as grid.ts; the colour scale runs 1 to 33', () => {
		const r = gridRun(
			examples.grid,
			'import json; print(json.dumps({"x": xedges.tolist(), "y": [round(v, 2) for v in yedges], "c": np.nan_to_num(counts).astype(int).tolist(), "norm": [image.norm.vmin, image.norm.vmax]}))'
		);
		expect(r.x).toEqual(FAT_EDGES);
		expect(r.y).toEqual(MASS_EDGES);
		expect(r.c).toEqual(COUNTS);
		expect(r.norm).toEqual([1, 33]);
	});

	it('the jitter stays within ± 0.3 of each whole number, so the columns keep a gap', () => {
		const r = gridRun(
			examples.grid,
			'import json; d = (jittered - goldcrests["fat"]).abs(); print(json.dumps([float(d.max()), float(d.min())]))'
		);
		expect(r[0]).toBeLessThan(0.3);
		expect(r[1]).toBeGreaterThanOrEqual(0);
	});

	it('TryThis: without cmin=1 the 27 empty cells get the colour for 0', () => {
		const code = examples.grid.replace(', cmin=1', '');
		expect(code).not.toBe(examples.grid);
		const r = gridRun(
			code,
			'import json; a = image.get_array(); print(json.dumps([int(np.isnan(np.asarray(a, dtype=float)).sum()), int((np.asarray(a) == 0).sum()), float(image.norm.vmin)]))'
		);
		expect(r).toEqual([0, 27, 0]);
	});

	it('TryThis: rows of 0.1 g count every spot; the fullest cell holds 18', () => {
		const code = examples.grid.replace('np.arange(4.75, 7.2, 0.2)', 'np.arange(4.75, 7.2, 0.1)');
		expect(code).not.toBe(examples.grid);
		const r = gridRun(code, 'import json; print(json.dumps(int(np.nanmax(counts))))');
		expect(r).toBe(18);
	});
});
