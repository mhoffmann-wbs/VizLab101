// Pins every number the lesson and content.{en,de}.md state: the busiest day per 100 net-hours, the
// wind question in all 16 versions against pandas, the medians by direction and by month, and the
// notebook page and its TryThis changes in .venv.
import { describe, expect, it } from 'vitest';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import { median } from '#lib/viz/stats.ts';
import examples from './examples.ts';
import {
	DAYS,
	EASTERLY,
	FALL_DAYS,
	MIGRATION_MONTHS,
	byDirection,
	compare,
	measure,
	perEffort,
	rate,
	type DaySet,
	type FallMode,
	type Measure,
	type Question,
	type WindDay
} from './questions.ts';

const QUESTIONS: Question[] = (['all', 'migration'] as DaySet[]).flatMap((days) =>
	(['rate', 'month'] as Measure[]).flatMap((measure) =>
		(['same', 'before'] as WindDay[]).flatMap((wind) =>
			(['in', 'out'] as FallMode[]).map((fall) => ({ days, measure, wind, fall }))
		)
	)
);
const PRECISE: Question = { days: 'migration', measure: 'month', wind: 'before', fall: 'out' };
const r2 = (x: number) => Math.round(x * 100) / 100;
const r1 = (x: number) => Math.round(x * 10) / 10;

describe('the first question: effort', () => {
	it('14 October: 54 net-hours against a median of 69; 530 birds per 100 net-hours against 25.7, first of 240; the 15th second with 283', () => {
		expect(DAYS).toHaveLength(240);
		expect(FALL_DAYS).toEqual(['2026-10-14', '2026-10-15']);
		const fall = DAYS.find((d) => d.date === '2026-10-14')!;
		expect([fall.birds, fall.netHours]).toEqual([286, 54]);
		expect(median(DAYS.map((d) => d.netHours))).toBe(69);
		expect(Math.round(perEffort(fall))).toBe(530);
		expect(r1(median(DAYS.map(perEffort)))).toBe(25.7);
		const ranked = [...DAYS].sort((a, b) => perEffort(b) - perEffort(a));
		expect(ranked.slice(0, 2).map((d) => d.date)).toEqual(FALL_DAYS);
		expect(Math.round(perEffort(ranked[1]))).toBe(283);
	});
});

describe('the second question, four ways', () => {
	it('loosely: 25.7 against 23.6 (1.09); without the fall 1.05', () => {
		const loose = compare({ days: 'all', measure: 'rate', wind: 'same', fall: 'in' });
		expect([r1(loose.east.median), r1(loose.rest.median), r2(loose.ratio)]).toEqual([
			25.7, 23.6, 1.09
		]);
		expect(r2(compare({ days: 'all', measure: 'rate', wind: 'same', fall: 'out' }).ratio)).toBe(
			1.05
		);
	});

	it('June: easterly on 20 of 28 ringing days, its median day no migrant; the month measure drops those 28 days', () => {
		const june = DAYS.filter((d) => d.month === 6);
		expect(june).toHaveLength(28);
		expect(june.filter((d) => EASTERLY.includes(d.wind))).toHaveLength(20);
		expect(median(june.map(rate))).toBe(0);
		for (const fall of ['in', 'out'] as const)
			expect(compare({ days: 'all', measure: 'month', wind: 'same', fall }).dropped).toBe(28);
		// Every other version keeps every day.
		for (const q of QUESTIONS.filter((q) => q.days === 'migration' || q.measure === 'rate'))
			expect(compare(q).dropped).toBe(0);
	});

	it('the migration months are those whose median day catches about 20 migrants or more', () => {
		const monthMedian = (m: number) => median(DAYS.filter((d) => d.month === m).map(rate));
		for (const m of MIGRATION_MONTHS) expect(monthMedian(m)).toBeGreaterThan(19);
		for (const m of [3, 6, 7, 11]) expect(monthMedian(m)).toBeLessThan(16);
	});

	it('migration months: 55.8 against 29.5 (1.89); most easterly days in September and October', () => {
		const q: Question = { days: 'migration', measure: 'rate', wind: 'same', fall: 'out' };
		const c = compare(q);
		expect([r1(c.east.median), r1(c.rest.median), r2(c.ratio)]).toEqual([55.8, 29.5, 1.89]);
		const east = measure(q).filter((x) => x.easterly);
		const autumn = east.filter((x) => [9, 10].includes(x.day.month)).length;
		expect(autumn / east.length).toBeGreaterThan(0.5);
	});

	it('against the month: 1.29 against 0.94 (1.38); the day before: 1.45 against 0.92 (1.57)', () => {
		const same = compare({ ...PRECISE, wind: 'same' });
		expect([r2(same.east.median), r2(same.rest.median), r2(same.ratio)]).toEqual([
			1.29, 0.94, 1.38
		]);
		const c = compare(PRECISE);
		expect([c.east.n, c.rest.n]).toEqual([33, 117]);
		expect([r2(c.east.median), r2(c.rest.median), r2(c.ratio)]).toEqual([1.45, 0.92, 1.57]);
	});

	it('by direction the day before: NE 1.48, E 1.76, SE 1.20; W 0.80, NW 0.82', () => {
		const by = Object.fromEntries(byDirection(PRECISE).map((d) => [d.wind, r2(d.median)]));
		expect([by.NE, by.E, by.SE, by.W, by.NW]).toEqual([1.48, 1.76, 1.2, 0.8, 0.82]);
	});
});

describe.skipIf(!hasVenvPython())('against pandas in .venv', () => {
	it('all 16 versions of the question: the same days, medians and ratios as pandas', () => {
		const out = runSnippet(`import json
import numpy as np
import pandas as pd
captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
species = pd.read_csv("species.csv")
effort = pd.read_csv("effort.csv", parse_dates=["date"])
weather = pd.read_csv("weather.csv", parse_dates=["date"]).set_index("date")
captures = captures.merge(species[["code", "strategy"]], left_on="species", right_on="code")
captures["date"] = captures["caught_at"].dt.normalize()
days = effort.groupby("date")["net_hours"].sum().to_frame()
days["migrants"] = captures[captures["strategy"] != "resident"].groupby("date").size().reindex(days.index, fill_value=0)
days["rate"] = 100 * days["migrants"] / days["net_hours"]
days["same"] = weather["wind_dir"].reindex(days.index)
days["before"] = weather["wind_dir"].shift(1).reindex(days.index)
out = {}
for sel in ["all", "migration"]:
    for fall in ["in", "out"]:
        d = days if sel == "all" else days[days.index.month.isin([4, 5, 8, 9, 10])]
        if fall == "out":
            d = d.drop(pd.to_datetime(["2026-10-14", "2026-10-15"]))
        d = d.copy()
        d["month"] = d["rate"] / d.groupby(d.index.month)["rate"].transform("median")
        for m in ["rate", "month"]:
            for w in ["same", "before"]:
                x = d[[m, w]].replace([np.inf, -np.inf], np.nan).dropna()
                east = x[w].isin(["NE", "E", "SE"])
                out[f"{sel} {m} {w} {fall}"] = [int(east.sum()), x[east][m].median(), int((~east).sum()), x[~east][m].median()]
print(json.dumps(out))`);
		const py = JSON.parse(out);
		for (const q of QUESTIONS) {
			const [en, em, rn, rm] = py[`${q.days} ${q.measure} ${q.wind} ${q.fall}`];
			const c = compare(q);
			const msg = JSON.stringify(q);
			expect([c.east.n, c.rest.n], msg).toEqual([en, rn]);
			expect(c.east.median, msg).toBeCloseTo(em, 10);
			expect(c.rest.median, msg).toBeCloseTo(rm, 10);
		}
	});

	it('the notebook page: the busiest days, 1.45 against 0.92, the months, one strip plot', () => {
		const { stdout, figures } = runFigures(examples.questions);
		expect(stdout).toMatch(/2026-10-14\s+54\.0\s+286\s+286\s+529\.6/);
		expect(stdout).toMatch(/2026-10-15\s+55\.5\s+157\s+157\s+282\.9/);
		expect(stdout).toMatch(/net_hours\s+69\.0\nper_100h\s+25\.7/);
		expect(stdout).toMatch(/False\s+117\s+0\.92\nTrue\s+33\s+1\.45/);
		expect(stdout).toMatch(
			/4\s+26\.7\s+NaN\n5\s+19\.8\s+33\.7\n8\s+30\.6\s+NaN\n9\s+30\.6\s+56\.6\n10\s+45\.7\s+94\.6/
		);
		expect(figures).toHaveLength(1);
		const fs = figures[0].figspec!;
		expect(fs.x.categories).toEqual(['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']);
		expect(fs.x.label).toBe('Wind the day before');
		const points = fs.panels[0].marks.filter((m) => m.kind === 'point');
		expect(points.length).toBeGreaterThan(0);
		expect(fs.legend?.entries).toEqual(['False', 'True']);
	});

	it('the TryThis changes: same-day wind 1.29 / 0.94; with the fall 1.45 / 0.92; raw rates 61.0 / 28.6', () => {
		const head = examples.questions.split('\norder =')[0];
		expect(runSnippet(head.replace('.shift(1)', ''))).toMatch(
			/False\s+116\s+0\.94\nTrue\s+34\s+1\.29/
		);
		expect(
			runSnippet(head.replace('.drop(pd.to_datetime(["2026-10-14", "2026-10-15"]))', ''))
		).toMatch(/False\s+117\s+0\.92\nTrue\s+35\s+1\.45/);
		expect(runSnippet(head.replace('["vs_month"].agg', '["rate"].agg'))).toMatch(
			/False\s+117\s+28\.57\nTrue\s+33\s+60\.99/
		);
	});
});
