// Pins every number content.{en,de}.md and the lesson state: the goldcrests' range, the fitted line's
// ends, the y axis of each chart and how much of its height the line climbs, the drawing order of the
// layered charts, the zorder snippet's printout and figures, what each TryThis edit gives (zorder=2,
// regplot's band, resolve_scale on the layers), that the three-library panel is what the grammar
// engine writes (plotly refuses the fit), and every chart crosschecked in .venv.
import { describe, expect, it } from 'vitest';
import * as vega from 'vega';
import { compile, type TopLevelSpec } from 'vega-lite';
import { codegen, LIBRARIES } from '#lib/gg/codegen/index.ts';
import { crosscheck } from '#lib/gg/crosscheck.ts';
import { render } from '#lib/gg/render.ts';
import { vegaFigure } from '#lib/gg/vega.ts';
import { validate } from '#lib/gg/spec.ts';
import { docMembers, usedMembers } from '#lib/docs/index.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import meta from './meta.ts';
import { CHARTS, LINE_COLOR } from './layers.ts';

const round = (v: number, d: number) => Math.round(v * 10 ** d) / 10 ** d;
const line = render(CHARTS.lineOnTop).panels[0].series[0].points;
/** How much of the y axis' height the line climbs, in % (Altair's axis). */
const rise = (name: keyof typeof CHARTS) => {
	const [lo, hi] = render(CHARTS[name]).y.domain as [number, number];
	return Math.round((100 * (line[1].y - line[0].y)) / (hi - lo));
};

describe('the charts, as the lesson shows them', () => {
	it('the points: 421 birds from 4.8 to 7.1 g, on a y axis of 4.8–7.2 g', () => {
		const p = render(CHARTS.points).panels[0].points;
		expect(p).toHaveLength(421);
		expect([Math.min(...p.map((q) => q.y)), Math.max(...p.map((q) => q.y))]).toEqual([4.8, 7.1]);
		expect(render(CHARTS.points).y.domain).toEqual([4.8, 7.2]);
	});

	it('the line: 5.67 g at 3:50 to 6.25 g at 16:31, 0.58 g; alone on 5.65–6.3 g, 89 % of the height', () => {
		expect(line.map((q) => round(q.x, 4))).toEqual([3.8333, 16.5167]);
		expect([3 + 50 / 60, 16 + 31 / 60].map((v) => round(v, 4))).toEqual([3.8333, 16.5167]);
		expect(line.map((q) => round(q.y, 2))).toEqual([5.67, 6.25]);
		expect(round(line[1].y - line[0].y, 2)).toBe(0.58);
		expect(render(CHARTS.fit).y.domain).toEqual([5.65, 6.3]);
		expect(rise('fit')).toBe(89);
	});

	it('both: one shared y axis of 4.8–7.2 g, the same line climbs 24 % of it', () => {
		for (const name of ['lineOnTop', 'pointsOnTop'] as const) {
			const r = render(CHARTS[name]);
			expect(r.y.domain).toEqual([4.8, 7.2]);
			expect(r.panels[0].points).toHaveLength(421);
			expect(r.panels[0].series[0].points).toEqual(line);
			expect(r.panels[0].series[0].color).toBe(LINE_COLOR);
		}
		expect(rise('lineOnTop')).toBe(24);
	});

	it('the layers in their drawing order, bottom first', () => {
		expect(CHARTS.lineOnTop.layer!.map((l) => l.mark)).toEqual(['point', 'line']);
		expect(CHARTS.pointsOnTop.layer!.map((l) => l.mark)).toEqual(['line', 'point']);
		for (const s of Object.values(CHARTS)) expect(validate(s)).toEqual([]);
	});
});

describe('the code', () => {
	it('the three-library panel is what the engine writes for the line on top; plotly refuses', () => {
		for (const lib of LIBRARIES) {
			const g = codegen(CHARTS.lineOnTop, lib);
			if (lib === 'plotly') expect(g.ok).toBe(false);
			else expect(g.ok && g.code, lib).toBe(examples.libraries[lib as 'altair']);
		}
		expect(Object.keys(examples.libraries)).toEqual(['matplotlib', 'seaborn', 'altair']);
	});

	it('points on top: matplotlib and seaborn need zorder=3, Altair swaps the sum', () => {
		const code = (lib: 'matplotlib' | 'seaborn' | 'altair') => {
			const g = codegen(CHARTS.pointsOnTop, lib);
			return g.ok ? g.code : '';
		};
		expect(code('matplotlib')).toContain(
			'ax.scatter(captures["hour"], captures["mass_g"], zorder=3)'
		);
		expect(code('seaborn')).toContain('scatter_kws=dict(zorder=3)');
		expect(code('altair').trim().split('\n').at(-1)).toBe('line + points');
	});

	it('every chart has Altair code, and meta.docs covers every call in every snippet', () => {
		const documented = new Set(meta.docs.flatMap(docMembers));
		const codes = [examples.zorder, ...Object.values(examples.libraries)];
		for (const s of Object.values(CHARTS)) {
			const g = codegen(s, 'altair');
			expect(g.ok).toBe(true);
			if (g.ok) codes.push(g.code);
		}
		const tryThis = '(points + line).resolve_scale(y="independent")';
		const missing = new Set(
			[...codes, tryThis].flatMap(usedMembers).filter((m) => !documented.has(m))
		);
		expect([...missing]).toEqual([]);
	});
});

crosscheck('layers: every chart the lesson draws', CHARTS);

describe.skipIf(!hasVenvPython())('the zorder snippet, run in .venv', () => {
	it('prints the zorders: the line 2, the points 1 (left) and 3 (right)', () => {
		const out = runSnippet(examples.zorder).trim().split('\n');
		expect(out).toEqual([
			"scatter called last [('Line2D', 2), ('PathCollection', 1)]",
			"scatter called last, zorder=3 [('Line2D', 2), ('PathCollection', 3)]"
		]);
	});

	it('draws the points under the line on the left, over it on the right', () => {
		const panels = runFigures(examples.zorder).figures[0].figspec!.panels;
		expect(panels.map((p) => p.order)).toEqual([
			['point', 'line'],
			['line', 'point']
		]);
	});

	it('TryThis: zorder=2 ties with the line, and the later call (the scatter) lies on top', () => {
		const code = examples.zorder.replace('zorder=3)', 'zorder=2)');
		expect(code).not.toBe(examples.zorder);
		const panels = runFigures(code).figures[0].figspec!.panels;
		expect(panels[1].order).toEqual(['line', 'point']);
	});

	it('TryThis: regplot without ci=None adds a band between the points and the line', () => {
		const code = examples.libraries.seaborn.replace('ci=None, ', '');
		expect(code).not.toBe(examples.libraries.seaborn);
		const p = runFigures(code).figures[0].figspec!.panels[0];
		expect(p.order).toEqual(['point', 'area', 'line']);
	});
});

describe.skipIf(!hasVenvPython())('Altair, run in .venv', () => {
	it('TryThis: resolve_scale on the layers gives the line its own axis, 5.65–6.3 g, on the right', async () => {
		const code = examples.libraries.altair.replace(
			/\npoints \+ line$/,
			'\n(points + line).resolve_scale(y="independent")'
		);
		expect(code).not.toBe(examples.libraries.altair);
		const { figures } = runFigures(code);
		const vl = (figures[0] as unknown as { parsed: TopLevelSpec }).parsed;
		const compiled = compile(vl).spec;
		const view = new vega.View(vega.parse(compiled), { renderer: 'none' });
		await view.runAsync();
		const domain = (name: string) => (view.scale(name) as { domain(): number[] }).domain();
		expect(domain('layer_0_y')).toEqual([4.8, 7.2]);
		expect(domain('layer_1_y')).toEqual([5.65, 6.3]);
		const axes = (compiled as { axes?: { scale: string; orient: string }[] }).axes ?? [];
		const orientOf = (scale: string) => axes.find((a) => a.scale === scale)?.orient;
		expect([orientOf('layer_0_y'), orientOf('layer_1_y')]).toEqual(['left', 'right']);
		// the shared chart, for comparison: one y scale for both layers
		const shared = await vegaFigure(
			(runFigures(examples.libraries.altair).figures[0] as unknown as { parsed: TopLevelSpec })
				.parsed
		);
		expect(shared.y.domain).toEqual([4.8, 7.2]);
		expect(shared.panels[0].order).toEqual(['point', 'line']);
	});
});
