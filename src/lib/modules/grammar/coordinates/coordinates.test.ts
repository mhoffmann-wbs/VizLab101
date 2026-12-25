// Pins every number content.{en,de}.md and the lesson state: the days per wind direction, the order
// of the eight directions in each chart, how many compass neighbours sit side by side, the wedges'
// lengths and areas, the first snippet's printout (and what deleting its two set_theta lines does),
// what each TryThis edit gives (a sqrt radius in Altair, plotly without category_orders), that
// Vega-Lite starts a wedge at north rather than centring it, that the three-library panel is what the
// grammar engine writes (seaborn refuses), and every chart crosschecked in .venv.
import { describe, expect, it } from 'vitest';
import * as vega from 'vega';
import { compile, type TopLevelSpec } from 'vega-lite';
import { codegen, LIBRARIES } from '#lib/gg/codegen/index.ts';
import { crosscheck } from '#lib/gg/crosscheck.ts';
import { render } from '#lib/gg/render.ts';
import { validate } from '#lib/gg/spec.ts';
import { vegaFigure } from '#lib/gg/vega.ts';
import { docMembers, usedMembers } from '#lib/docs/index.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import meta from './meta.ts';
import { ALPHABETICAL, CHARTS, COMPASS, neighbours } from './coordinates.ts';

const DAYS = { N: 14, NE: 31, E: 28, SE: 27, S: 58, SW: 95, W: 73, NW: 39 };
const round = (v: number, d: number) => Math.round(v * 10 ** d) / 10 ** d;

describe('the charts, as the lesson shows them', () => {
	it('365 days: SW 95, W 73, …, N 14; SW and W together 168', () => {
		for (const name of Object.keys(CHARTS)) {
			const bars = render(CHARTS[name]).panels[0].bars;
			expect(Object.fromEntries(bars.map((b) => [b.x, b.y1])), name).toEqual(DAYS);
		}
		expect(Object.values(DAYS).reduce((a, b) => a + b, 0)).toBe(365);
		expect(DAYS.SW + DAYS.W).toBe(168);
	});

	it('the order: alphabetical (E, N, NE, …) by default, the compass with sort', () => {
		expect(ALPHABETICAL).toEqual(['E', 'N', 'NE', 'NW', 'S', 'SE', 'SW', 'W']);
		expect(render(CHARTS.barsAlphabetical).x.domain).toEqual(ALPHABETICAL);
		expect(render(CHARTS.roseAlphabetical).x.domain).toEqual(ALPHABETICAL);
		expect(render(CHARTS.barsCompass).x.domain).toEqual(COMPASS);
		expect(render(CHARTS.roseCompass).x.domain).toEqual(COMPASS);
		expect(render(CHARTS.roseCompass).polar).toBe(true);
		expect(render(CHARTS.barsCompass).polar).toBe(false);
		for (const s of Object.values(CHARTS)) expect(validate(s)).toEqual([]);
	});

	it('compass neighbours side by side: 3 and 7 of 8 on bars, 3 and 8 of 8 round the circle', () => {
		const count = (name: keyof typeof CHARTS, coord: 'cartesian' | 'polar') =>
			neighbours(render(CHARTS[name]).x.domain as string[], coord);
		expect(count('barsAlphabetical', 'cartesian')).toEqual([
			['N', 'NE'],
			['S', 'SE'],
			['SW', 'W']
		]);
		expect(count('roseAlphabetical', 'polar')).toHaveLength(3);
		expect(count('barsCompass', 'cartesian')).toHaveLength(7);
		// (the pair the straight axis cuts: NW and N, at its two ends)
		expect(count('barsCompass', 'cartesian')).not.toContainEqual(['NW', 'N']);
		expect(count('roseCompass', 'polar').at(-1)).toEqual(['NW', 'N']);
		expect(count('roseCompass', 'polar')).toHaveLength(8);
	});

	it('SW is 6.8 times as long as N with 46 times the area; with a sqrt radius 2.6 times', () => {
		expect(round(DAYS.SW / DAYS.N, 1)).toBe(6.8);
		expect(Math.round((DAYS.SW / DAYS.N) ** 2)).toBe(46);
		expect(round(Math.sqrt(DAYS.SW / DAYS.N), 1)).toBe(2.6);
	});
});

describe('the code', () => {
	it('the three-library panel is what the engine writes for the compass rose; seaborn refuses', () => {
		for (const lib of LIBRARIES) {
			const g = codegen(CHARTS.roseCompass, lib);
			if (lib === 'seaborn') expect(g.ok).toBe(false);
			else expect(g.ok && g.code, lib).toBe(examples.libraries[lib as 'altair']);
		}
		expect(Object.keys(examples.libraries)).toEqual(['matplotlib', 'plotly', 'altair']);
	});

	it('every chart has Altair code, and meta.docs covers every call in every snippet', () => {
		const documented = new Set(meta.docs.flatMap(docMembers));
		const codes = [examples.sameCall, ...Object.values(examples.libraries)];
		for (const s of Object.values(CHARTS)) {
			const g = codegen(s, 'altair');
			expect(g.ok).toBe(true);
			if (g.ok) codes.push(g.code);
		}
		const tryThis = 'radius=alt.Radius("count():Q", scale=alt.Scale(type="sqrt"))';
		const missing = new Set(
			[...codes, tryThis].flatMap(usedMembers).filter((m) => !documented.has(m))
		);
		expect([...missing]).toEqual([]);
	});
});

crosscheck('coordinates: every chart the lesson draws', CHARTS);

/** The edits the TryThis tasks ask for. */
const noThetaLines = examples.sameCall.replace(/\nright\.set_theta[^\n]*/g, '');
const sqrtRadius = examples.libraries.altair.replace(
	'radius="count():Q",',
	'radius=alt.Radius("count():Q", scale=alt.Scale(type="sqrt")),'
);
const noCategoryOrders = examples.libraries.plotly.replace(/, category_orders=\{[^}]*\}/, '');

describe.skipIf(!hasVenvPython())('the matplotlib snippet, run in .venv', () => {
	it('prints the counts, then x and y limits of both Axes', () => {
		const out = runSnippet(examples.sameCall).trim().split('\n');
		expect(out).toEqual([
			"{'N': 14, 'NE': 31, 'E': 28, 'SE': 27, 'S': 58, 'SW': 95, 'W': 73, 'NW': 39}",
			'Axes: x -0.71 to 6.20, y 0.00 to 99.75',
			'PolarAxes: x 0.00 to 6.28, y 0.00 to 99.75'
		]);
		expect(99.75).toBe(95 * 1.05);
		expect(runFigures(examples.sameCall).figures).toHaveLength(1);
	});

	it('TryThis: without the set_theta lines N is on the right, E at the top, counterclockwise; SW and NE stay', () => {
		expect(noThetaLines.split('\n')).toHaveLength(examples.sameCall.split('\n').length - 2);
		const probe = '\nprint(right.get_theta_offset(), right.get_theta_direction())';
		const read = (code: string) =>
			runSnippet(code.replace(/\nplt\.show\(\)$/, probe))
				.trim()
				.split('\n')
				.at(-1)!
				.split(' ')
				.map(Number);
		expect(read(examples.sameCall)).toEqual([Math.PI / 2, -1]);
		const [off, dir] = read(noThetaLines);
		expect([off, dir]).toEqual([0, 1]);
		// Where each direction is drawn (counterclockwise from east) against where it belongs.
		const deg = (r: number) => ((Math.round((r * 180) / Math.PI) % 360) + 360) % 360;
		const drawnAt = COMPASS.map((_, i) => deg(off + (dir * i * Math.PI) / 4));
		const belongs = COMPASS.map((_, i) => deg(Math.PI / 2 - (i * Math.PI) / 4));
		expect(drawnAt.slice(0, 3)).toEqual([0, 45, 90]); // N on the right, E at the top
		expect(COMPASS.filter((_, i) => drawnAt[i] === belongs[i])).toEqual(['NE', 'SW']);
	});
});

/** An Altair snippet's figure, rendered headless: each wedge's outer radius by direction. */
async function wedges(code: string) {
	const vl = (runFigures(code).figures[0] as unknown as { parsed: TopLevelSpec }).parsed;
	const view = new vega.View(vega.parse(compile(vl).spec), { renderer: 'none' });
	await view.runAsync();
	const out: Record<string, number> = {};
	type N = { marktype?: string; items?: N[]; datum?: { wind_dir?: string }; outerRadius?: number };
	const walk = (n: N) => {
		if (n.marktype === 'arc')
			for (const i of n.items ?? []) out[i.datum!.wind_dir!] = i.outerRadius!;
		for (const c of n.items ?? []) if (c.items) walk(c);
	};
	walk((view.scenegraph() as unknown as { root: N }).root);
	return { out, vl };
}

describe.skipIf(!hasVenvPython())('Altair and plotly, run in .venv', () => {
	it('TryThis: a sqrt radius makes SW 2.6 times as long as N (6.8 on the linear one)', async () => {
		expect(sqrtRadius).not.toBe(examples.libraries.altair);
		const linear = (await wedges(examples.libraries.altair)).out;
		const sqrt = (await wedges(sqrtRadius)).out;
		expect(round(linear.SW / linear.N, 1)).toBe(6.8);
		expect(round(sqrt.SW / sqrt.N, 1)).toBe(2.6);
	});

	it('Vega-Lite starts the first wedge at north; the turned range centres it there', async () => {
		const plain = examples.libraries.altair.replace(
			', scale=alt.Scale(range=[-half, 2 * math.pi - half])',
			''
		);
		expect(plain).not.toBe(examples.libraries.altair);
		const fig = async (code: string) =>
			vegaFigure((runFigures(code).figures[0] as unknown as { parsed: TopLevelSpec }).parsed);
		expect((await fig(plain)).coord).toEqual({ kind: 'polar', start: 22.5, clockwise: true });
		expect((await fig(examples.libraries.altair)).coord).toEqual({
			kind: 'polar',
			start: 0,
			clockwise: true
		});
	});

	it('TryThis: plotly without category_orders takes the data’s alphabetical order, E at north', () => {
		expect(noCategoryOrders).not.toBe(examples.libraries.plotly);
		const fs = runFigures(noCategoryOrders).figures[0].figspec!;
		expect(fs.x.categories).toEqual(ALPHABETICAL);
		expect(fs.coord).toEqual({ kind: 'polar', start: 0, clockwise: true });
	});
});
