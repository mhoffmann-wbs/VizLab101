// Pins what the lesson counts and content.{en,de}.md states: the cluttered chart's grid lines, ticks,
// legend entries, frame and colours against the figure matplotlib draws in .venv; the default frames
// and grids of matplotlib, plotly and Vega-Lite; and the bars, numbers and title of the decluttered
// chart in all four libraries.
import * as vega from 'vega';
import { compile, type TopLevelSpec } from 'vega-lite';
import { describe, expect, it } from 'vitest';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import {
	ALL_DONE,
	CYCLE_COLOR,
	NETS,
	NONE_DONE,
	ONE_COLOR,
	PER_NET,
	STEPS,
	TOP,
	TOTAL,
	Y,
	elements,
	inventory
} from './clutter.ts';

describe('the counts', () => {
	it('12 nets, 4,499 captures; N01 the most with 851, N06 the fewest with 121', () => {
		expect(NETS).toHaveLength(12);
		expect(TOTAL).toBe(4499);
		expect([TOP.net, TOP.n]).toEqual(['N01', 851]);
		expect(PER_NET.find((c) => c.net === 'N06')!.n).toBe(121);
	});

	it('matplotlib’s y axis: 0 to 893.55, ticks 0 to 800 by 100', () => {
		expect(Y.domain[0]).toBe(0);
		expect(Y.domain[1]).toBeCloseTo(893.55, 6);
		expect(Y.ticks).toEqual([0, 100, 200, 300, 400, 500, 600, 700, 800]);
	});

	it('tab10 repeats: N11 gets N01’s blue, N12 N02’s orange; one colour is the first bar’s', () => {
		expect(CYCLE_COLOR.N11).toBe(CYCLE_COLOR.N01);
		expect(CYCLE_COLOR.N12).toBe(CYCLE_COLOR.N02);
		expect(ONE_COLOR).toBe('#1f77b4');
	});
});

describe('the inventory', () => {
	it('cluttered: 2 frame + 21 grid + 26 legend + 21 ticks + 11 y axis + 14 x axis = 95; 10 colours', () => {
		const inv = inventory(NONE_DONE);
		expect(inv).toEqual({
			frame: 2,
			grid: 21,
			legend: 26,
			ticks: 21,
			values: 11,
			xaxis: 14,
			colours: 10
		});
		expect(elements(inv)).toBe(95);
	});

	it('decluttered: 12 numbers on the bars + 14 x axis = 26; 1 colour', () => {
		const inv = inventory(ALL_DONE);
		expect(elements(inv)).toBe(26);
		expect(inv.colours).toBe(1);
	});

	it('each step removes its own kind; the y axis step takes its ticks along', () => {
		const one = (s: (typeof STEPS)[number]) => elements(inventory({ ...NONE_DONE, [s]: true }));
		expect(STEPS.map((s) => [s, 95 - one(s)])).toEqual([
			['frame', 2],
			['grid', 21],
			['legend', 26],
			['colour', 0],
			['ticks', 21],
			['yaxis', 9 + 11 - 12]
		]);
	});
});

describe.skipIf(!hasVenvPython())('the Python', () => {
	it('the cluttered figure: 12 + 9 grid lines, 12 legend entries, 4 spines, 10 colours', () => {
		const out = runSnippet(
			examples.cluttered.replace('plt.show()', '') +
				String.raw`
import matplotlib as mpl
fig.canvas.draw()
lo, hi = ax.get_ylim()
inside = [t for t in ax.get_yticks() if lo - 1e-9 <= t <= hi + 1e-9]
print("ygrid", len(inside), "xgrid", sum(l.get_visible() for l in ax.xaxis.get_gridlines()))
print("legend", len(ax.get_legend().get_texts()))
print("spines", sum(s.get_visible() for s in ax.spines.values()))
print("colours", len({p.get_facecolor() for p in ax.patches}))
print("ylim", round(hi, 2))
print("default grid", mpl.rcParams["axes.grid"])`
		);
		expect(out.trim().split('\n')).toEqual([
			'ygrid 9 xgrid 12',
			'legend 12',
			'spines 4',
			'colours 10',
			'ylim 893.55',
			'default grid False'
		]);
	});

	it('TryThis: grid on y only keeps the 9 horizontal lines; one ax.bar call without a colour is C0, #1f77b4', () => {
		const grid = runSnippet(
			examples.cluttered
				.replace('ax.grid(True)', 'ax.grid(True, axis="y")')
				.replace('plt.show()', '') +
				String.raw`
fig.canvas.draw()
lo, hi = ax.get_ylim()
print(sum(l.get_visible() for t, l in zip(ax.get_yticks(), ax.yaxis.get_gridlines()) if lo - 1e-9 <= t <= hi + 1e-9), sum(l.get_visible() for l in ax.xaxis.get_gridlines()))`
		);
		expect(grid.trim()).toBe('9 0');
		const one = runSnippet(
			examples.libraries.matplotlib.replace(', color="#1f77b4"', '').replace('plt.show()', '') +
				String.raw`
import matplotlib.colors as mc
print(sorted({mc.to_hex(p.get_facecolor()) for p in ax.patches}))`
		);
		expect(one.trim()).toBe("['#1f77b4']");
	});

	it('plotly’s default template: grey-blue background, white grid; simple_white: no grid, a line on each axis', () => {
		const out = runSnippet(String.raw`import plotly.io as pio
p = pio.templates["plotly"].layout
s = pio.templates["simple_white"].layout
print(p.plot_bgcolor, p.yaxis.gridcolor)
print(s.plot_bgcolor, s.xaxis.showgrid, s.yaxis.showgrid, s.xaxis.showline, s.yaxis.showline)`);
		expect(out.trim().split('\n')).toEqual(['#E5ECF6 white', 'white False False True True']);
	});

	it('every library: 12 bars from N01 to N12, the finding as the title', () => {
		for (const [lib, code] of Object.entries(examples.libraries)) {
			const { figures } = runFigures(code);
			expect(figures, lib).toHaveLength(1);
			const fs = figures[0].figspec!;
			expect(fs.title, lib).toBe('N01 caught the most birds: 851 of 4,499');
			expect(fs.x.categories, lib).toEqual(NETS);
			const bar = fs.panels[0].marks.find((m) => m.kind === 'bar');
			expect(bar, lib).toBeDefined();
			if (lib !== 'altair') expect(bar!.n, lib).toBe(12);
		}
	});

	it('matplotlib and seaborn: three spines gone, no y axis, the counts on the bars', () => {
		for (const lib of ['matplotlib', 'seaborn'] as const) {
			const out = runSnippet(
				examples.libraries[lib].replace('plt.show()', '') +
					String.raw`
import matplotlib.pyplot as plt
ax = plt.gca()
print([k for k, s in ax.spines.items() if s.get_visible()], ax.yaxis.get_visible())
print([t.get_text() for t in ax.texts][:3], ax.xaxis.get_major_ticks()[0].tick1line.get_markersize())`
			);
			expect(out.trim().split('\n'), lib).toEqual([
				"['bottom'] False",
				"['851', '659', '541'] 0.0"
			]);
		}
	});
});

describe('Vega-Lite defaults (headless)', () => {
	async function roles(spec: TopLevelSpec) {
		const view = new vega.View(vega.parse(compile(spec).spec), { renderer: 'none' });
		await view.runAsync();
		type N = { role?: string; items?: N[]; stroke?: string };
		const found: Record<string, N[]> = {};
		const walk = (n: N) => {
			if (n.role) (found[n.role] ??= []).push(n);
			n.items?.forEach(walk);
		};
		walk((view.scenegraph() as unknown as { root: N }).root);
		return found;
	}
	const data = { values: PER_NET.map((c) => ({ net_id: c.net, count: c.n })) };

	it('a frame in #ddd round the view, and a grid only on the quantitative axis', async () => {
		const r = await roles({
			data,
			mark: 'bar',
			encoding: {
				x: { field: 'net_id', type: 'nominal' },
				y: { field: 'count', type: 'quantitative' }
			}
		} as TopLevelSpec);
		expect(r.frame[0].items![0].stroke).toBe('#ddd');
		expect(r['axis-grid']).toHaveLength(1);
	});

	it('stroke=None takes the frame away, axis=None the y axis and its grid', async () => {
		const r = await roles({
			data,
			mark: 'bar',
			encoding: {
				x: { field: 'net_id', type: 'nominal' },
				y: { field: 'count', type: 'quantitative', axis: null }
			},
			config: { view: { stroke: null } }
		} as TopLevelSpec);
		expect(r.frame[0].items![0].stroke).toBeFalsy();
		expect(r['axis-grid']).toBeUndefined();
	});
});
