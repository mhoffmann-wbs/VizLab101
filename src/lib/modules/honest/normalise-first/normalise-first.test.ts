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
