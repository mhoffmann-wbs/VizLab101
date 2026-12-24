// Pins every number content.{en,de}.md and the lesson state: the three calendars as calendar.ts
// builds them (against pandas), the colours each palette type gives them (against matplotlib), the
// four-library heatmap (codegen + crosscheck, viridis included), each library's own default and what
// the TryThis edits do.
import { describe, expect, it } from 'vitest';
import type { TopLevelSpec } from 'vega-lite';
import { codegen, LIBRARIES } from '#lib/gg/codegen/index.ts';
import { crosscheck } from '#lib/gg/crosscheck.ts';
import { render } from '#lib/gg/render.ts';
import { vegaFigure } from '#lib/gg/vega.ts';
import type { FigSpec } from '#lib/python/figspec.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import { RDBU, sampleColormap } from '#lib/viz/palettes.ts';
import examples from './examples.ts';
import {
	CAPTURES,
	FIT,
	GROUPS,
	LEAD,
	WIND,
	colour,
	extent,
	middle,
	position,
	spec,
	type CalendarCell
} from './calendar.ts';

const tenth = (cells: CalendarCell[], f: (v: number) => number) =>
	cells.filter((c) => f(c.value) < 0.1).length;

describe('the three calendars', () => {
	it('238 days with captures (1 to 286 birds), 246 days of wind (−19 to 18 kn)', () => {
		expect(CAPTURES).toHaveLength(238);
		expect(LEAD).toHaveLength(238);
		expect(WIND).toHaveLength(246);
		expect(extent(CAPTURES)).toEqual([1, 286]);
		expect(extent(WIND).map((v) => Math.round(v))).toEqual([-19, 18]);
		const top = [...CAPTURES].sort((a, b) => b.value - a.value);
		expect(top.slice(0, 2).map((c) => [c.date, c.value])).toEqual([
			['2026-10-14', 286],
			['2026-10-15', 157]
		]);
		const east = [...WIND].sort((a, b) => b.value - a.value);
		expect(east.slice(0, 2).map((c) => [c.date, Math.round(c.value)])).toEqual([
			['2026-10-12', 18],
			['2026-10-13', 16]
		]);
	});

	it('the wind: 131 days from the west, 70 from the east, 45 calm (N or S)', () => {
		const eps = 1e-9;
		expect(WIND.filter((c) => c.value < -eps)).toHaveLength(131);
		expect(WIND.filter((c) => c.value > eps)).toHaveLength(70);
		expect(WIND.filter((c) => Math.abs(c.value) <= eps)).toHaveLength(45);
	});

	it('the leading group: 103 days short-distance, 95 long-distance, 40 resident', () => {
		const n = (i: number) => LEAD.filter((c) => c.value === i).length;
		expect(GROUPS).toEqual(['long-distance', 'resident', 'short-distance']);
		expect([n(0), n(1), n(2)]).toEqual([95, 40, 103]);
	});

	it('by month: short-distance in spring and October, long-distance in May and August, residents in midsummer', () => {
		const mode = (m: number) => {
			const k = [0, 1, 2].map((i) => LEAD.filter((c) => c.month === m && c.value === i).length);
			return GROUPS[k.indexOf(Math.max(...k))];
		};
		expect([3, 4, 5, 6, 7, 8, 10].map(mode)).toEqual([
			'short-distance',
			'short-distance',
			'long-distance',
			'resident',
			'resident',
			'long-distance',
			'short-distance'
		]);
	});
});

describe('each palette type on each calendar', () => {
	it('the fits: sequential for counts, diverging for the wind, categorical for the groups', () => {
		expect(FIT).toEqual({ captures: 'sequential', wind: 'diverging', lead: 'categorical' });
	});

	it('captures: 199 of 238 days in the first tenth (tab10’s first band of 28.5 birds, viridis’s darkest)', () => {
		expect((286 - 1) / 10).toBe(28.5);
		expect(tenth(CAPTURES, (v) => position('captures', 'sequential', v))).toBe(199);
		expect(
			new Set(
				CAPTURES.filter((c) => c.value < 29.5).map((c) =>
					colour('captures', 'categorical', c.value)
				)
			)
		).toEqual(new Set(['#1f77b4']));
	});

	it('captures, diverging: the white lands at 143.5 birds; 236 days below, 2 above', () => {
		expect(middle('captures')).toBe(143.5);
		expect(CAPTURES.filter((c) => c.value < 143.5)).toHaveLength(236);
		expect(CAPTURES.filter((c) => c.value > 143.5)).toHaveLength(2);
	});

	it('wind: tab10 bands of 3.7 kn; with viridis, 0 kn sits 51 % of the way up; centred RdBu is ±19 kn', () => {
		const [lo, hi] = extent(WIND);
		expect(((hi - lo) / 10).toFixed(1)).toBe('3.7');
		expect(Math.round(position('wind', 'sequential', 0) * 100)).toBe(51);
		expect(position('wind', 'diverging', 0)).toBe(0.5);
		expect(position('wind', 'diverging', -19)).toBe(0);
		expect(colour('wind', 'diverging', 0)).toBe(sampleColormap(RDBU, 0.5));
	});

	it('groups: three tab10 colours; viridis and RdBu give them light-dark steps with resident in the middle', () => {
		expect([0, 1, 2].map((i) => colour('lead', 'categorical', i))).toEqual([
			'#1f77b4',
			'#ff7f0e',
			'#2ca02c'
		]);
		expect(colour('lead', 'diverging', 1)).toBe(sampleColormap(RDBU, 0.5));
	});
});

describe('the heatmap in four libraries', () => {
	it('April to September: 72 cells, 1 to 169 birds, the brightest N01 in September', () => {
		const r = render(spec);
		const cells = r.panels[0].cells;
		expect(cells).toHaveLength(72);
		expect(r.colorbar?.domain).toEqual([1, 169]);
		const top = cells.reduce((a, b) => (b.value > a.value ? b : a));
		expect([top.y, top.x]).toEqual(['N01', '9']);
	});

	it.each(LIBRARIES)('%s: the snippet is what the grammar engine writes for spec', (lib) => {
		const g = codegen(spec, lib);
		expect(g.ok && g.code).toBe(examples.libraries[lib]);
	});
});

crosscheck('palette-types: captures per net and month in viridis', { spec });

describe.skipIf(!hasVenvPython())('the panels, run in .venv', () => {
	const strip = (code: string) => code.replace('plt.show()', '');
	const last = (out: string) => out.trim().split('\n').at(-1);

	it('prints the busiest day, the strongest easterly and the leading groups', () => {
		const out = runFigures(examples.three).stdout;
		expect(out).toContain('busiest day: 2026-10-14, 286 birds');
		expect(out).toContain('strongest easterly: 2026-10-12, 18 kn');
		expect(out).toMatch(/short-distance\s+103\s+long-distance\s+95\s+resident\s+40/);
	});

	it('the calendars hold what calendar.ts holds, coloured as the lesson colours them', () => {
		const out = runSnippet(`${strip(examples.three)}
import json
from matplotlib.colors import to_hex
def cells(image, table):
    rgba = image.to_rgba(image.get_array())
    return [[f"2026-{m:02d}-{d:02d}", float(table.loc[m, d]), to_hex(rgba[i, j])]
            for i, m in enumerate(table.index) for j, d in enumerate(table.columns)
            if not np.isnan(table.loc[m, d])]
images = [ax.images[0] for ax in (top, middle, bottom)]
tables = [calendar(per_day), calendar(east_kn), calendar(lead)]
print(json.dumps([cells(i, t) for i, t in zip(images, tables)]))`);
		const [cap, wind, lead] = JSON.parse(last(out)!) as [string, number, string][][];
		const check = (
			got: [string, number, string][],
			want: CalendarCell[],
			view: 'captures' | 'wind' | 'lead'
		) => {
			expect(got).toHaveLength(want.length);
			const byDate = new Map(want.map((c) => [c.date, c]));
			for (const [date, v, hex] of got) {
				const c = byDate.get(date)!;
				expect(c.value, date).toBeCloseTo(v, 9);
				expect(colour(view, FIT[view], c.value), date).toBe(hex);
			}
		};
		check(cap, CAPTURES, 'captures');
		check(wind, WIND, 'wind');
		check(lead, LEAD, 'lead');
	});

	it('CenteredNorm makes the limits ±19 kn', () => {
		const out = runSnippet(
			`${strip(examples.three)}\nn = middle.images[0].norm\nprint(type(n).__name__, n.vmin, n.vmax)`
		);
		expect(last(out)).toBe('CenteredNorm -19.0 19.0');
	});

	it('the other pairings as matplotlib draws them: tab10 and RdBu on counts, viridis on the wind and the groups', () => {
		const cmaps = [
			['captures', 'categorical', 'per_day', '"tab10"'],
			['captures', 'diverging', 'per_day', '"RdBu"'],
			['wind', 'sequential', 'east_kn', '"viridis"'],
			['wind', 'categorical', 'east_kn', '"tab10"'],
			['lead', 'sequential', 'lead', '"viridis"'],
			['lead', 'diverging', 'lead', '"RdBu"']
		] as const;
		const out = runSnippet(`${strip(examples.three)}
import json
from matplotlib.colors import to_hex
res = []
for series, cmap in ${JSON.stringify(cmaps.map((c) => [c[2], JSON.parse(c[3])]))}:
    values = {"per_day": per_day, "east_kn": east_kn, "lead": lead}[series]
    image = plt.figure().gca().imshow(calendar(values), cmap=cmap)
    res.append(sorted({to_hex(image.cmap(image.norm(v))) for v in values}))
print(json.dumps(res))`);
		const got = JSON.parse(last(out)!) as string[][];
		cmaps.forEach(([view, palette], i) => {
			const cells = { captures: CAPTURES, wind: WIND, lead: LEAD }[view];
			const want = [...new Set(cells.map((c) => colour(view, palette, c.value)))].sort();
			expect(got[i], `${view} ${palette}`).toEqual(want);
		});
	});

	it('TryThis: norm="log" puts only the 11 one-bird days in the darkest tenth', () => {
		const code = strip(examples.three).replace('cmap="viridis")', 'cmap="viridis", norm="log")');
		expect(code).not.toBe(strip(examples.three));
		const out = runSnippet(`${code}
n = top.images[0].norm
print(type(n).__name__, n.vmin, n.vmax, int((n(per_day) < 0.1).sum()), int((per_day == 1).sum()))`);
		expect(last(out)).toBe('LogNorm 1.0 286.0 11 11');
		expect(tenth(CAPTURES, (v) => Math.log(v) / Math.log(286))).toBe(11);
	});

	it('TryThis: without CenteredNorm white moves to −0.5 kn and calm days turn faint blue', () => {
		const code = strip(examples.three).replace(', norm=CenteredNorm()', '');
		expect(code).not.toBe(strip(examples.three));
		const out = runSnippet(`${code}
from matplotlib.colors import to_hex
image = middle.images[0]
print(image.norm.vmin, image.norm.vmax, to_hex(image.cmap(image.norm(0))))`);
		const [vmin, vmax, hex] = last(out)!.split(' ');
		expect([Number(vmin), Number(vmax)]).toEqual([-19, 18]);
		expect((Number(vmin) + Number(vmax)) / 2).toBe(-0.5);
		expect(hex).toBe(sampleColormap(RDBU, position('wind', 'sequential', 0)));
		const [r, , b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
		expect(b).toBeGreaterThan(r);
	});

	it('TryThis: the defaults: seaborn “rocket” (near-black to cream), plotly “plasma”', () => {
		const sns = examples.libraries.seaborn.replace('cmap="viridis", ', '');
		expect(sns).not.toBe(examples.libraries.seaborn);
		const out = runSnippet(`${sns}
from matplotlib.colors import to_hex
cmap = ax.collections[0].get_cmap()
print(cmap.name, to_hex(cmap(0)), to_hex(cmap(1.0)))`);
		expect(last(out)).toBe('rocket #03051a #faebdd');

		const px = examples.libraries.plotly.replace('color_continuous_scale="viridis", ', '');
		expect(px).not.toBe(examples.libraries.plotly);
		const fs = runFigures(px).figures[0].figspec as FigSpec;
		expect(fs.colorbar?.colors?.[0]).toBe('#0d0887');
		expect(fs.colorbar?.colors?.[4]).toBe('#f0f921');
	});

	it('TryThis: Altair’s own heatmap scheme runs light (few) to dark blue (many)', async () => {
		const code = examples.libraries.altair.replace('scale=alt.Scale(scheme="viridis"), ', '');
		expect(code).not.toBe(examples.libraries.altair);
		const f = runFigures(code).figures[0] as { spec: string };
		const vf = await vegaFigure(JSON.parse(f.spec) as TopLevelSpec);
		const light = (hex: string) =>
			[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).reduce((a, b) => a + b, 0);
		const [first, , , , end] = vf.colorbar!.colors;
		expect(light(first)).toBeGreaterThan(600);
		expect(light(end)).toBeLessThan(250);
		const [r, g, b] = [1, 3, 5].map((i) => parseInt(end.slice(i, i + 2), 16));
		expect(b).toBeGreaterThan(Math.max(r, g));
	});
});
