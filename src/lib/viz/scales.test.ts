// The Vega-Lite (Altair) side of the scales: specs rendered headless with the vega / vega-lite runtime
// the Altair panels load (package.json), and their axis ticks, domains, band padding and bins read off.
import { describe, expect, it } from 'vitest';
import * as vega from 'vega';
import { compile, type TopLevelSpec } from 'vega-lite';
import { numbers } from '#lib/data/index.ts';
import { binValues } from './bins.ts';
import { band, categorical, mplAxis, vegaAxis } from './scales.ts';
import { mplLimits } from './ticks.ts';

async function render(spec: TopLevelSpec) {
	const compiled = compile(spec).spec;
	const view = new vega.View(vega.parse(compiled), { renderer: 'none' });
	await view.runAsync();
	return { view, compiled };
}

/** Tick values of each axis, in scenegraph order (x first, then y, for these specs). */
function axisTicks(view: vega.View): number[][] {
	const found: number[][] = [];
	(function walk(node: { role?: string; items?: unknown[] } | undefined) {
		if (!node) return;
		if (node.role === 'axis-label')
			found.push((node.items as { datum: { value: number } }[]).map((i) => i.datum.value));
		(node.items as (typeof node)[] | undefined)?.forEach(walk);
	})((view.scenegraph() as unknown as { root: never }).root);
	return found;
}

const COLS: [string, string][] = [
	['captures', 'wing_mm'],
	['captures', 'mass_g'],
	['weather', 'temp_c'],
	['recoveries', 'distance_km'],
	['nets', 'y_km']
];

describe('vegaAxis matches what Vega-Lite draws', () => {
	it.each(COLS)('%s.%s against itself (zero on, then off) at two sizes', async (table, col) => {
		const values = numbers(table, col).map((a) => ({ a }));
		for (const [w, h] of [
			[400, 300],
			[220, 140]
		])
			for (const zero of [true, false]) {
				const { view } = await render({
					width: w,
					height: h,
					data: { values },
					mark: 'point',
					encoding: {
						x: { field: 'a', type: 'quantitative', scale: zero ? {} : { zero: false } },
						y: { field: 'a', type: 'quantitative', scale: zero ? {} : { zero: false } }
					}
				});
				const x = vegaAxis(
					values.map((v) => v.a),
					w,
					{ zero }
				);
				const y = vegaAxis(
					values.map((v) => v.a),
					h,
					{ zero }
				);
				expect(view.scale('x').domain()).toEqual(x.domain);
				expect(view.scale('y').domain()).toEqual(y.domain);
				expect(axisTicks(view)).toEqual([x.ticks, y.ticks]);
			}
	});

	it('bars: band padding 0.1 inside, 0.05 outside', async () => {
		const { view } = await render({
			width: 300,
			height: 200,
			data: {
				values: [
					{ net: 'N01', n: 412 },
					{ net: 'N02', n: 97 },
					{ net: 'N03', n: 263 }
				]
			},
			mark: 'bar',
			encoding: {
				x: { field: 'net', type: 'nominal' },
				y: { field: 'n', type: 'quantitative' }
			}
		});
		const mine = band(['N01', 'N02', 'N03'], [0, 300], { padding: 0.1 });
		const theirs = view.scale('x');
		expect(theirs.paddingInner()).toBe(0.1);
		expect(theirs.paddingOuter()).toBe(0.05);
		expect(mine.bandwidth()).toBeCloseTo(theirs.bandwidth(), 9);
		expect(mine('N02')).toBeCloseTo(theirs('N02'), 9);
	});

	it.each([
		['captures', 'wing_mm'],
		['captures', 'mass_g'],
		['weather', 'temp_c']
	])(
		'%s.%s: bin=True has the edges of d3 bins at 10 thresholds (empty bins left out)',
		async (t, col) => {
			const vals = numbers(t, col);
			const { view, compiled } = await render({
				data: { values: vals.map((a) => ({ a })) },
				mark: 'bar',
				encoding: {
					x: { field: 'a', bin: true, type: 'quantitative' },
					y: { aggregate: 'count', type: 'quantitative' }
				}
			});
			const rows = (compiled.data ?? [])
				.map((d) => view.data(d.name))
				.find((r) => r[0]?.__count !== undefined)!;
			const vl = rows
				.map((r) => [r.bin_maxbins_10_a, r.bin_maxbins_10_a_end, r.__count])
				.sort((a, b) => a[0] - b[0]);
			const d3 = binValues(vals, 10)
				.filter((b) => b.count > 0)
				.map((b) => [b.x0, b.x1, b.count]);
			expect(vl).toEqual(d3);
		}
	);
});

describe('scale helpers', () => {
	it('mplAxis: limits with 5 % margins, ticks inside them', () => {
		const a = mplAxis([42.3, 87.9]);
		expect(a.domain).toEqual(mplLimits(42.3, 87.9));
		expect(a.ticks).toEqual([50, 60, 70, 80, 90]);
		expect(a.ticks.every((t) => t >= a.domain[0] && t <= a.domain[1])).toBe(true);
	});

	it('categorical: series colours by first appearance, cycling after eight', () => {
		const c = categorical(['dune', 'reed', 'garden']);
		expect(c('reed')).toBe('var(--series-2)');
		const many = categorical(Array.from({ length: 10 }, (_, i) => `n${i}`));
		expect(many('n8')).toBe('var(--series-1)');
	});
});
