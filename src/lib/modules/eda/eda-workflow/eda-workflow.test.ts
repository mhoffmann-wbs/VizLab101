// Pins every number the steps, the log and content.{en,de}.md state (through the grammar engine's
// render, what the lesson draws), runs the four step charts in all four libraries, and runs the
// notebook page and the TryThis changes in .venv.
import { describe, expect, it } from 'vitest';
import { FALL_DAY } from '#lib/data/skerryholm.ts';
import { column } from '#lib/data/index.ts';
import { crosscheck } from '#lib/gg/crosscheck.ts';
import { render } from '#lib/gg/render.ts';
import { validate, type ChartSpec } from '#lib/gg/spec.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import { median } from '#lib/viz/stats.ts';
import examples from './examples.ts';
import { OPEN, STEPS } from './steps.ts';

const panel = (id: string) => render(STEPS.find((s) => s.id === id)!.spec).panels[0];
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

describe('the steps', () => {
	it('four turns, three statements each, one right, every spec valid', () => {
		expect(STEPS.map((s) => s.id)).toEqual(['days', 'fall', 'weather', 'season']);
		for (const s of STEPS) {
			expect(s.statements).toHaveLength(3);
			expect(s.right).toBeGreaterThanOrEqual(0);
			expect(s.right).toBeLessThan(3);
			expect(validate(s.spec)).toEqual([]);
		}
		// The right statement isn't always in the same place.
		expect(new Set(STEPS.map((s) => s.right)).size).toBeGreaterThan(1);
	});
});

describe('the facts the texts state', () => {
	it('per day: 238 days with captures, 14 October 286, a median day 14, the 15th 157; most days below 40', () => {
		const pts = panel('days').series[0].points;
		expect(pts).toHaveLength(238);
		const top = [...pts].sort((a, b) => b.y - a.y);
		expect([iso(top[0].x), top[0].y]).toEqual([FALL_DAY, 286]);
		expect([iso(top[1].x), top[1].y]).toEqual(['2026-10-15', 157]);
		expect(median(pts.map((p) => p.y))).toBe(14);
		expect(pts.filter((p) => p.y >= 40).length).toBe(20);
		expect(pts.filter((p) => p.y >= 100).length).toBe(2);
		// Busy spring, busier autumn, quiet summer.
		const sum = (m: number) =>
			pts.filter((p) => new Date(p.x).getUTCMonth() + 1 === m).reduce((a, p) => a + p.y, 0);
		expect(sum(4)).toBeGreaterThan(sum(6));
		expect(sum(10)).toBeGreaterThan(sum(4));
		expect(sum(11)).toBeLessThan(sum(10) / 5);
	});

	it('the fall: 11 species, 278 of 286 short-distance migrants, 62 robins (under a quarter)', () => {
		const bars = panel('fall').bars;
		expect(bars).toHaveLength(11);
		const n = (pred: (b: (typeof bars)[number]) => boolean) =>
			bars.filter(pred).reduce((a, b) => a + b.y1 - b.y0, 0);
		expect(n(() => true)).toBe(286);
		expect(n((b) => b.group === 'short-distance')).toBe(278);
		const by: Record<string, number> = Object.fromEntries(bars.map((b) => [b.x, b.y1 - b.y0]));
		expect(by.ROBIN).toBe(62);
		expect(Math.max(...Object.values(by))).toBe(62);
		expect(62 / 286).toBeLessThan(0.25);
		expect([by.REDWI, by.GOLDC]).toEqual([44, 43]);
	});

	it('the weather: east wind 12–14 October, the 14th the calmest (6 kn) and murkiest (3 km); 20 km at best', () => {
		const bars = panel('weather').bars;
		const dir = Object.fromEntries(bars.map((b) => [b.x, b.group]));
		expect([dir['12'], dir['13'], dir['14']]).toEqual(['E', 'E', 'E']);
		expect([dir['9'], dir['16']]).toEqual(['S', 'W']);
		const vis = bars.map((b) => b.y1);
		expect(Math.min(...vis)).toBe(3);
		expect(Math.max(...vis)).toBe(20);
		expect(bars.find((b) => b.x === '14')!.y1).toBe(3);
		const dates = column('weather', 'date') as string[];
		const kn = column('weather', 'wind_kn') as number[];
		const week = dates
			.map((d, i) => [d, kn[i]] as const)
			.filter(([d]) => d >= '2026-10-08' && d <= '2026-10-16');
		expect(week).toHaveLength(9);
		expect(Math.min(...week.map(([, k]) => k))).toBe(6);
		expect(week.find(([d]) => d === FALL_DAY)![1]).toBe(6);
	});

	it('the season: long-distance peaks May 356 and August 601, short-distance April 444 and October 1,338; residents under 100', () => {
		const series = Object.fromEntries(
			panel('season').series.map((s) => [s.group, new Map(s.points.map((p) => [p.x, p.y]))])
		);
		const peaks = (m: Map<number, number>) =>
			[...m].filter(([x, y]) => y > (m.get(x - 1) ?? 0) && y > (m.get(x + 1) ?? 0)).map(([x]) => x);
		expect(peaks(series['long-distance'])).toEqual([5, 8]);
		expect(peaks(series['short-distance'])).toEqual([4, 10]);
		expect([series['long-distance'].get(5), series['long-distance'].get(8)]).toEqual([356, 601]);
		expect([series['short-distance'].get(4), series['short-distance'].get(10)]).toEqual([
			444, 1338
		]);
		expect(Math.max(...series.resident.values())).toBeLessThan(100);
	});

	it('the open question: 54 net-hours on the 14th, a median day 69', () => {
		const dates = column('effort', 'date') as string[];
		const hours = column('effort', 'net_hours') as number[];
		const perDay = new Map<string, number>();
		dates.forEach((d, i) => perDay.set(d, (perDay.get(d) ?? 0) + hours[i]));
		expect(perDay.get(FALL_DAY)).toBe(54);
		expect(median([...perDay.values()])).toBe(69);
		expect(OPEN[1].en).toContain('54 against a median of 69');
	});
});

crosscheck(
	'eda-workflow: the four step charts',
	Object.fromEntries(STEPS.map((s) => [s.id, s.spec])) as Record<string, ChartSpec>
);

describe.skipIf(!hasVenvPython())('the notebook page in .venv', () => {
	it('four panels and the numbers of the log', () => {
		const { stdout, figures } = runFigures(examples.loop);
		expect(figures).toHaveLength(1);
		const fs = figures[0].figspec!;
		expect(fs.panels.map((p) => [p.title, p.marks.map((m) => m.kind)])).toEqual([
			['1  Captures per day', ['line']],
			['2  The birds of 14 October', ['bar']],
			['3  Visibility (km) and wind, October', ['bar']],
			['4  Captures per month', ['line']]
		]);
		expect(stdout).toMatch(/2026-10-14\s+286\n2026-10-15\s+157\n2026-09-30\s+68/);
		expect(stdout).toContain('median day: 14.0');
		expect(stdout).toMatch(/short-distance\s+278\nlong-distance\s+8/);
		expect(stdout).toMatch(/2026-10-14\s+E\s+6\s+3/);
		expect(stdout).toMatch(/long-distance\s+0\s+60\s+356\s+31\s+44\s+601\s+392\s+36\s+3/);
		expect(stdout).toMatch(/short-distance\s+125\s+444\s+76\s+1\s+0\s+5\s+530\s+1338\s+105/);
	});

	it('the TryThis changes: the 15th 157 (155 short-distance), 17 May 37, two days of 100 or more', () => {
		const head = examples.loop.split('fig, axs')[0];
		const out = runSnippet(
			`${head}
per_day = captures.groupby("day").size()
print(captures[captures["day"] == "2026-10-15"]["strategy"].value_counts())
print(per_day[per_day.index.month == 5].nlargest(3))
print((per_day >= 100).sum())`
		);
		expect(out).toMatch(/short-distance\s+155\nlong-distance\s+2/);
		expect(out).toMatch(/2026-05-17\s+37/);
		expect(out.trim().split('\n').at(-1)).toBe('2');
	});
});
