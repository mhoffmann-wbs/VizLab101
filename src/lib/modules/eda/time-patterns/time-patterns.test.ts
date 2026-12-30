// Pins every number the lesson and content.{en,de}.md state: the ringing days, the bins of each clock
// against pandas, the lineup and the shuffle share, and the notebook page and its TryThis changes in
// .venv.
import { describe, expect, it } from 'vitest';
import { FALL_DAY } from '#lib/data/skerryholm.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import {
	CLOCKS,
	DAYS,
	HOURS,
	STATS,
	bins,
	days,
	lineup,
	shuffleShare,
	spread,
	weekdayMeans
} from './time.ts';

const r1 = (v: number) => Math.round(v * 10) / 10;
const value = (
	clock: (typeof CLOCKS)[number],
	stat: 'mean' | 'median',
	fall: boolean,
	key: string
) => bins(clock, stat, fall).find((b) => b.key === key)!.value;

describe('the clocks', () => {
	it('240 ringing days, two without a bird (23 June, 9 July); 6 season days with every net closed', () => {
		expect(DAYS).toHaveLength(240);
		expect(DAYS.filter((d) => d.birds === 0).map((d) => d.date)).toEqual([
			'2026-06-23',
			'2026-07-09'
		]);
		// 15 March to 15 November: 246 days.
		expect(246 - DAYS.length).toBe(6);
		expect(DAYS.reduce((a, d) => a + d.birds, 0)).toBe(4499);
		expect(DAYS.find((d) => d.date === FALL_DAY)).toMatchObject({ birds: 286, weekday: 2 });
	});

	it('the weekday: Wednesday mean 23.3 (others 16.5–19.4), median 12 (the lowest); without the 14th 15.6, the lowest', () => {
		const mean = bins('weekday', 'mean', true).map((b) => r1(b.value));
		expect(mean).toEqual([17.0, 19.4, 23.3, 18.5, 16.5, 18.2, 18.1]);
		const median = bins('weekday', 'median', true).map((b) => b.value);
		expect(median).toEqual([13.5, 16, 12, 14, 14, 15, 14.5]);
		expect(Math.min(...median)).toBe(12);
		const without = bins('weekday', 'mean', false).map((b) => b.value);
		expect(r1(without[2])).toBe(15.6);
		expect(Math.min(...without)).toBe(without[2]);
		expect(r1(spread(without))).toBe(3.9);
	});

	it('the nets were open on every weekday alike (net-hours within 11 % of each other)', async () => {
		const { skerryholm } = await import('#lib/data/index.ts');
		const effort = skerryholm.find((t) => t.name === 'effort')!;
		const hours = Array(7).fill(0);
		for (const r of effort.rows) {
			const wd = (new Date(`${r[0]}T00:00:00Z`).getUTCDay() + 6) % 7;
			hours[wd] += r[2] as number;
		}
		expect(Math.max(...hours) / Math.min(...hours)).toBeLessThan(1.11);
	});

	it('the month and the week: October 45.0 (36.9 without the 14th), median 32 both; week 42 92.4, median 47 below week 40', () => {
		expect(r1(value('month', 'mean', true, '10'))).toBe(45.0);
		expect(r1(value('month', 'mean', false, '10'))).toBe(36.9);
		expect(value('month', 'median', true, '10')).toBe(32);
		expect(value('month', 'median', false, '10')).toBe(32);
		expect(Math.max(...bins('month', 'mean', true).map((b) => b.value))).toBe(
			value('month', 'mean', true, '10')
		);
		expect(r1(value('week', 'mean', true, '42'))).toBe(92.4);
		expect(value('week', 'median', true, '42')).toBe(47);
		expect(value('week', 'median', true, '40')).toBeGreaterThan(47);
		const m = bins('month', 'mean', true);
		expect([m[0].n, m.at(-1)!.n]).toEqual([15, 15]);
		expect(bins('week', 'mean', true)[0]).toMatchObject({ key: '11', n: 1 });
	});

	it('the hour: the season’s wave peaks at 7 h, about 3 birds per ringing day', () => {
		const h = bins('hour', 'mean', true);
		const top = h.reduce((a, b) => (b.value > a.value ? b : a));
		expect(top.key).toBe('7');
		expect(Math.round(top.value)).toBe(3);
		expect(h.map((b) => Number(b.key))).toEqual(HOURS);
	});

	it('every clock and summary gives finite bins', () => {
		for (const c of CLOCKS)
			for (const s of STATS)
				for (const f of [true, false])
					for (const b of bins(c, s, f)) expect(Number.isFinite(b.value)).toBe(true);
	});

	it('the lineup: the real panel is the real means; with the 14th kept, most shuffled panels have a bar taller than the real Wednesday', () => {
		let taller = 0;
		let shuffled = 0;
		for (let seed = 1; seed <= 20; seed++) {
			const ds = days(false);
			const lu = lineup(seed, false);
			expect(lu.panels[lu.real]).toEqual(
				weekdayMeans(
					ds,
					ds.map((d) => d.weekday)
				)
			);
			for (const p of lu.panels) expect(p).toHaveLength(7);
			const kept = lineup(seed, true);
			const wednesday = kept.panels[kept.real][2];
			expect(Math.max(...kept.panels[kept.real])).toBe(wednesday);
			kept.panels.forEach((p, i) => {
				if (i === kept.real) return;
				shuffled++;
				if (Math.max(...p) > wednesday) taller++;
			});
		}
		expect(taller / shuffled).toBeGreaterThan(0.6);
	});

	it('the shuffles: about 97 % spread at least as widely as the real weekdays', () => {
		const share = shuffleShare(2000, false);
		expect(share).toBeGreaterThan(0.95);
		expect(share).toBeLessThan(0.995);
	});
});

describe.skipIf(!hasVenvPython())('against pandas in .venv', () => {
	it('every bin of every clock is pandas’ mean and median over the ringing days', () => {
		const head = examples.clocks.split('\nweekdays = ')[0];
		const py = JSON.parse(
			runSnippet(`${head}
import json
out = {}
for fall in [True, False]:
    d = daily if fall else daily.drop(pd.Timestamp("2026-10-14"))
    per_hour = pd.crosstab(captures["caught_at"].dt.normalize(), captures["caught_at"].dt.hour).reindex(d.index, fill_value=0)
    keys = {"day": d.index.strftime("%Y-%m-%d"), "week": d.index.isocalendar().week.values, "month": d.index.month, "weekday": d.index.dayofweek}
    for clock, k in keys.items():
        g = d.groupby(k).agg(["mean", "median"])
        out[f"{clock} {fall}"] = {str(i): [r["mean"], r["median"]] for i, r in g.iterrows()}
    out[f"hour {fall}"] = {str(h): [per_hour[h].mean(), per_hour[h].median()] for h in per_hour.columns}
print(json.dumps(out))`)
		);
		for (const clock of CLOCKS)
			for (const fall of [true, false]) {
				const want = py[`${clock} ${fall ? 'True' : 'False'}`];
				for (const stat of STATS) {
					const got = bins(clock, stat, fall);
					expect(got.map((b) => b.key).sort()).toEqual(Object.keys(want).sort());
					for (const b of got)
						expect(b.value).toBeCloseTo(want[b.key][stat === 'mean' ? 0 : 1], 10);
				}
			}
	});

	it('the notebook page: the weekday table, the shuffle share, the bars and the heat map', () => {
		const { stdout, figures } = runFigures(examples.clocks);
		expect(stdout).toMatch(/Monday\s+17\.0\s+13\.5/);
		expect(stdout).toMatch(/Wednesday\s+23\.3\s+12\.0/);
		expect(stdout).toContain(
			'spread without 14 October: 3.9 birds; shuffles at least as wide: 98%'
		);
		const [bars, heat] = figures[0].figspec!.panels;
		expect(bars.title).toBe('Birds per ringing day');
		expect(bars.marks.find((m) => m.kind === 'bar')!.n).toBe(14);
		expect(heat.title).toBe('Captures by hour (UTC) and month');
		const cells = heat.marks.find((m) => m.kind === 'rect')!.cells!;
		expect(cells).toHaveLength(15 * 9);
		// The brightest cell of each month traces the dawn: March 5 h, May and June 3 h, October 7 h, November 8 h; 2 h on top.
		const peak = (month: string) =>
			cells.filter((c) => c[0] === month).reduce((a, b) => (b[2] > a[2] ? b : a))[1];
		expect(['3', '5', '6', '10', '11'].map(peak)).toEqual(['5', '3', '3', '7', '8']);
		expect(heat.y!.categories?.[0]).toBe('2');
		// Nearly half the birds of 7 h are October birds.
		const at7 = cells.filter((c) => c[1] === '7');
		const share = at7.find((c) => c[0] === '10')![2] / at7.reduce((a, c) => a + c[2], 0);
		expect(share).toBeGreaterThan(0.44);
		expect(share).toBeLessThan(0.5);
	});

	it('the TryThis changes: Wednesday 15.6 without the 14th; "Mon" → NaN; no shuffle → 100 %', () => {
		const a = runSnippet(
			`${examples.clocks.split('\nhours = ')[0]}\nprint(no_fall.groupby(no_fall.index.day_name()).mean().round(1))`
		);
		expect(a).toMatch(/Wednesday\s+15\.6\n/);
		const b = runSnippet(examples.clocks.split('\n# Shuffle')[0].replace('"Monday"', '"Mon"'));
		expect(b).toMatch(/Mon\s+NaN\s+NaN/);
		const c = runSnippet(
			examples.clocks
				.split('\nhours = ')[0]
				.replace('rng.permutation(no_fall.index.day_name())', 'no_fall.index.day_name()')
		);
		expect(c).toContain('shuffles at least as wide: 100%');
	});
});
