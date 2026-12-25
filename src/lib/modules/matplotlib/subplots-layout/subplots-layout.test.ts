// Pins every number and claim in content.{en,de}.md and the lesson state: in all 44 states of the
// lesson (two grids, two layouts, eleven widths) matplotlib puts every Axes where `layout` says, and
// each panel's decorations are the measured ones; what the snippets print; what each TryThis edit
// gives; and that meta.docs covers every call.
import { describe, expect, it } from 'vitest';
import { docMembers, usedMembers } from '#lib/docs/index.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import meta from './meta.ts';
import {
	DECO,
	GRIDS,
	GRID_NAMES,
	LAYOUTS,
	PER_HOUR,
	PER_MONTH,
	PER_NET,
	WIDTHS,
	WING_BINS,
	heightOf,
	lastTick,
	layout,
	titleGap,
	type Gap,
	type Grid,
	type Panel
} from './layout.ts';

const slack = (g: Gap) => Math.round((g.space - g.need) * 100) / 100;
const gap = (grid: Grid, engine: 'none' | 'constrained', width: number, kind: Gap['kind']) =>
	layout(grid, engine, width).gaps.filter((g) => g.kind === kind);

describe('the layout, as the lesson draws it', () => {
	it('the slider runs from 5 to 10 in, the height three quarters of the width', () => {
		expect(WIDTHS).toEqual([5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10]);
		expect(heightOf(8)).toBe(6);
	});

	it('no engine at 8 × 6: rows 30.24 pt apart, 47.24 needed, 17 pt of overlap', () => {
		const l = layout('square', 'none', 8);
		expect(l.position.season).toEqual({
			x0: 0.125,
			x1: expect.closeTo(0.4773, 4),
			y0: expect.closeTo(0.53, 6),
			y1: expect.closeTo(0.88, 6)
		});
		expect(gap('square', 'none', 8, 'row').map((g) => [g.space, g.need])).toEqual([
			[30.24, 47.24],
			[30.24, 47.24]
		]);
		expect(titleGap(l, 'season', 'nets')).toBe(-17);
		// the columns: 40.58 pt between them, the y axis needs 40.07: fits by half a point
		expect(gap('square', 'none', 8, 'column').map(slack)).toEqual([0.51, 0.51]);
		expect(Math.round(l.axesShare * 100)).toBe(49);
	});

	it('no engine: the columns fit from 8 in (2 × 2) or 8.5 in (season across the top)', () => {
		const fits = (grid: Grid) =>
			WIDTHS.find((w) => gap(grid, 'none', w, 'column').every((g) => !g.clash));
		expect(fits('square')).toBe(8);
		expect(fits('wide')).toBe(8.5);
		// wide at 8 in: the nets' y axis ("N01") needs 41.33 pt, 0.75 more than there is
		expect(gap('wide', 'none', 8, 'column').map(slack)).toEqual([-0.75]);
		// the exact widths: wspace 0.2 of the average Axes is 0.2 × 0.775 W / 2.2
		expect((DECO.wings.left / ((0.2 * 0.775) / 2.2) / 72).toFixed(2)).toBe('7.90');
		expect((DECO.nets.left / ((0.2 * 0.775) / 2.2) / 72).toFixed(2)).toBe('8.15');
	});

	it('no engine: the rows overlap at every width; they would need a figure 9.4 in tall', () => {
		for (const grid of GRID_NAMES)
			for (const w of WIDTHS) expect(gap(grid, 'none', w, 'row').every((g) => g.clash)).toBe(true);
		// hspace 0.2: the space between rows is 0.2 × 0.77 H / 2.2 = 0.07 H
		expect(((DECO.season.bottom + DECO.nets.top) / 0.07 / 72).toFixed(1)).toBe('9.4');
	});

	it('no engine at 5 in: the season y label and the bottom x labels leave the figure', () => {
		const clashes = layout('square', 'none', 5)
			.gaps.filter((g) => g.clash && !['row', 'column'].includes(g.kind))
			.map((g) => [g.kind, g.panels[0], -slack(g)]);
		expect(clashes).toEqual([
			['left', 'season', 1.37],
			['bottom', 'nets', 1.46],
			['bottom', 'hours', 1.46]
		]);
		expect(layout('square', 'none', 5.5).gaps.filter((g) => g.clash && g.kind === 'left')).toEqual(
			[]
		);
	});

	it('constrained: nothing clashes in any state; title and x label 6 pt apart (two pads)', () => {
		for (const grid of GRID_NAMES)
			for (const w of WIDTHS)
				expect(layout(grid, 'constrained', w).gaps.filter((g) => g.clash)).toEqual([]);
		const l = layout('square', 'constrained', 8);
		expect(titleGap(l, 'season', 'nets')).toBe(6);
		expect(Math.round(l.axesShare * 100)).toBe(62);
		// the outer pad: 3 pt from the right edge, 3 pt + the y axis from the left
		expect(l.position.wings!.x1).toBeCloseTo(1 - 3 / 576, 6);
		expect(l.position.season!.x0).toBeCloseTo((3 + 46.37) / 576, 6);
	});

	it('from 8.5 in (constrained) or 9.5 in (no engine) the wing axis ends on 160, 9 pt past the Axes', () => {
		const right = (engine: 'none' | 'constrained', w: number) =>
			Number(layout('square', engine, w).deco.wings!.right.toFixed(1));
		expect([
			right('constrained', 8),
			right('constrained', 8.5),
			right('none', 9),
			right('none', 9.5)
		]).toEqual([0, 9.2, 0, 9.2]);
		expect(
			lastTick(
				'wings',
				layout('square', 'none', 9.5).axes.wings!.x1 - layout('square', 'none', 9.5).axes.wings!.x0
			).label
		).toBe('160');
		// constrained makes room for it: the pad plus the overhang (measured where the first pass put the Axes)
		const l = layout('square', 'constrained', 8.5);
		expect(l.W - l.axes.wings!.x1).toBeCloseTo(3 + l.deco.wings!.right, 1);
	});

	it('the panels’ data: what the sketch draws', () => {
		expect(PER_MONTH.map(([m]) => m)).toEqual([3, 4, 5, 6, 7, 8, 9, 10, 11]);
		expect(Math.max(...PER_MONTH.map(([, n]) => n))).toBe(1394);
		expect(PER_HOUR.map(([h]) => h)).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);
		expect(PER_NET).toHaveLength(12);
		expect(WING_BINS).toHaveLength(40);
		expect(WING_BINS.reduce((s, b) => s + b.count, 0)).toBe(4499);
	});
});

describe('the code', () => {
	it('meta.docs covers every call in the snippets and the TryThis edits', () => {
		const documented = new Set(meta.docs.flatMap(docMembers));
		const codes = [examples.none, examples.constrained, examples.grid, tryAdjust, tryRatios];
		const missing = new Set(codes.flatMap(usedMembers).filter((m) => !documented.has(m)));
		expect([...missing]).toEqual([]);
	});

	it('both dashboard snippets differ only in the layout argument', () => {
		expect(examples.constrained.replace('\n    layout="constrained",', '')).toBe(examples.none);
	});
});

/** The TryThis edits. */
const tryAdjust = examples.none.replace(
	'figsize=(8, 6),\n)',
	'figsize=(8, 6),\n)\nfig.subplots_adjust(hspace=0.5)'
);
const trySmall = examples.none.replace('figsize=(8, 6)', 'figsize=(5, 3.75)');
const trySmallConstrained = examples.constrained.replace('figsize=(8, 6)', 'figsize=(5, 3.75)');
const tryRatios = examples.constrained.replace(
	'layout="constrained",',
	'layout="constrained",\n    width_ratios=[2, 1],'
);

/** What a snippet prints per Axes: name → [x0, x1, y0, y1]. */
const positions = (out: string) =>
	Object.fromEntries(
		out
			.trim()
			.split('\n')
			.filter((l) => / x [\d.]+ to /.test(l))
			.map((l) => {
				const m = l.match(/^(\w+)\s+x ([\d.]+) to ([\d.]+), y ([\d.]+) to ([\d.]+)$/)!;
				return [m[1], m.slice(2).map(Number)];
			})
	);
const printed = (l: ReturnType<typeof layout>) =>
	Object.fromEntries(
		l.panels.map((p) => {
			const b = l.position[p]!;
			return [p, [b.x0, b.x1, b.y0, b.y1].map((v) => Number(v.toFixed(3)))];
		})
	);
const spaceLine = (out: string) => out.trim().split('\n').at(-1);

/** Every state of the lesson in one Python run: each Axes' position and its decorations in points. */
const probe = () => String.raw`${examples.preamble}
import json, matplotlib
matplotlib.use("Agg")

DRAW = ${JSON.stringify(examples.none.split('\n').filter((l) => l.startsWith('axd[')))}
for grid, mosaic in json.loads(${JSON.stringify(JSON.stringify(GRIDS))}).items():
    for engine in ${JSON.stringify(LAYOUTS)}:
        for width in ${JSON.stringify(WIDTHS)}:
            fig, axd = plt.subplot_mosaic(mosaic, figsize=(width, width * 0.75), layout=None if engine == "none" else engine)
            for line in DRAW:
                if line.split('"')[1] in axd:
                    exec(line)
            fig.draw_without_rendering()
            r = fig.canvas.get_renderer()
            s = 72 / fig.dpi
            out = {}
            for name, ax in axd.items():
                p = ax.get_position()
                bb, tb = ax.get_window_extent(r), ax.get_tightbbox(r)
                out[name] = {"pos": [p.x0, p.x1, p.y0, p.y1], "deco": [(bb.x0 - tb.x0) * s, (tb.x1 - bb.x1) * s, (bb.y0 - tb.y0) * s, (tb.y1 - bb.y1) * s]}
            print(json.dumps({"grid": grid, "engine": engine, "width": width, "axes": out}))
            plt.close(fig)
`;

describe.skipIf(!hasVenvPython())('matplotlib in .venv', () => {
	it('in every state each Axes sits where layout() puts it, with the measured decorations', () => {
		const got = runSnippet(probe())
			.trim()
			.split('\n')
			.map(
				(l) =>
					JSON.parse(l) as {
						grid: Grid;
						engine: 'none' | 'constrained';
						width: number;
						axes: Record<Panel, { pos: number[]; deco: number[] }>;
					}
			);
		expect(got).toHaveLength(GRID_NAMES.length * LAYOUTS.length * WIDTHS.length);
		for (const g of got) {
			const want = layout(g.grid, g.engine, g.width);
			const where = `${g.grid}, ${g.engine}, ${g.width} in`;
			expect(Object.keys(g.axes).sort(), where).toEqual([...want.panels].sort());
			for (const p of want.panels) {
				const b = want.position[p]!;
				const pos = g.axes[p].pos;
				[b.x0, b.x1, b.y0, b.y1].forEach((v, i) =>
					expect(pos[i], `${where}, ${p}`).toBeCloseTo(v, 5)
				);
				const d = want.deco[p]!;
				[d.left, d.right, d.bottom, d.top].forEach((v, i) =>
					expect(Math.abs(g.axes[p].deco[i] - v), `${where}, ${p} deco ${i}`).toBeLessThan(0.02)
				);
			}
		}
	}, 120_000); // 44 figures in one run

	it('no engine: the positions at the default fractions, the title runs into the x label', () => {
		const out = runSnippet(examples.none);
		expect(positions(out)).toEqual(printed(layout('square', 'none', 8)));
		expect(positions(out).season).toEqual([0.125, 0.477, 0.53, 0.88]);
		expect(spaceLine(out)).toBe('title runs into the x label: True');
		expect(runFigures(examples.none).figures).toHaveLength(1);
	});

	it('constrained: the Axes moved out to the edges, 6 pt between title and x label', () => {
		const out = runSnippet(examples.constrained);
		expect(positions(out)).toEqual(printed(layout('square', 'constrained', 8)));
		expect(positions(out).season).toEqual([0.086, 0.5, 0.579, 0.956]);
		expect(spaceLine(out)).toBe('title runs into the x label: False');
	});

	it('plt.subplots gives a 2 × 2 array, subplot_mosaic a dict; the season spans two columns', () => {
		expect(runSnippet(examples.grid).trim().split('\n')).toEqual([
			'ndarray (2, 2)',
			'range(1, 2) range(0, 1)',
			"['season', 'wings', 'nets']",
			'range(0, 1) range(0, 2)'
		]);
	});

	it('TryThis: subplots_adjust(hspace=0.5) moves the rows apart, the overlap is gone', () => {
		const out = runSnippet(tryAdjust);
		expect(spaceLine(out)).toBe('title runs into the x label: False');
		// cells: 0.77 H / 2.5, the gap half a cell: 66.53 pt, the text needs 47.24
		expect(((0.77 * 432) / 2.5) * 0.5).toBeCloseTo(66.53, 2);
		expect(positions(out).season).toEqual([0.125, 0.477, 0.572, 0.88]);
	});

	it('TryThis: at 5 × 3.75 in the fractions stay and the overlap grows; constrained shrinks the Axes', () => {
		const out = runSnippet(trySmall);
		expect(positions(out)).toEqual(positions(runSnippet(examples.none)));
		expect(spaceLine(out)).toBe('title runs into the x label: True');
		expect(titleGap(layout('square', 'none', 5), 'season', 'nets')).toBe(-28.34);
		const c = runSnippet(trySmallConstrained);
		expect(spaceLine(c)).toBe('title runs into the x label: False');
		expect(positions(c)).toEqual(printed(layout('square', 'constrained', 5)));
		// the text keeps its size: the Axes cover 44 %, less than the default fractions' 49 %
		expect(Math.round(layout('square', 'constrained', 5).axesShare * 100)).toBe(44);
	});

	it('fig.tight_layout() also makes room: the title and the x label no longer overlap', () => {
		const tight = examples.none.replace(
			'fig.draw_without_rendering()',
			'fig.tight_layout()\nfig.draw_without_rendering()'
		);
		expect(spaceLine(runSnippet(tight))).toBe('title runs into the x label: False');
	});

	it('TryThis: width_ratios=[2, 1] makes the left column’s Axes twice as wide', () => {
		const p = positions(runSnippet(tryRatios));
		const w = (k: string) => p[k][1] - p[k][0];
		expect(Math.abs(w('season') / w('wings') - 2)).toBeLessThan(0.1);
		expect(p.season).toEqual([0.086, 0.638, 0.579, 0.956]);
	});
});
