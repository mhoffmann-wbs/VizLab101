// Pins every number the questions and content.{en,de}.md state: captures per day and strategy as the
// grammar engine counts them (days.ts, the hand-built chart), the same numbers from pandas in .venv (the
// panel), the four-library line, and what the TryThis edits do.
import { describe, expect, it } from 'vitest';
import type { TopLevelSpec } from 'vega-lite';
import { codegen, LIBRARIES } from '#lib/gg/codegen/index.ts';
import { render } from '#lib/gg/render.ts';
import { vegaFigure } from '#lib/gg/vega.ts';
import type { FigSpec } from '#lib/python/figspec.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import { column } from '#lib/data/index.ts';
import * as vega from 'vega';
import { compile } from 'vega-lite';
import examples from './examples.ts';
import { ANCHORS, ANY7, ANY7_TOP, busiest, weeks } from './weeks.ts';
import {
	DAYS,
	KINDS,
	QUESTIONS,
	SMOOTH,
	SMOOTH_BY,
	STRATEGIES,
	TOTAL,
	VIEWS,
	dayOf,
	isRight,
	rolling,
	spec
} from './days.ts';

const argmax = (vs: (number | null)[], from = 0, to = vs.length) => {
	let best = from;
	for (let i = from; i < to; i++) if ((vs[i] ?? -1) > (vs[best] ?? -1)) best = i;
	return best;
};
const JULY = dayOf('2026-07-01').i;
const ZERO_DAYS = ['03-20', '03-23', '05-24', '06-23', '06-25', '06-28', '07-03', '07-09'];

describe('the days', () => {
	it('15 March to 15 November: 246 days, 4,499 birds; 8 days without a capture, 238 with', () => {
		expect(DAYS).toHaveLength(246);
		expect([DAYS[0].date, DAYS.at(-1)!.date]).toEqual(['2026-03-15', '2026-11-15']);
		expect(TOTAL.reduce((a, b) => a + b, 0)).toBe(4499);
		const zero = DAYS.filter((d) => d.total === 0).map((d) => d.date.slice(5));
		expect(zero).toEqual(ZERO_DAYS);
		expect(DAYS.length - zero.length).toBe(238);
	});

	it('of the 8 days, nets stayed closed on 6; on 23 June and 9 July they were open and caught nothing', () => {
		const open = new Set(column('effort', 'date') as string[]);
		const zero = DAYS.filter((d) => d.total === 0).map((d) => d.date);
		expect(zero.filter((d) => open.has(d))).toEqual(['2026-06-23', '2026-07-09']);
		const [ed, eh] = [column('effort', 'date'), column('effort', 'net_hours') as number[]];
		const hours = eh.filter((_, k) => ed[k] === '2026-06-23').reduce((a, b) => a + b, 0);
		expect(hours).toBeCloseTo(75.5, 9);
		// the six closed days: heavy rain (over 10 mm) on every one
		const [wd, rain] = [column('weather', 'date'), column('weather', 'rain_mm') as number[]];
		const closed = zero.filter((d) => !open.has(d));
		expect(closed).toHaveLength(6);
		for (const d of closed) expect(rain[wd.indexOf(d)]).toBeGreaterThan(10);
	});

	it('each question: one per kind, a best view each, texts in both languages', () => {
		expect(QUESTIONS.map((q) => q.kind)).toEqual([...KINDS]);
		expect(QUESTIONS.map((q) => q.best)).toEqual([...VIEWS]);
		for (const q of QUESTIONS) for (const l of ['en', 'de'] as const) expect(q.why[l]).not.toBe('');
	});

	it('busiest day: 14 October, 286, then 15 October 157; the 7-day mean tops out at 97 on 13 October (65 birds)', () => {
		const top = argmax(TOTAL);
		expect(DAYS[top].date).toBe('2026-10-14');
		expect(TOTAL[top]).toBe(286);
		expect([...TOTAL].sort((a, b) => b - a)[1]).toBe(157);
		expect(dayOf('2026-10-15').total).toBe(157);
		const s = argmax(SMOOTH);
		expect(DAYS[s].date).toBe('2026-10-13');
		expect(Math.round(SMOOTH[s]!)).toBe(97);
		expect(DAYS[s].total).toBe(65);
		expect(isRight(QUESTIONS[0], top)).toBe(true);
		expect(isRight(QUESTIONS[0], s)).toBe(false);
	});

	it('spring: the mean peaks on 14 May at 26; 16 April had 31; ±6 a day; an April hump of 21 on 15 April', () => {
		const s = argmax(SMOOTH, 0, JULY);
		expect(DAYS[s].date).toBe('2026-05-14');
		expect(Math.round(SMOOTH[s]!)).toBe(26);
		// the right window is the peak ± 3 days
		expect(QUESTIONS[1].right).toEqual([DAYS[s - 3].date, DAYS[s + 3].date]);
		expect(dayOf('2026-04-16').total).toBe(31);
		expect(isRight(QUESTIONS[1], dayOf('2026-04-16').i)).toBe(false);
		// the highest spring day (17 May, 37) lies within the hump
		const d = argmax(TOTAL, 0, JULY);
		expect([DAYS[d].date, TOTAL[d]]).toEqual(['2026-05-17', 37]);
		const [a, b] = [dayOf('2026-04-01').i, dayOf('2026-05-31').i];
		const diffs = TOTAL.slice(a + 1, b + 1).map((v, k) => Math.abs(v - TOTAL[a + k]));
		expect(Math.round(diffs.reduce((x, y) => x + y, 0) / diffs.length)).toBe(6);
		const apr = argmax(SMOOTH, dayOf('2026-04-01').i, dayOf('2026-04-30').i);
		expect(DAYS[apr].date).toBe('2026-04-15');
		expect(Math.round(SMOOTH[apr]!)).toBe(21);
	});

	it('long-distance: autumn peak 27 August at 28 a day; the total keeps rising to mid-October', () => {
		const ld = SMOOTH_BY['long-distance'];
		const p = argmax(ld, JULY);
		expect(DAYS[p].date).toBe('2026-08-27');
		expect(Math.round(ld[p]!)).toBe(28);
		expect(QUESTIONS[2].right).toEqual([DAYS[p - 3].date, DAYS[p + 3].date]);
		expect(isRight(QUESTIONS[2], argmax(SMOOTH, JULY))).toBe(false);
		// short-distance: the October wave
		expect(DAYS[argmax(SMOOTH_BY['short-distance'], JULY)].date).toBe('2026-10-13');
	});

	it('rolling: the parts add up to the whole', () => {
		SMOOTH.forEach((v, i) => {
			if (v === null) expect(SMOOTH_BY.resident[i]).toBeNull();
			else expect(STRATEGIES.reduce((a, s) => a + SMOOTH_BY[s][i]!, 0)).toBeCloseTo(v, 9);
		});
		expect(rolling([1, 2, 3, 4, 5], 3)).toEqual([null, 2, 3, 4, null]);
	});
});

describe('captures per day in four libraries', () => {
	it.each(LIBRARIES)('%s: the snippet is what the grammar engine writes for spec', (lib) => {
		const g = codegen(spec, lib);
		expect(g.ok && g.code).toBe(examples.perDay[lib]);
	});

	it('the engine: 238 points, the days without a capture are left out', () => {
		const pts = render(spec, { style: 'matplotlib' }).panels[0].series[0].points;
		expect(pts).toHaveLength(238);
		expect(pts.map((p) => p.y)).toEqual(TOTAL.filter((v) => v > 0));
	});
});

/** Lines of the figure's Axes `i`, as y values (NaN as null). */
const LINES = (i: number) => String.raw`
import json, math
print(json.dumps([[None if math.isnan(v) else float(v) for v in l.get_ydata()] for l in axes[${i}].get_lines()]))`;

describe.skipIf(!hasVenvPython())('the panels, run in .venv', () => {
	const code = examples.threeViews.replace('plt.show()', '');
	const lines = (c: string, i: number) =>
		JSON.parse(
			runSnippet(c + LINES(i))
				.trim()
				.split('\n')
				.at(-1)!
		) as (number | null)[][];
	const close = (got: (number | null)[], want: (number | null)[]) => {
		expect(got).toHaveLength(want.length);
		got.forEach((v, k) => {
			if (want[k] === null) expect(v).toBeNull();
			else expect(v).toBeCloseTo(want[k]!, 9);
		});
	};

	it('nlargest prints 14 October 286, 15 October 157, 30 September 68', () => {
		const out = runFigures(examples.threeViews).stdout;
		expect(out).toMatch(/^2026-10-14\s+286\s*$/m);
		expect(out).toMatch(/^2026-10-15\s+157\s*$/m);
		expect(out).toMatch(/^2026-09-30\s+68\s*$/m);
	});

	it('three panels as titled; every line is the days.ts series', () => {
		const fs = runFigures(examples.threeViews).figures[0].figspec as FigSpec;
		expect(fs.panels.map((p) => p.title)).toEqual([
			'Captures per day',
			'7-day mean',
			'7-day mean by strategy'
		]);
		const [day, smooth, by] = [lines(code, 0), lines(code, 1), lines(code, 2)];
		close(day[0], TOTAL);
		close(smooth[0], TOTAL);
		close(smooth[1], SMOOTH);
		expect(by).toHaveLength(3);
		STRATEGIES.forEach((s, k) => close(by[k], SMOOTH_BY[s]));
		expect(fs.legend?.entries).toEqual([...STRATEGIES]);
	});

	it('TryThis: without center=True the mean lags; its peak moves 3 days later, to 16 October', () => {
		const c = code.replace('daily.rolling(7, center=True)', 'daily.rolling(7)');
		expect(c).not.toBe(code);
		const ys = lines(c, 1)[1];
		const top = argmax(ys);
		expect(DAYS[top].date).toBe('2026-10-16');
		expect(DAYS[argmax(SMOOTH)].date).toBe('2026-10-13');
	});

	it('TryThis: a 29-day window merges the spring humps (peak 4 May) and the autumn top drops to 56 on 2 October', () => {
		const c = code.replaceAll('rolling(7,', 'rolling(29,');
		expect(c.match(/rolling\(29,/g)).toHaveLength(2);
		const ys = lines(c, 1)[1];
		expect(ys).toEqual(rolling(TOTAL, 29).map((v, k) => (v === null ? null : ys[k])));
		const spring = argmax(ys, 0, JULY);
		expect(DAYS[spring].date).toBe('2026-05-04');
		const top = argmax(ys);
		expect(DAYS[top].date).toBe('2026-10-02');
		expect(Math.round(ys[top]!)).toBe(56);
		// one hump: nothing between mid-April and mid-May dips below both ends (with 7 days it does)
		const [a, b] = [dayOf('2026-04-15').i, dayOf('2026-05-14').i];
		const oneHump = (v: (number | null)[]) =>
			v.slice(a, b + 1).every((y) => y! >= Math.min(v[a]!, v[b]!));
		expect(oneHump(ys)).toBe(true);
		expect(oneHump(SMOOTH)).toBe(false);
	});

	it.each(['matplotlib', 'seaborn', 'plotly'] as const)(
		'%s draws one line of 238 points, the counts of the days with captures',
		(lib) => {
			const fs = runFigures(examples.perDay[lib]).figures[0].figspec as FigSpec;
			expect(fs.title).toBe('Captures per day');
			const line = fs.panels[0].marks.find((m) => m.kind === 'line')!;
			expect(line.points).toHaveLength(1);
			expect(line.points![0].map((p) => p[1])).toEqual(TOTAL.filter((v) => v > 0));
		}
	);

	it('TryThis: resample instead of groupby gives 246 points, 8 of them at 0', () => {
		const c = examples.perDay.plotly.replace(
			'captures.groupby("day")',
			'captures.resample("D", on="day")'
		);
		expect(c).not.toBe(examples.perDay.plotly);
		const fs = runFigures(c).figures[0].figspec as FigSpec;
		const pts = fs.panels[0].marks.find((m) => m.kind === 'line')!.points![0];
		expect(pts.map((p) => p[1])).toEqual(TOTAL);
		expect(pts.filter((p) => p[1] === 0)).toHaveLength(8);
	});

	it('Altair: Vega counts per day, 238 points', async () => {
		const f = runFigures(examples.perDay.altair).figures[0] as { spec: string };
		const v = await vegaFigure(JSON.parse(f.spec) as TopLevelSpec);
		const line = v.panels[0].marks.find((m) => m.kind === 'line')!;
		// Vega's numbers come back from pixel positions: round them
		expect(line.points![0].map((p) => Math.round(p[1]))).toEqual(TOTAL.filter((v) => v > 0));
	});
});

// ---- second example: weeks or any seven days, and a rate with gaps --------------------------------

const FALL = dayOf('2026-10-14').i;

describe('weeks (model)', () => {
	it('15 March 2026 is a Sunday; every anchor gives 36 weeks that cover the season once', () => {
		expect(new Date('2026-03-15T00:00:00Z').getUTCDay()).toBe(0);
		for (const a of ANCHORS) {
			const ws = weeks(a);
			expect(ws).toHaveLength(36);
			expect(ws.reduce((t, w) => t + w.sum, 0)).toBe(4499);
			expect(ws.reduce((t, w) => t + w.last - w.first + 1, 0)).toBe(246);
		}
	});

	it('"W" (Sunday): 12–18 October is the busiest week with 647, two thirds of it the fall and the day after', () => {
		const ws = weeks('SUN');
		const top = busiest(ws);
		expect([DAYS[top.first].date, DAYS[top.last].date, top.sum]).toEqual([
			'2026-10-12',
			'2026-10-18',
			647
		]);
		expect(TOTAL[FALL] + TOTAL[FALL + 1]).toBe(443);
		expect((443 / 647) * 3).toBeCloseTo(2, 0);
		// the first bar: one day, one bird
		expect([ws[0].last - ws[0].first + 1, ws[0].sum]).toEqual([1, 1]);
		expect(ws.at(-1)!.last - ws.at(-1)!.first + 1).toBe(7);
	});

	it('"W-WED": 8–14 October, 550, and 15 October starts the next week', () => {
		const ws = weeks('WED');
		const top = busiest(ws);
		expect([DAYS[top.first].date, top.last, top.sum]).toEqual(['2026-10-08', FALL, 550]);
		expect(ws.some((w) => w.first === FALL + 1)).toBe(true);
	});

	it('the busiest week ranges from 550 to 681 across the seven anchors; "W-FRI" gives 10–16 October, 681', () => {
		const tops = ANCHORS.map((a) => busiest(weeks(a)).sum);
		expect([Math.min(...tops), Math.max(...tops)]).toEqual([550, 681]);
		const fri = busiest(weeks('FRI'));
		expect([DAYS[fri.first].date, DAYS[fri.last].date, fri.sum]).toEqual([
			'2026-10-10',
			'2026-10-16',
			681
		]);
	});

	it('"W-SAT" leaves a last bar of 1 day', () => {
		const last = weeks('SAT').at(-1)!;
		expect(last.last - last.first + 1).toBe(1);
	});

	it('any 7 days: at most 681, centred on 13 October; never below the busiest week of any anchor', () => {
		expect(ANY7_TOP).toEqual({ i: dayOf('2026-10-13').i, sum: 681 });
		for (const a of ANCHORS) expect(busiest(weeks(a)).sum).toBeLessThanOrEqual(681);
		expect(ANY7.filter((v) => v === null)).toHaveLength(6);
	});
});

/** The line marks of a Vega-Lite spec, rendered headless: per line, its items' datum and `defined`. */
async function vegaLines(spec: string) {
	const view = new vega.View(vega.parse(compile(JSON.parse(spec) as TopLevelSpec).spec), {
		renderer: 'none'
	});
	await view.runAsync();
	type N = {
		marktype?: string;
		items?: N[];
		datum?: Record<string, number | null>;
		defined?: boolean;
	};
	const out: N[][] = [];
	const walk = (n: N) => {
		if (n.marktype === 'line') out.push(n.items ?? []);
		for (const i of n.items ?? []) walk(i);
	};
	walk((view.scenegraph() as unknown as { root: N }).root);
	return out;
}

describe.skipIf(!hasVenvPython())('weeks and the rate, run in .venv', () => {
	it("pandas' weeks for every anchor are the model's: label, days, sum", () => {
		const out = runSnippet(String.raw`import json
import pandas as pd
captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
daily = captures.resample("D", on="caught_at").size()
out = {}
for a in ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"]:
    r = daily.resample("W-" + a)
    out[a] = [[str(d.date()), int(n), int(s)] for d, n, s in zip(r.sum().index, r.size(), r.sum())]
print(json.dumps(out))`);
		const got = JSON.parse(out) as Record<string, [string, number, number][]>;
		for (const a of ANCHORS)
			expect(got[a]).toEqual(weeks(a).map((w) => [w.label, w.last - w.first + 1, w.sum]));
		expect(got.SUN[0][0]).toBe('2026-03-15'); // "W" is "W-SUN"
	});

	it('the weeks panel prints the busiest weeks, the cut ends and the 7-day top', () => {
		const out = runSnippet(examples.weekly);
		expect(out).toMatch(/2026-10-18\s+647\n2026-10-04\s+376\n2026-10-11\s+314/);
		expect(out).toContain('days in the first and the last week: 1 7');
		expect(out).toContain('any 7 days: 681 around 13 Oct');
	});

	it('the bars: 36, each from half a day before its first day, as wide as its days', () => {
		const out = runSnippet(
			examples.weekly +
				'\nimport json, matplotlib.dates as mdates\nps = plt.gcf().axes[0].patches\nprint(json.dumps([[p.get_x() - mdates.date2num(pd.Timestamp("2026-03-15")), float(p.get_width()), float(p.get_height())] for p in ps]))'
		);
		const bars = JSON.parse(out.trim().split('\n').at(-1)!) as [number, number, number][];
		const ws = weeks('SUN');
		expect(bars).toHaveLength(36);
		bars.forEach(([x, wd, ht], i) => {
			expect(x).toBeCloseTo(ws[i].first - 0.5, 9);
			expect(wd).toBe(ws[i].last - ws[i].first + 1);
			expect(ht).toBe(ws[i].sum);
		});
	});

	it('TryThis: "W-WED" makes 8–14 October the top with 550; "W-FRI" 10–16 October with 681', () => {
		const top = (rule: string) => {
			const code = examples.weekly.replace('rule = "W"', `rule = "${rule}"`);
			expect(code).not.toBe(examples.weekly);
			return runSnippet(code).split('\n')[1];
		};
		expect(top('W-WED')).toMatch(/^2026-10-14\s+550$/);
		expect(top('W-FRI')).toMatch(/^2026-10-16\s+681$/);
	});

	const RATE = String.raw`
import json
print(json.dumps({"r1014": table.loc[table["day"] == "2026-10-14", ["captures", "net_hours", "rate"]].values.tolist()[0],
    "r0623": table.loc[table["day"] == "2026-06-23", ["captures", "net_hours", "rate"]].values.tolist()[0],
    "pm1": table["rate"].rolling(7, center=True, min_periods=1).mean().tolist(),
    "trail": table["rate"].rolling(7, min_periods=1).mean().tolist()}))`;

	it('the rate panel: six closed days, 37 without a pandas mean; 14 October 529.6 in 54 net-hours, 23 June a real 0', () => {
		const out = runSnippet(examples.rate + RATE);
		expect(out).toContain(
			"every net closed: ['20 Mar', '23 Mar', '24 May', '25 Jun', '28 Jun', '03 Jul']"
		);
		expect(out).toContain('37 days without a pandas 7-day mean');
		const r = JSON.parse(out.trim().split('\n').at(-1)!);
		expect(r.r1014[0]).toBe(286);
		expect(r.r1014[1]).toBe(54);
		expect(r.r1014[2]).toBeCloseTo(529.63, 2);
		expect(r.r0623).toEqual([0, 75.5, 0]);
	});

	it('Altair: the rate line breaks at the six closed days; the window mean has none, peaks at 186.4 on 13 October and equals pandas with min_periods=1', async () => {
		const f = runFigures(examples.rate);
		const r = JSON.parse(
			runSnippet(examples.rate + RATE)
				.trim()
				.split('\n')
				.at(-1)!
		);
		const [rate, mean] = await vegaLines((f.figures[0] as unknown as { spec: string }).spec);
		expect(rate).toHaveLength(246);
		expect(rate.filter((i) => i.defined === false)).toHaveLength(6);
		expect(mean.filter((i) => i.defined === false)).toHaveLength(0);
		const m = mean.map((i) => i.datum!.mean_rate as number);
		m.forEach((v, i) => expect(v).toBeCloseTo(r.pm1[i], 9));
		const top = m.indexOf(Math.max(...m));
		expect(top).toBe(dayOf('2026-10-13').i);
		expect(m[top]).toBeCloseTo(186.4, 1);
	});

	it('TryThis: min_periods=1 leaves no day without a pandas mean', () => {
		const code = examples.rate.replace(
			'rolling(7, center=True)',
			'rolling(7, center=True, min_periods=1)'
		);
		expect(code).not.toBe(examples.rate);
		expect(runSnippet(code)).toContain('0 days without a pandas 7-day mean');
	});

	it('TryThis: frame=[-6, 0] moves the peak of the mean to 16 October', async () => {
		const code = examples.rate.replace('frame=[-3, 3]', 'frame=[-6, 0]');
		expect(code).not.toBe(examples.rate);
		const [, mean] = await vegaLines(
			(runFigures(code).figures[0] as unknown as { spec: string }).spec
		);
		const m = mean.map((i) => i.datum!.mean_rate as number);
		expect(m.indexOf(Math.max(...m))).toBe(dayOf('2026-10-16').i);
	});
});
