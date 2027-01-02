// Pins every number content.{en,de}.md and the lesson state: the nets' captures, days, hours and the
// three rates as rates.ts computes them and as pandas prints them, the four rankings, the moves the
// text names, the side-by-side panel and the honest chart in four libraries (Altair's order from
// headless Vega), and what the TryThis edits do.
import { describe, expect, it } from 'vitest';
import type { TopLevelSpec } from 'vega-lite';
import { vegaFigure } from '#lib/gg/vega.ts';
import type { FigSpec } from '#lib/python/figspec.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import { MEASURES, NETS, byId, hoursPerDay, rank, ranking } from './rates.ts';
import { CELLS, CELL_GROUPS, limits, outside, range } from './funnel.ts';

const ids = (m: (typeof MEASURES)[number]) => ranking(m).map((n) => n.id);
const r1 = (v: number) => v.toFixed(1);

const ORDER = {
	captures: ['N01', 'N02', 'N03', 'N08', 'N11', 'N10', 'N12', 'N07', 'N09', 'N04', 'N05', 'N06'],
	per_day: ['N01', 'N08', 'N02', 'N03', 'N07', 'N11', 'N10', 'N09', 'N12', 'N04', 'N05', 'N06'],
	per_100h: ['N08', 'N02', 'N01', 'N07', 'N11', 'N10', 'N09', 'N03', 'N12', 'N04', 'N05', 'N06'],
	per_1000mh: ['N08', 'N02', 'N10', 'N09', 'N03', 'N12', 'N01', 'N07', 'N11', 'N06', 'N04', 'N05']
};

describe('the nets', () => {
	it('four measures, four rankings', () => {
		for (const m of MEASURES) expect(ids(m), m).toEqual(ORDER[m]);
	});

	it('N01: 851 captures, 2,310 net-hours, 9.6 a day on 240 days, 3.5 captures a day', () => {
		const n = byId('N01');
		expect([n.captures, n.hours, n.days]).toEqual([851, 2310, 240]);
		expect(r1(hoursPerDay(n))).toBe('9.6');
		expect(r1(n.per_day)).toBe('3.5');
	});

	it('the reed nets are up 165 days, the others 240; dune, reed and scrub nets under 5 hours a day', () => {
		for (const n of NETS) expect(n.days).toBe(n.habitat === 'reed' ? 165 : 240);
		for (const n of NETS.filter((n) => n.habitat !== 'garden'))
			expect(hoursPerDay(n)).toBeLessThan(5);
	});

	it('per day: N08 from 4th to 2nd, N07 from 8th to 5th; N01 still first', () => {
		expect([rank('captures', 'N08'), rank('per_day', 'N08')]).toEqual([4, 2]);
		expect([rank('captures', 'N07'), rank('per_day', 'N07')]).toEqual([8, 5]);
		expect(rank('per_day', 'N01')).toBe(1);
	});

	it('per 100 net-hours: N08 61.5, N02 37.2, N01 36.8; places 2–8 within 30.8–37.2; N03 3rd → 8th', () => {
		expect(['N08', 'N02', 'N01'].map((id) => r1(byId(id).per_100h))).toEqual([
			'61.5',
			'37.2',
			'36.8'
		]);
		const r = ranking('per_100h');
		expect([r1(r[7].per_100h), r1(r[1].per_100h)]).toEqual(['30.8', '37.2']);
		expect([rank('captures', 'N03'), rank('per_100h', 'N03')]).toEqual([3, 8]);
	});

	it('per 1,000 metre-hours: N08 34.2 first, N02 second, N01 (18 m) 7th', () => {
		expect(r1(byId('N08').per_1000mh)).toBe('34.2');
		expect(ids('per_1000mh').slice(0, 2)).toEqual(['N08', 'N02']);
		expect(rank('per_1000mh', 'N01')).toBe(7);
		expect(byId('N01').length).toBe(18);
		// TryThis: behind N08 and five 12 m nets
		const ahead = ranking('per_1000mh').slice(1, 6);
		expect(ahead.map((n) => n.length)).toEqual([12, 12, 12, 12, 12]);
		expect(byId('N08').length).toBe(18);
	});

	it('the dune nets are the last three by every measure', () => {
		for (const m of MEASURES)
			expect(
				ranking(m)
					.slice(-3)
					.map((n) => n.habitat)
			).toEqual(['dune', 'dune', 'dune']);
	});
});

describe.skipIf(!hasVenvPython())('the panels, run in .venv', () => {
	it('prints the table and the ranks', () => {
		const out = runSnippet(examples.numbers);
		expect(out).toContain(
			'N01     garden        18   240  2310.0       851      3.5      36.8        20.5'
		);
		expect(out).toContain(
			'N08       reed        18   165   760.5       468      2.8      61.5        34.2'
		);
		expect(out).toContain('N01            1        1         3           7');
		expect(out).toContain('N08            4        2         1           1');
	});

	it('side by side: each panel sorted, the largest bar on top', () => {
		const fs = runFigures(examples.sideBySide).figures[0].figspec as FigSpec;
		expect(fs.panels.map((p) => p.y!.categories)).toEqual([ORDER.captures, ORDER.per_100h]);
	});

	const bars = (fs: FigSpec) =>
		fs.panels[0].marks.find((m) => m.kind === 'bar')!.bars!.map((b) => b[0]);

	it.each(['matplotlib', 'seaborn', 'plotly'] as const)(
		'%s: the nets by rate, N08 first',
		(lib) => {
			const fs = runFigures(examples.libraries[lib]).figures[0].figspec as FigSpec;
			expect(fs.x.categories).toEqual(ORDER.per_100h);
			expect(bars(fs)).toEqual(ORDER.per_100h);
		}
	);

	it('seaborn: errorbar=None draws no error bars; without it one (empty) line per bar', () => {
		const lines = (code: string) =>
			(runFigures(code).figures[0].figspec as FigSpec).panels[0].marks.filter(
				(m) => m.kind === 'line'
			);
		expect(lines(examples.libraries.seaborn)).toEqual([]);
		const code = examples.libraries.seaborn.replace(', errorbar=None', '');
		expect(code).not.toBe(examples.libraries.seaborn);
		expect(lines(code)[0].n).toBe(12);
	});

	const altair = async (code: string) => {
		const f = runFigures(code).figures[0] as { spec: string };
		return vegaFigure(JSON.parse(f.spec) as TopLevelSpec);
	};

	it('Altair: sort="-y" puts N08 first; without it the nets go N01…N12', async () => {
		expect((await altair(examples.libraries.altair)).x.domain).toEqual(ORDER.per_100h);
		const code = examples.libraries.altair.replace('alt.X("net_id:N", sort="-y")', '"net_id:N"');
		expect(code).not.toBe(examples.libraries.altair);
		expect((await altair(code)).x.domain).toEqual([...ORDER.per_100h].sort());
	});

	it('TryThis: per_1000mh in the matplotlib panel puts N01 seventh', () => {
		const code = examples.libraries.matplotlib.replaceAll('"per_100h"', '"per_1000mh"');
		const fs = runFigures(code).figures[0].figspec as FigSpec;
		expect(fs.x.categories).toEqual(ORDER.per_1000mh);
	});
});

// ---------------------------------------------------------------- a rate on little effort (funnel)

const f = (v: number, d: number) => v.toFixed(d);
const fr = (r: readonly [number, number], d: number) => [f(r[0], d), f(r[1], d)];

describe('the net-months as a funnel', () => {
	const months = (net: string, ms: number[]) =>
		CELLS.filter((c) => c.net === net && ms.includes(c.month));

	it('99 net-months; every one has a capture; the reed nets only April to September', () => {
		expect(CELLS).toHaveLength(99);
		expect(Math.min(...CELLS.map((c) => c.captures))).toBe(1);
		for (const c of CELLS.filter((c) => c.habitat === 'reed'))
			expect(c.month >= 4 && c.month <= 9).toBe(true);
		expect(CELLS.filter((c) => c.habitat === 'reed')).toHaveLength(18);
	});

	it('few expected captures, wide scatter: 26 cells below 10 (0.17 to 1.93), 14 from 100 (0.78 to 1.44)', () => {
		const lo = CELLS.filter((c) => c.expected < 10);
		const hi = CELLS.filter((c) => c.expected >= 100);
		expect(lo).toHaveLength(26);
		expect(fr(range(lo.map((c) => c.ratio)), 2)).toEqual(['0.17', '1.93']);
		expect(hi).toHaveLength(14);
		expect(fr(range(hi.map((c) => c.ratio)), 2)).toEqual(['0.78', '1.44']);
	});

	it('the hours do not tell: 39 cells with 135 to 145 net-hours expect 2.6 to 145 captures', () => {
		const at = CELLS.filter((c) => c.hours >= 135 && c.hours <= 145);
		expect(at).toHaveLength(39);
		const e = range(at.map((c) => c.expected));
		expect([f(e[0], 1), f(e[1], 0)]).toEqual(['2.6', '145']);
	});

	it('reed nets in April: 73 to 74 hours, 23, 28, 34 captures, 31.3 to 45.9 per 100 h, ratios 0.81 to 1.19, inside', () => {
		const c = CELL_GROUPS.reedApril();
		expect(c.map((x) => x.net)).toEqual(['N07', 'N08', 'N09']);
		expect(fr(range(c.map((x) => x.hours)), 1)).toEqual(['73.0', '74.0']);
		expect(c.map((x) => x.captures)).toEqual([23, 28, 34]);
		expect(fr(range(c.map((x) => x.rate)), 1)).toEqual(['31.3', '45.9']);
		expect(fr(range(c.map((x) => x.expected)), 1)).toEqual(['28.1', '28.5']);
		expect(fr(range(c.map((x) => x.ratio)), 2)).toEqual(['0.81', '1.19']);
		expect(outside(2, c)).toEqual([]);
	});

	it('dune nets in June and July: six cells, 135 to 145 hours, 1 to 5 captures, 0.7 to 3.6 per 100 h, ratios 0.38 to 1.93, all inside', () => {
		const c = CELL_GROUPS.duneSummer();
		expect(c).toHaveLength(6);
		expect(fr(range(c.map((x) => x.hours)), 1)).toEqual(['135.5', '144.5']);
		expect(range(c.map((x) => x.captures))).toEqual([1, 5]);
		expect(fr(range(c.map((x) => x.rate)), 1)).toEqual(['0.7', '3.6']);
		expect(fr(range(c.map((x) => x.expected)), 1)).toEqual(['2.6', '2.7']);
		expect(fr(range(c.map((x) => x.ratio)), 2)).toEqual(['0.38', '1.93']);
		expect(outside(2, c)).toEqual([]);
		// the widest relative swing: no other group of cells of 100+ hours has a wider ratio range
		expect(limits(c[0].expected, 2)[0]).toBe(0);
	});

	it('N08 stands out: 77.7 vs 29.2 and 31.2 in May; above its habitat from May (1.32 to 1.78); three months beyond 3 SE', () => {
		const may = CELLS.filter((c) => c.habitat === 'reed' && c.month === 5);
		expect(may.map((c) => `${c.net} ${f(c.rate, 1)}`)).toEqual([
			'N07 29.2',
			'N08 77.7',
			'N09 31.2'
		]);
		const n08 = months('N08', [5, 6, 7, 8, 9]);
		expect(fr(range(n08.map((c) => c.ratio)), 2)).toEqual(['1.32', '1.78']);
		expect(outside(3, CELL_GROUPS.n08()).map((c) => c.month)).toEqual([5, 8, 9]);
	});

	it('14 cells beyond 2 SE, 4 beyond 3 (N08 in May, August, September; N09 in September); without the reed nets 5 of 81', () => {
		expect(outside(2)).toHaveLength(14);
		expect(outside(3).map((c) => `${c.net} ${c.month}`)).toEqual([
			'N08 5',
			'N08 8',
			'N08 9',
			'N09 9'
		]);
		const rest = CELLS.filter((c) => c.habitat !== 'reed');
		expect(rest).toHaveLength(81);
		expect(outside(2, rest)).toHaveLength(5);
		expect(Math.round(0.05 * 81)).toBe(4);
	});
});

describe.skipIf(!hasVenvPython())('the funnel panel, run in .venv', () => {
	const DATA = examples.funnel.split('import matplotlib.pyplot')[0];
	const dump = String.raw`
import json
print(json.dumps({
    "cells": [[r.net_id, int(r.month), float(r.hours), int(r.captures), float(r.expected)] for r in cells.itertuples()],
    "lo": [int((cells["expected"] < 10).sum()), float(cells.loc[cells["expected"] < 10, "ratio"].min()), float(cells.loc[cells["expected"] < 10, "ratio"].max())],
    "hi": [int((cells["expected"] >= 100).sum()), float(cells.loc[cells["expected"] >= 100, "ratio"].min()), float(cells.loc[cells["expected"] >= 100, "ratio"].max())],
    "at": [int(cells["hours"].between(135, 145).sum()), float(cells.loc[cells["hours"].between(135, 145), "expected"].min()), float(cells.loc[cells["hours"].between(135, 145), "expected"].max())],
    "rest": [int((cells["habitat"] != "reed").sum()), int(((cells["habitat"] != "reed") & (cells["z"].abs() > 2)).sum())],
}))`;

	it('pandas gives the model its 99 net-months, hours, captures and expected captures', () => {
		const out = runSnippet(DATA + dump)
			.trim()
			.split('\n');
		expect(out[0]).toBe('99 14 4');
		const j = JSON.parse(out[1]) as {
			cells: [string, number, number, number, number][];
			lo: number[];
			hi: number[];
			at: number[];
			rest: number[];
		};
		expect(j.cells).toHaveLength(CELLS.length);
		for (const [net, month, hours, captures, expected] of j.cells) {
			const c = CELLS.find((x) => x.net === net && x.month === month)!;
			expect([c.hours, c.captures]).toEqual([hours, captures]);
			expect(c.expected).toBeCloseTo(expected, 9);
		}
		const lo = CELLS.filter((c) => c.expected < 10);
		expect(j.lo[0]).toBe(lo.length);
		expect(j.lo[1]).toBeCloseTo(range(lo.map((c) => c.ratio))[0], 9);
		expect(j.lo[2]).toBeCloseTo(range(lo.map((c) => c.ratio))[1], 9);
		expect(j.hi.slice(0, 1)).toEqual([14]);
		expect(j.at[0]).toBe(39);
		expect(j.at[1].toFixed(1)).toBe('2.6');
		expect(j.at[2].toFixed(0)).toBe('145');
		expect(j.rest).toEqual([81, 5]);
	});

	const run = (code: string) => {
		const r = runFigures(code);
		return { first: r.stdout.trim().split('\n')[0], fs: r.figures[0].figspec as FigSpec };
	};

	it('the panel draws 99 dots in four shapes, four funnel lines on a log axis, and prints 99 14 4', () => {
		const { first, fs } = run(examples.funnel);
		expect(first).toBe('99 14 4');
		expect(fs.x.scale).toBe('log');
		const marks = fs.panels[0].marks;
		const dots = marks.find((m) => m.kind === 'point')!;
		expect(dots.n).toBe(99);
		const count = (h: string) => CELLS.filter((c) => c.habitat === h).length;
		expect(dots.shapes).toEqual({
			circle: count('dune'),
			square: count('reed'),
			triangle: count('garden'),
			diamond: count('scrub')
		});
		// 2 and 3 standard errors, above and below 1, and the line at 1
		expect(marks.find((m) => m.kind === 'line')!.n).toBe(5);
	});

	it('TryThis: without set_xscale("log") the axis is linear', () => {
		const code = examples.funnel.replace('ax.set_xscale("log")\n', '');
		expect(code).not.toBe(examples.funnel);
		expect(run(code).fs.x.scale).toBe('linear');
	});

	it('TryThis: comparing with the whole island by month prints 99 41 27', () => {
		const code = examples.funnel.replace(
			'cells.groupby(["habitat", "month"])',
			'cells.groupby(["month"])'
		);
		expect(code).not.toBe(examples.funnel);
		expect(run(code).first).toBe('99 41 27');
	});
});
