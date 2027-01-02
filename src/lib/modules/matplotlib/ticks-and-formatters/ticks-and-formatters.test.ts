// Pins every number content.{en,de}.md and the lesson state: the ticks the locator returns, the label
// on each (shown or not), which labels name the wrong month and which overlap, for every width the
// slider reaches, each of the four ways and both y formats, against matplotlib in .venv running the
// lesson's own code; the label widths; the snippets' printouts and what each TryThis edit gives; and
// that meta.docs covers every call.
import { describe, expect, it } from 'vitest';
import { docMembers, usedMembers } from '#lib/docs/index.ts';
import { hasVenvPython, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import meta from './meta.ts';
import * as dt from './dates.ts';
import {
	CLASSES,
	DIGIT,
	NAME_WIDTH,
	NAMES,
	WAYS,
	WIDTHS,
	YFORMATS,
	Y_CLASSES,
	code,
	state
} from './axis.ts';

describe('the model', () => {
	it('at 6.4 in the locator returns 2–12, nine of them in the view; set_xticklabels starts at 2', () => {
		const s = state(6.4, 'labels', 'default');
		expect(s.xticks.map((t) => t.at)).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
		expect(s.xticks.filter((t) => t.shown)).toHaveLength(9);
		expect(s.xticks.map((t) => t.label)).toEqual([...NAMES, '', '']);
		expect(s.wrong).toBe(9); // eight names one month late, and an empty label at November
	});

	it('below 5.2 in, ticks every two months: Apr, May, Jun, Jul on April, June, August, October', () => {
		const s = state(4.8, 'labels', 'default');
		const shown = s.xticks.filter((t) => t.shown);
		expect(shown.map((t) => [t.at, t.label])).toEqual([
			[4, 'Apr'],
			[6, 'May'],
			[8, 'Jun'],
			[10, 'Jul']
		]);
		expect(s.wrong).toBe(3);
		expect(WIDTHS.filter((w) => state(w, 'numbers', 'default').xticks.length === 11)[0]).toBe(5.2);
	});

	it('from 2.8 to 4.8 in, steps of two; at 2.4 in, 2.5: 5.0, 7.5, 10.0, and the formatter leaves 7.5 unnamed', () => {
		const two = WIDTHS.filter(
			(w) =>
				state(w, 'numbers', 'default').xticks[1]?.at -
					state(w, 'numbers', 'default').xticks[0].at ===
				2
		);
		expect(two).toEqual([2.8, 3.2, 3.6, 4, 4.4, 4.8]);
		for (const w of two)
			expect(
				state(w, 'labels', 'default')
					.xticks.filter((t) => t.shown)
					.map((t) => t.label)
			).toEqual(['Apr', 'May', 'Jun', 'Jul']);
		const narrow = (way: 'numbers' | 'formatter') =>
			state(2.4, way, 'default')
				.xticks.filter((t) => t.shown)
				.map((t) => t.label);
		expect(narrow('numbers')).toEqual(['5.0', '7.5', '10.0']);
		expect(narrow('formatter')).toEqual(['May', '', 'Oct']);
	});

	it('set_xticks keeps nine ticks at every width: the labels overlap below 3.2 in', () => {
		expect(WIDTHS.filter((w) => state(w, 'ticks', 'default').overlaps > 0)).toEqual([2.4, 2.8]);
		expect(WIDTHS.every((w) => state(w, 'ticks', 'default').wrong === 0)).toBe(true);
	});

	it('a formatter names whatever ticks the locator picks: never wrong, never overlapping', () => {
		for (const w of WIDTHS) {
			const s = state(w, 'formatter', 'default');
			expect(s.wrong, String(w)).toBe(0);
			expect(s.overlaps, String(w)).toBe(0);
		}
	});

	it('the y axis: 0 to 1,400 by 200 at every width', () => {
		expect(state(6.4, 'numbers', 'comma').yticks.map((t) => t.label)).toEqual([
			'0',
			'200',
			'400',
			'600',
			'800',
			'1,000',
			'1,200',
			'1,400'
		]);
	});
});

describe('the code', () => {
	it('meta.docs covers every call in the snippets, the lesson code and the TryThis edits', () => {
		const documented = new Set(meta.docs.flatMap(docMembers));
		const all = [
			examples.objects,
			examples.shifted,
			...WAYS.flatMap((w) => YFORMATS.map((y) => code(6.4, w, y))),
			'ax.yaxis.set_major_locator(MultipleLocator(500))'
		];
		const missing = new Set(all.flatMap(usedMembers).filter((m) => !documented.has(m)));
		expect([...missing]).toEqual([]);
	});
});

/** Appended to the lesson's code (without plt.show) for each state. */
const PROBE = String.raw`
import json, warnings
fig.draw_without_rendering()
x0, x1 = ax.get_xlim()
y0, y1 = ax.get_ylim()
ticks = list(zip(ax.get_xticks(), ax.get_xticklabels()))
shown = [l for t, l in ticks if x0 <= t <= x1 and l.get_text()]
ext = [l.get_window_extent() for l in shown]
print(json.dumps({
    "locator": type(ax.xaxis.get_major_locator()).__name__,
    "formatter": type(ax.xaxis.get_major_formatter()).__name__,
    "yformatter": type(ax.yaxis.get_major_formatter()).__name__,
    "xticks": [[float(t), l.get_text()] for t, l in ticks],
    "overlaps": int(sum(ext[i].x1 > ext[i + 1].x0 for i in range(len(ext) - 1))),
    "yticks": [[float(t), l.get_text()] for t, l in zip(ax.get_yticks(), ax.get_yticklabels()) if y0 <= t <= y1],
    "warned": [str(w.message)[:40] for w in caught],
}))
plt.close("all")
`;

describe.skipIf(!hasVenvPython())('matplotlib in .venv', () => {
	const states = WIDTHS.flatMap((w) => WAYS.flatMap((way) => YFORMATS.map((y) => ({ w, way, y }))));

	it('every width, way and y format: ticks, labels, overlaps and classes as the lesson draws them', () => {
		const program = states
			.map(({ w, way, y }) => {
				const c = code(w, way, y).replace(/\nplt\.show\(\)$/, '');
				const body = c
					.split('\n')
					.map((l) => `    ${l}`)
					.join('\n');
				return `import warnings\nwith warnings.catch_warnings(record=True) as caught:\n    warnings.simplefilter("always")\n${body}\n${PROBE}`;
			})
			.join('\n');
		const figs = runSnippet(program)
			.trim()
			.split('\n')
			.map((l) => JSON.parse(l));
		expect(figs).toHaveLength(states.length);
		figs.forEach((f, i) => {
			const { w, way, y } = states[i];
			const s = state(w, way, y);
			const at = `${w} in, ${way}, ${y}`;
			expect(f.locator, at).toBe(CLASSES[way].locator);
			expect(f.formatter, at).toBe(CLASSES[way].formatter);
			expect(f.yformatter, at).toBe(Y_CLASSES[y]);
			expect(f.xticks, at).toEqual(s.xticks.map((t) => [t.at, t.label]));
			expect(f.overlaps, at).toBe(s.overlaps);
			// matplotlib writes negative numbers with a real minus; none is in view here.
			expect(f.yticks, at).toEqual(s.yticks.map((t) => [t.at, t.label]));
			// Only set_xticklabels without set_xticks warns.
			expect(f.warned.length > 0, at).toBe(way === 'labels');
		});
	});

	it('label widths at 10 pt: the month names and a digit', () => {
		const out = JSON.parse(
			runSnippet(String.raw`
import json
import matplotlib.pyplot as plt
fig, ax = plt.subplots()
texts = [ax.text(0, 0, s) for s in ${JSON.stringify([...NAMES, '2', '10', '12'])}]
fig.draw_without_rendering()
print(json.dumps([t.get_window_extent().width * 72 / fig.dpi for t in texts]))`)
		);
		NAMES.forEach((n, i) => expect(Math.abs(out[i] - NAME_WIDTH[n]), n).toBeLessThan(0.01));
		// Whole-number labels, a pixel apart at most (extents snap to pixels at 100 dpi).
		[1, 2, 2].forEach((len, i) => expect(Math.abs(out[9 + i] - len * DIGIT)).toBeLessThan(0.15));
	});

	it('objects: AutoLocator and ScalarFormatter on both axes; eleven x ticks for a view of 2.6 to 11.4', () => {
		expect(runSnippet(examples.objects).trim().split('\n')).toEqual([
			'AutoLocator ScalarFormatter',
			'AutoLocator ScalarFormatter',
			'x view: 2.6 to 11.4',
			'x ticks: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]',
			"y labels: ['−200', '0', '200', '400', '600', '800', '1000', '1200', '1400', '1600']"
		]);
	});

	it('shifted: Mar at the hidden 2, Apr at 3 … Nov at 10, nothing at 11', () => {
		expect(runSnippet(examples.shifted).trim().split('\n')).toEqual([
			"2 'Mar'  (outside the view)",
			"3 'Apr'",
			"4 'May'",
			"5 'Jun'",
			"6 'Jul'",
			"7 'Aug'",
			"8 'Sep'",
			"9 'Oct'",
			"10 'Nov'",
			"11 ''",
			"12 ''  (outside the view)"
		]);
	});

	it('TryThis: set_xticks with labels gives each month its name, nine ticks, no warning', () => {
		const fixed = examples.shifted.replace(
			'ax.set_xticklabels(names)',
			'ax.set_xticks(months.index, labels=names)'
		);
		expect(runSnippet(fixed).trim().split('\n')).toEqual(NAMES.map((n, i) => `${i + 3} '${n}'`));
		const warned = runSnippet(
			`import warnings\nwarnings.filterwarnings("error", message="set_ticklabels")\n${fixed}\nprint("no warning")`
		);
		expect(warned.trim().split('\n').at(-1)).toBe('no warning');
	});

	it('TryThis: a format string as the y formatter writes 1,000; MultipleLocator(500) puts ticks every 500', () => {
		const comma = examples.objects.replace(
			'fig.draw_without_rendering()',
			'ax.yaxis.set_major_formatter("{x:,.0f}")\nfig.draw_without_rendering()'
		);
		const out = runSnippet(comma).trim().split('\n');
		expect(out[1]).toBe('AutoLocator StrMethodFormatter');
		expect(out[4]).toBe(
			"y labels: ['−200', '0', '200', '400', '600', '800', '1,000', '1,200', '1,400', '1,600']"
		);
		const every500 = comma
			.replace(
				'import matplotlib.pyplot as plt',
				'import matplotlib.pyplot as plt\nfrom matplotlib.ticker import MultipleLocator'
			)
			.replace(
				'ax.yaxis.set_major_formatter',
				'ax.yaxis.set_major_locator(MultipleLocator(500))\nax.yaxis.set_major_formatter'
			);
		const out2 = runSnippet(every500).trim().split('\n');
		expect(out2[1]).toBe('MultipleLocator StrMethodFormatter');
		expect(out2[4]).toBe("y labels: ['−500', '0', '500', '1,000', '1,500']");
	});
});

// ---- second example: dates on the axis -------------------------------------------------------------

describe('the date data (model)', () => {
	it('246 days from 15 March to 15 November, 4,499 captures, the busiest day 14 October with 286', () => {
		expect(dt.DAILY).toHaveLength(246);
		expect(dt.dayNumber('2026-03-15')).toBe(dt.DAILY[0].day);
		expect(dt.dayNumber('2026-11-15')).toBe(dt.DAILY.at(-1)!.day);
		expect(dt.TOTAL).toBe(4499);
		const top = dt.DAILY.reduce((a, b) => (b.n > a.n ? b : a));
		expect([top.n, new Date(top.day * 864e5).toISOString().slice(0, 10)]).toEqual([
			286,
			'2026-10-14'
		]);
	});

	it('the view of the season runs from 2 March 18:00 to 27 November 06:00; y limits as matplotlib', () => {
		expect(dt.XLIMS.season[0]).toBeCloseTo(dt.dayNumber('2026-03-02') + 0.75, 9);
		expect(dt.XLIMS.season[1]).toBeCloseTo(dt.dayNumber('2026-11-27') + 0.25, 9);
		expect(dt.YLIM.count.map((v) => Math.round(v * 10) / 10)).toEqual([-14.3, 300.3]);
		expect(dt.YLIM.share[0]).toBeCloseTo(-0.04976661480328962, 9);
		expect(dt.YLIM.share[1]).toBeCloseTo(1.0499888864192042, 9);
	});

	it('at 6.4 in the month ticks are 39.8 to 41.1 pt apart, and the margin under the axes is 28.5 pt', () => {
		const s = dt.state(6.4, 'season', 'default', 'count');
		const gaps = s.xticks.slice(1).map((t, i) => s.px(t.at) - s.px(s.xticks[i].at));
		expect([Math.min(...gaps), Math.max(...gaps)].map((v) => Math.round(v * 10) / 10)).toEqual([
			39.8, 41.1
		]);
		expect(s.axes.y).toBeCloseTo(28.5, 1);
		expect(dt.DAILY.filter((d) => d.n === 0)).toHaveLength(8);
		expect(1 - dt.SHARE[dt.dayNumber('2026-10-01') - dt.DAILY[0].day].n).toBeCloseTo(0.328, 3);
	});

	it('the share: 66.4 % by 30 September, 67.2 % by 1 October, half by 8 September', () => {
		const at = (iso: string) => dt.SHARE[dt.dayNumber(iso) - dt.DAILY[0].day].n;
		expect(at('2026-09-30')).toBeCloseTo(0.6641475883529673, 12);
		expect(at('2026-10-01')).toBeCloseTo(0.67192709490998, 12);
		const half = dt.SHARE.find((d) => d.n >= 0.5)!;
		expect(new Date(half.day * 864e5).toISOString().slice(0, 10)).toBe('2026-09-08');
		expect(dt.SHARE.at(-1)!.n).toBe(1);
	});

	it('the ticks do not depend on the width; which widths run labels into each other', () => {
		const overlapping = (view: dt.View, way: dt.Way) =>
			dt.WIDTHS.filter((w) => dt.state(w, view, way, 'count').overlaps > 0);
		const upTo = (max: number) => dt.WIDTHS.filter((w) => w <= max);
		// The season: month-start labels "2026-04" (41.5 pt) run into each other up to 6.4 in.
		expect(overlapping('season', 'default')).toEqual(upTo(6.4));
		expect(overlapping('season', 'rotated')).toEqual(upTo(5.6));
		expect(overlapping('season', 'month')).toEqual(upTo(2.8));
		expect(overlapping('season', 'concise')).toEqual(upTo(2.8));
		// October: "2026-10-01" (57.7 pt) every four days, and 1 November three days after the 29th.
		expect(overlapping('october', 'default')).toEqual(dt.WIDTHS);
		expect(overlapping('october', 'rotated')).toEqual(upTo(8.8));
		expect(overlapping('october', 'month')).toEqual([]);
		expect(overlapping('october', 'concise')).toEqual(upTo(2.8));
		// One week: a label every day.
		expect(overlapping('week', 'default')).toEqual(upTo(7.2));
		expect(overlapping('week', 'rotated')).toEqual(upTo(6));
		expect(overlapping('week', 'month')).toEqual([]);
		expect(overlapping('week', 'concise')).toEqual([]);
		for (const view of dt.VIEWS)
			for (const way of dt.WAYS)
				expect(
					new Set(
						dt.WIDTHS.map((w) =>
							dt
								.state(w, view, way, 'count')
								.xticks.map((t) => t.label)
								.join()
						)
					).size
				).toBe(1);
	});
});

/** What the figure of a state holds, read off matplotlib as JSON (appended to the lesson's own code). */
const DATE_PROBE = String.raw`
import json
fig.draw_without_rendering()
x0, x1 = ax.get_xlim()
y0, y1 = ax.get_ylim()
ticks = list(zip(ax.get_xticks(), ax.get_xticklabels()))
ext = [l.get_window_extent() for t, l in ticks]
print(json.dumps({
    "locator": type(ax.xaxis.get_major_locator()).__name__,
    "formatter": type(ax.xaxis.get_major_formatter()).__name__,
    "yformatter": type(ax.yaxis.get_major_formatter()).__name__,
    "xlim": [float(x0), float(x1)],
    "ylim": [float(y0), float(y1)],
    "xticks": [[float(t), l.get_text()] for t, l in ticks],
    "widths": [round(e.width * 72 / fig.dpi, 1) for e in ext],
    "overlaps": int(sum(ext[i].x1 > ext[i + 1].x0 for i in range(len(ext) - 1))),
    "offset": ax.xaxis.get_offset_text().get_text(),
    "yticks": [[float(t), l.get_text()] for t, l in zip(ax.get_yticks(), ax.get_yticklabels())],
}))
plt.close("all")
`;

const lastLines = (code: string, n: number) => runSnippet(code).trim().split('\n').slice(-n);

describe.skipIf(!hasVenvPython())('matplotlib draws the date axes the lesson draws', () => {
	const xstates = dt.WIDTHS.flatMap((w) =>
		dt.VIEWS.flatMap((view) => dt.WAYS.map((way) => ({ w, view, way, y: 'count' as dt.Y })))
	);
	const ystates = dt.VIEWS.flatMap((view) =>
		dt.YS.map((y) => ({ w: 6.4, view, way: 'default' as dt.Way, y }))
	);
	const states = [...xstates, ...ystates];

	const figs = () => {
		const program = states
			.map(({ w, view, way, y }) => {
				const c = dt.code(w, view, way, y).replace(/\nplt\.show\(\)$/, '');
				return `${c}\n${DATE_PROBE}`;
			})
			.join('\n');
		return runSnippet(program)
			.trim()
			.split('\n')
			.map((l) => JSON.parse(l));
	};

	it('every width, view, way and y: ticks, labels, offset, classes, y labels and overlaps as dates.ts', () => {
		const out = figs();
		expect(out).toHaveLength(states.length);
		out.forEach((f, i) => {
			const { w, view, way, y } = states[i];
			const s = dt.state(w, view, way, y);
			const at = `${w} in, ${view}, ${way}, ${y}`;
			expect(f.locator, at).toBe(dt.CLASSES[way].locator);
			expect(f.formatter, at).toBe(dt.CLASSES[way].formatter);
			expect(f.yformatter, at).toBe(dt.Y_CLASSES[y]);
			expect(f.xlim[0], at).toBeCloseTo(s.xlim[0], 6);
			expect(f.xlim[1], at).toBeCloseTo(s.xlim[1], 6);
			expect(f.ylim[0], at).toBeCloseTo(s.ylim[0], 6);
			expect(f.ylim[1], at).toBeCloseTo(s.ylim[1], 6);
			// get_xticks() holds exactly the ticks in the table: none past the ends of the view.
			expect(f.xticks, at).toEqual(s.xticks.map((t) => [t.at, t.label]));
			f.widths.forEach((width: number, k: number) =>
				expect(Math.abs(width - s.xticks[k].width), `${at} label ${k}`).toBeLessThan(0.3)
			);
			expect(f.overlaps, at).toBe(s.overlaps);
			expect(f.offset, at).toBe(s.offset);
			expect(
				f.yticks
					.filter(([t]: [number]) => t >= s.ylim[0] && t <= s.ylim[1])
					.map(([t, l]: [number, string]) => [Math.round(t * 1e6) / 1e6, l]),
				at
			).toEqual(
				s.yticks.filter((t) => t.shown).map((t) => [Math.round(t.at * 1e6) / 1e6, t.label])
			);
		});
	});

	it('the daily counts are what resample("D").size() gives, 0 on the eight empty days', () => {
		const out = JSON.parse(
			lastLines(
				String.raw`import json
import pandas as pd
captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
daily = captures.set_index("caught_at").resample("D").size()
print(json.dumps([int(v) for v in daily.values]))`,
				1
			)[0]
		);
		expect(dt.DAILY.map((d) => d.n)).toEqual(out);
		expect(out.filter((v: number) => v === 0)).toHaveLength(8);
	});

	it('dates: the defaults are AutoDateLocator and AutoDateFormatter, labels 2026-04 … 2026-11; a tick is a day count', () => {
		expect(lastLines(examples.dates, 7)).toEqual([
			'AutoDateLocator AutoDateFormatter',
			"   ['2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'] ''",
			'MonthLocator DateFormatter',
			"   ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'] ''",
			'AutoDateLocator ConciseDateFormatter',
			"   ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'] '2026'",
			'20544.0 2026-04-01'
		]);
		expect(dt.dayNumber('2026-04-01')).toBe(20544);
	});

	it('share: percent labels from −20% to 120%, flat x labels 41.4 pt wide, turned 36.4 pt', () => {
		expect(lastLines(examples.share, 4)).toEqual([
			"y labels: ['−20%', '0%', '20%', '40%', '60%', '80%', '100%', '120%']",
			"x labels: ['2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11']",
			'flat: 41.4 pt wide',
			'turned: 36.4 pt wide'
		]);
	});

	it('TryThis: set_xlim to 12–19 October: labels of every day, Oct and Oct, 12 … 19 with 2026-Oct', () => {
		const week = examples.dates.replace(
			'fig.draw_without_rendering()',
			'for ax in axs:\n    ax.set_xlim(pd.Timestamp("2026-10-12"), pd.Timestamp("2026-10-19"))\nfig.draw_without_rendering()'
		);
		expect(lastLines(week, 7)).toEqual([
			'AutoDateLocator AutoDateFormatter',
			"   ['2026-10-12', '2026-10-13', '2026-10-14', '2026-10-15', '2026-10-16', '2026-10-17', '2026-10-18', '2026-10-19'] ''",
			'MonthLocator DateFormatter',
			"   ['Oct', 'Oct'] ''",
			'AutoDateLocator ConciseDateFormatter',
			"   ['12', '13', '14', '15', '16', '17', '18', '19'] '2026-Oct'",
			'20738.0 2026-10-12'
		]);
	});

	it('TryThis: MonthLocator(interval=2) with "%d %b" gives 01 Apr, 01 Jun, 01 Aug, 01 Oct', () => {
		const code = examples.dates
			.replace('MonthLocator()', 'MonthLocator(interval=2)')
			.replace('DateFormatter("%b")', 'DateFormatter("%d %b")');
		expect(code).not.toBe(examples.dates);
		expect(lastLines(code, 5)[1]).toBe("   ['01 Apr', '01 Jun', '01 Aug', '01 Oct'] ''");
	});

	it('TryThis: PercentFormatter(xmax=1, decimals=1) writes 20.0%', () => {
		const code = examples.share.replace(
			'PercentFormatter(xmax=1)',
			'PercentFormatter(xmax=1, decimals=1)'
		);
		expect(code).not.toBe(examples.share);
		expect(lastLines(code, 4)[0]).toBe(
			"y labels: ['−20.0%', '0.0%', '20.0%', '40.0%', '60.0%', '80.0%', '100.0%', '120.0%']"
		);
	});

	it('turned labels reach below the figure with the default margins, not with layout="constrained"', () => {
		const probe = (layout: string) =>
			Number(
				lastLines(
					String.raw`import pandas as pd
import matplotlib.pyplot as plt
captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
daily = captures.set_index("caught_at").resample("D").size()
fig, ax = plt.subplots(figsize=(6.4, 3.6)${layout})
ax.plot(daily.index, daily.values)
ax.tick_params(axis="x", rotation=45)
fig.draw_without_rendering()
print(min(l.get_window_extent().y0 for l in ax.get_xticklabels()))`,
					1
				)[0]
			);
		expect(probe('')).toBeLessThan(0);
		expect(probe(', layout="constrained"')).toBeGreaterThanOrEqual(0);
	});

	it('meta.docs covers every call in the date snippets, the lesson code and the TryThis edits', () => {
		const documented = new Set(meta.docs.flatMap(docMembers));
		const all = [
			examples.dates,
			examples.share,
			...dt.VIEWS.flatMap((v) => dt.WAYS.flatMap((w) => dt.YS.map((y) => dt.code(6.4, v, w, y)))),
			'axs[1].xaxis.set_major_locator(mdates.MonthLocator(interval=2))'
		];
		const missing = new Set(all.flatMap(usedMembers).filter((m) => !documented.has(m)));
		expect([...missing]).toEqual([]);
	});
});
