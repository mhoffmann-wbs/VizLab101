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
import { DAYS, PER_DAY, RATIOS, STATES, WIND, key, sizeIn } from './ratios.ts';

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
		const codes = [
			examples.none,
			examples.constrained,
			examples.grid,
			tryAdjust,
			tryRatios,
			examples.ratios,
			examples.gridspec,
			...Object.values(tryPanels)
		];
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

// ---------------------------------------------------------------- the second example

/** The TryThis edits of the two-panel figure. */
const tryPanels = {
	even: examples.ratios.replace('[3, 1]', '[1, 1]'),
	own: examples.ratios.replace('sharex=True', 'sharex=False'),
	tight: examples.ratios.replace('layout="constrained"', 'layout="tight"'),
	tightBoth: examples.ratios
		.replace('layout="constrained"', 'layout="tight"')
		.replace('ax=bottom', 'ax=[top, bottom]'),
	aspect: examples.ratios.replace('label="temperature (°C)"', 'label="temperature (°C)", aspect=8')
};
const WARNING =
	'This figure includes Axes that are not compatible with tight_layout, so results might be incorrect.';

/** What the two-panel snippets print per Axes: name → [x0, x1, y0, y1, tick labels]. */
const panels = (out: string) =>
	Object.fromEntries(
		out
			.trim()
			.split('\n')
			.filter((l) => /^(top|bottom)\s+x /.test(l))
			.map((l) => {
				const m = l.match(
					/^(\w+)\s+x ([\d.]+) to ([\d.]+), y ([\d.]+) to ([\d.]+), (\d+) x tick labels$/
				)!;
				return [m[1], m.slice(2).map(Number)];
			})
	);
const lastLine = (out: string) => out.trim().split('\n').at(-1);

/** The snippet's warnings, as the Python panel would show them. */
const withWarnings = (code: string) => String.raw`import warnings
warnings.simplefilter("always")
_seen = []
warnings.showwarning = lambda m, c, *a, **k: _seen.append(str(m))
${code.replace('plt.show()', '')}
print("WARNINGS", _seen)`;

describe('the two panels, as the lesson draws them', () => {
	it('the data: 246 days, 4,499 captures, at most 286 a day, wind up to 20 kn', () => {
		expect(DAYS).toBe(246);
		expect(PER_DAY).toHaveLength(246);
		expect(PER_DAY.reduce((a, b) => a + b, 0)).toBe(4499);
		expect(Math.max(...PER_DAY)).toBe(286);
		expect(Math.max(...WIND)).toBe(20);
		expect(WIND.every((k) => k > 0)).toBe(true);
	});

	it('the Axes keep the height ratio in every state (the text costs no height in it)', () => {
		for (const r of RATIOS)
			for (const shared of [true, false])
				for (const bar of [true, false]) {
					const st = STATES[key(r, shared, bar)];
					expect(sizeIn(st.top).h / sizeIn(st.bottom).h, key(r, shared, bar)).toBeCloseTo(r, 1);
					expect(st.top[0]).toBe(st.bottom[0]);
					expect(st.top[2]).toBe(st.bottom[2]);
				}
	});

	it('the numbers in the text', () => {
		const at = (r: number, shared: boolean, bar: boolean) => STATES[key(r, shared, bar)];
		const fix = (v: number, d: number) => v.toFixed(d);
		// 3 : 1, shared, with a colour bar: 3.77 and 1.26 in, 3 : 1
		const def = at(3, true, true);
		expect([fix(sizeIn(def.top).h, 2), fix(sizeIn(def.bottom).h, 2)]).toEqual(['3.77', '1.26']);
		expect(fix(sizeIn(def.top).h / sizeIn(def.bottom).h, 1)).toBe('3.0');
		// sharex gives the upper Axes 3.65 in → 3.77 in
		expect(fix(sizeIn(at(3, false, true).top).h, 2)).toBe('3.65');
		// the colour bar takes width from both panels: 6.49 in with, 7.36 in without
		expect([
			fix(sizeIn(def.top).w, 2),
			fix(sizeIn(def.bottom).w, 2),
			fix(sizeIn(at(3, true, false).top).w, 2)
		]).toEqual(['6.49', '6.49', '7.36']);
		// a colour bar a twentieth as wide as long: 9.0, 4.5, 3.6 pt at 1 : 1, 3 : 1, 4 : 1
		const barPt = (r: number) => fix((sizeIn(at(r, true, true).bar!).h * 72) / 20, 1);
		expect([barPt(1), barPt(3), barPt(4)]).toEqual(['9.0', '4.5', '3.6']);
		// the TryThis numbers
		expect(at(1, true, true).top[1]).toBe(0.5371);
		expect(fix(sizeIn(at(1, true, true).top).h / 6, 3)).toBe('0.419');
		expect(at(3, false, true).top[1]).toBe(0.3468);
		expect(fix(sizeIn(at(3, false, true).bottom).h / 6, 3)).toBe('0.203');
		expect(fix(sizeIn(def.bottom).h / 6, 3)).toBe('0.209');
		expect(fix(sizeIn(def.top).h / 6, 3)).toBe('0.628');
	});
});

describe.skipIf(!hasVenvPython())('the two panels in .venv', () => {
	it('all 16 states of the lesson: each Axes where ratios.ts has it, the colour bar a twentieth as wide', () => {
		// One Python process per state: in one process, the figures after the first come out up to
		// 0.001 different at the colour bar's side, so the table is the fresh-process value, which is
		// also what the Python panel gives.
		const got: Record<
			string,
			{ top: number[]; bottom: number[]; bar?: number[]; ticks: number[] }
		> = {};
		for (const r of RATIOS)
			for (const shared of [true, false])
				for (const bar of [true, false]) {
					let code = examples.ratios
						.replace('[3, 1]', `[${r}, 1]`)
						.replace('sharex=True', `sharex=${shared ? 'True' : 'False'}`)
						.replace('plt.show()', '');
					if (!bar) code = code.replace(/fig\.colorbar.*\n/, '');
					code += String.raw`
import json
ext = lambda a: [float(v) for v in a.get_position().extents]
shown = lambda a: sum(t.get_visible() and t.get_text() != "" for t in a.get_xticklabels())
d = {"top": ext(top), "bottom": ext(bottom), "ticks": [shown(top), shown(bottom)]}
if len(fig.axes) == 3:
    d["bar"] = ext(fig.axes[2])
print("JSON", json.dumps(d))`;
					got[key(r, shared, bar)] = JSON.parse(lastLine(runSnippet(code))!.slice(5));
				}
		expect(Object.keys(got).sort()).toEqual(Object.keys(STATES).sort());
		for (const [id, want] of Object.entries(STATES)) {
			const g = got[id];
			for (const part of ['top', 'bottom', 'bar'] as const) {
				expect(g[part] === undefined, `${id} ${part}`).toBe(want[part] === undefined);
				want[part]?.forEach((v, i) =>
					expect(Math.abs(g[part]![i] - v), `${id} ${part}[${i}]`).toBeLessThan(6e-5)
				);
			}
			// sharex hides the upper panel's 8 tick labels; without it both show them
			expect(g.ticks, id).toEqual(id.includes('-shared-') ? [0, 8] : [8, 8]);
			if (g.bar) {
				const w = (g.bar[2] - g.bar[0]) * 8;
				const h = (g.bar[3] - g.bar[1]) * 6;
				expect(w / h, id).toBeCloseTo(0.05, 2);
				expect(g.bar[1]).toBeCloseTo(g.bottom[1], 6);
				expect(g.bar[3]).toBeCloseTo(g.bottom[3], 6);
			}
		}
	}, 120_000);

	it('the snippet: positions, 3 : 1, one x tick row; the same from a GridSpec', () => {
		const out = runSnippet(examples.ratios);
		const p = panels(out);
		expect(p.top).toEqual([0.075, 0.886, 0.328, 0.956, 0]);
		expect(p.bottom).toEqual([0.075, 0.886, 0.09, 0.3, 8]);
		expect(runFigures(examples.ratios).figures).toHaveLength(1);
		// the GridSpec figure prints the same lines
		expect(runSnippet(examples.gridspec)).toBe(out);
		// the figure-wide x label, the shared axis, the colour bar's label and its Axes
		const check = runSnippet(
			examples.ratios.replace(
				'plt.show()',
				'print(fig._supxlabel.get_text(), top.get_shared_x_axes().joined(top, bottom), fig.axes[2].get_ylabel(), len(fig.axes))'
			)
		);
		expect(lastLine(check)).toBe('date, 2026 True temperature (°C) 3');
	});

	it('TryThis: [1, 1] gives two panels of 0.419, the upper one from 0.537', () => {
		const p = panels(runSnippet(tryPanels.even));
		expect(p.top.slice(2, 4)).toEqual([0.537, 0.956]);
		expect(p.bottom.slice(2, 4)).toEqual([0.09, 0.509]);
	});

	it('TryThis: sharex=False brings the upper tick labels back and shrinks the upper Axes', () => {
		const p = panels(runSnippet(tryPanels.own));
		expect(p.top[4]).toBe(8);
		expect(p.top.slice(2, 4)).toEqual([0.347, 0.956]);
		expect(p.bottom.slice(2, 4)).toEqual([0.09, 0.293]);
	});

	it('TryThis: layout="tight" misaligns the panels; a colour bar on both warns', () => {
		const tight = runSnippet(withWarnings(tryPanels.tight));
		expect([panels(tight).top[1], panels(tight).bottom[1]]).toEqual([0.981, 0.803]);
		expect(lastLine(tight)).toBe('WARNINGS []');
		const both = runSnippet(withWarnings(tryPanels.tightBoth));
		expect([panels(both).top[1], panels(both).bottom[1]]).toEqual([0.981, 0.981]);
		expect(lastLine(both)).toBe(`WARNINGS ['${WARNING}']`);
		// constrained layout doesn't warn about the same colour bar
		const constrained = runSnippet(
			withWarnings(examples.ratios.replace('ax=bottom', 'ax=[top, bottom]'))
		);
		expect(lastLine(constrained)).toBe('WARNINGS []');
	});

	it('TryThis: aspect=8 makes the colour bar wider, the panels end at 0.874', () => {
		const p = panels(runSnippet(tryPanels.aspect));
		expect([p.top[1], p.bottom[1]]).toEqual([0.874, 0.874]);
	});
});
