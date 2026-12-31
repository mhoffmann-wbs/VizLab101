// Pins what the lesson draws and content.{en,de}.md states: the counts and shares per month and age
// against pandas, the default chart pandas draws (bars, colours, labels on their side, axis and legend
// titles, the y axis) and the axes `share.plot()` gets, the notes computed in Python, and the
// made-over chart in all four libraries (months in order, 0–100 %, notes, title and subtitle), with the
// TryThis claims.
import * as vega from 'vega';
import { compile, type TopLevelSpec } from 'vega-lite';
import { describe, expect, it } from 'vitest';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import {
	AGE_COLOR,
	AUTUMN_RANGE,
	COUNT_Y,
	JULY,
	MONTHS,
	SHARE_X,
	SHARE_Y,
	SPRING_RANGE,
	STEPS,
	SUBTITLE,
	TITLE,
	reached
} from './makeover.ts';

const NAMES = ['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
const NOTES = ['half', 'Mar–Jun: 43%–45%', 'Aug–Nov: 78%–80%'];

describe('the numbers', () => {
	it('9 months, 4,499 captures; first-years 43–45 % from March to June, 66 % in July, 78–80 % from August', () => {
		expect(MONTHS.map((m) => m.month)).toEqual([3, 4, 5, 6, 7, 8, 9, 10, 11]);
		expect(MONTHS.reduce((a, m) => a + m.total, 0)).toBe(4499);
		expect(SPRING_RANGE).toEqual([43, 45]);
		expect(JULY).toBe(66);
		expect(AUTUMN_RANGE).toEqual([78, 80]);
		// "fewer than half in spring, more than half from July, about four in five from August"
		expect(MONTHS.filter((m) => m.share < 0.5).map((m) => m.month)).toEqual([3, 4, 5, 6]);
	});

	it('October has the tallest bar: 1,097 first-years against 297 adults', () => {
		const oct = MONTHS.find((m) => m.month === 10)!;
		expect(oct.n).toEqual({ adult: 297, 'first-year': 1097 });
	});

	it('pandas’ colours for the two columns are C0 and C1', () => {
		expect(AGE_COLOR).toEqual({ adult: '#1f77b4', 'first-year': '#ff7f0e' });
	});

	it('steps build on each other', () => {
		expect(STEPS).toHaveLength(7);
		expect(reached('title', 'share')).toBe(true);
		expect(reached('share', 'scale')).toBe(false);
	});

	it('the title is the finding, the subtitle the label, in both languages', () => {
		expect(TITLE.en).toMatch(/four in five/);
		expect(SUBTITLE.en).toMatch(/Skerryholm 2026/);
		expect(SUBTITLE.de).toMatch(/Skerryholm 2026/);
	});
});

describe.skipIf(!hasVenvPython())('the Python', () => {
	it('crosstab counts and shares match the lesson', () => {
		const out = runSnippet(String.raw`import json
import pandas as pd
captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
counts = pd.crosstab(captures["caught_at"].dt.month, captures["age"])
print(json.dumps({int(m): [int(r["adult"]), int(r["first-year"])] for m, r in counts.iterrows()}))`);
		expect(JSON.parse(out)).toEqual(
			Object.fromEntries(MONTHS.map((m) => [m.month, [m.n.adult, m.n['first-year']]]))
		);
	});

	it('the default: 18 bars in C0/C1, months 3–11 on their side, caught_at and age as titles, y 0–1151.85', () => {
		const { figures } = runFigures(examples.before);
		expect(figures).toHaveLength(1);
		const fs = figures[0].figspec!;
		const bars = fs.panels[0].marks.find((m) => m.kind === 'bar')!;
		expect(bars.n).toBe(18);
		expect(new Set(bars.colors)).toEqual(new Set(['#1f77b4', '#ff7f0e']));
		expect(fs.x.label).toBe('caught_at');
		expect(fs.x.categories).toEqual(MONTHS.map((m) => String(m.month)));
		expect(fs.legend).toEqual({
			title: 'age',
			entries: ['adult', 'first-year'],
			colors: ['#1f77b4', '#ff7f0e']
		});
		expect(fs.y.domain![1]).toBeCloseTo(COUNT_Y.domain[1], 6);
		expect(COUNT_Y.domain[1]).toBeCloseTo(1151.85, 6);
		expect(fs.y.ticks).toEqual(COUNT_Y.ticks);
	});

	it('pandas turns bar labels on their side (rot=90); rot=0 stands them up', () => {
		const rotation = (code: string) =>
			runSnippet(
				code +
					String.raw`
import matplotlib.pyplot as plt
print(plt.gca().get_xticklabels()[0].get_rotation())`
			).trim();
		expect(rotation(examples.before)).toBe('90.0');
		expect(rotation(examples.before.replace('.plot.bar()', '.plot.bar(rot=0)'))).toBe('0.0');
	});

	it('TryThis: stacked=True draws one bar per month (two segments each)', () => {
		const { figures } = runFigures(
			examples.before.replace('.plot.bar()', '.plot.bar(stacked=True)')
		);
		const bars = figures[0].figspec!.panels[0].marks.find((m) => m.kind === 'bar')!;
		expect(bars.n).toBe(18);
		expect(new Set(bars.bars!.map((b) => b[0])).size).toBe(9);
		expect(bars.bars!.some((b) => b[1] > 0)).toBe(true);
	});

	it('share.plot(): months as numbers 2.6–11.4, y just above 0.40 to 0.82, caught_at as x title', () => {
		const out = runSnippet(String.raw`import pandas as pd
captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
share = pd.crosstab(captures["caught_at"].dt.month, captures["age"], normalize="index")["first-year"]
ax = share.plot(marker="o")
ax.figure.canvas.draw()
lo, hi = ax.get_ylim()
print(*ax.get_xlim(), lo, hi)
print([t for t in ax.get_yticks() if lo <= t <= hi])
print(ax.get_xlabel(), repr(ax.get_ylabel()), ax.get_legend())`);
		const [lims, ticks, labels] = out.trim().split('\n');
		const [x0, x1, y0, y1] = lims.split(' ').map(Number);
		expect([x0, x1]).toEqual(SHARE_X.domain);
		expect(y0).toBeCloseTo(SHARE_Y.domain[0], 9);
		expect(y1).toBeCloseTo(SHARE_Y.domain[1], 9);
		expect(SHARE_Y.domain[0]).toBeGreaterThan(0.4);
		expect(SHARE_Y.domain[0]).toBeLessThan(0.41);
		expect(SHARE_X.ticks).toEqual([3, 4, 5, 6, 7, 8, 9, 10, 11]);
		const r2 = (t: number) => Math.round(t * 100) / 100;
		expect(JSON.parse(ticks.replace(/np\.float64\(([^)]+)\)/g, '$1')).map(r2)).toEqual(
			SHARE_Y.ticks.map(r2)
		);
		expect(labels).toBe("caught_at '' None");
	});

	it('the numbers: shares per month by name, the notes computed', () => {
		const out = runSnippet(examples.numbers).trim().split('\n');
		expect(out[0]).toBe('month');
		expect(out.slice(1, 10).map((l) => l.split(/\s+/)[0])).toEqual(NAMES);
		expect(out.slice(1, 10).map((l) => Number(l.split(/\s+/)[1]))).toEqual(
			MONTHS.map((m) => Math.round(m.share * 1000) / 1000)
		);
		expect(out.slice(-2)).toEqual(NOTES.slice(1));
	});

	it('every library: the finding as title, the label as subtitle, the three notes', () => {
		for (const [lib, code] of Object.entries(examples.libraries)) {
			const { figures } = runFigures(code);
			expect(figures, lib).toHaveLength(1);
			const fs = figures[0].figspec!;
			expect(fs.title, lib).toBe(TITLE.en);
			expect(fs.subtitle, lib).toBe(SUBTITLE.en);
			expect([...fs.notes!].sort(), lib).toEqual([...NOTES].sort());
		}
	});

	it('matplotlib, seaborn and plotly: months Mar–Nov in order, y 0–1, a grey line and the autumn in blue', () => {
		for (const lib of ['matplotlib', 'seaborn', 'plotly'] as const) {
			const fs = runFigures(examples.libraries[lib]).figures[0].figspec!;
			expect(fs.x.categories, lib).toEqual(NAMES);
			expect(fs.x.label || '', lib).toBe('');
			expect(fs.y.label || '', lib).toBe('');
			const lines = fs.panels[0].marks.find((m) => m.kind === 'line')!;
			expect(lines.lengths!.slice(0, 2), lib).toEqual([9, 4]);
			expect(lines.colors!.slice(0, 2), lib).toEqual(['#bbbbbb', '#1f77b4']);
			if (lib !== 'plotly') {
				expect(fs.y.domain, lib).toEqual([0, 1]);
				expect(
					fs.y.ticks!.map((t) => Math.round(t * 10) / 10),
					lib
				).toEqual([0, 0.2, 0.4, 0.6, 0.8, 1]);
			}
		}
	});

	it('matplotlib: top and right spines gone; PercentFormatter writes 0% … 100%', () => {
		const out = runSnippet(
			examples.libraries.matplotlib.replace('plt.show()', '') +
				String.raw`
fig.canvas.draw()
print([k for k, s in ax.spines.items() if s.get_visible()])
print([t.get_text() for t in ax.get_yticklabels()])`
		);
		expect(out.trim().split('\n')).toEqual([
			"['left', 'bottom']",
			"['0%', '20%', '40%', '60%', '80%', '100%']"
		]);
	});

	it('plotly: y range 0–1 as percent, no axis titles, simple_white', () => {
		const { figures } = runFigures(examples.libraries.plotly);
		type Axis = { range?: number[]; tickformat?: string; title?: { text?: string } };
		const layout = (
			figures[0] as unknown as {
				parsed: { layout: { yaxis: Axis; template: { layout: { plot_bgcolor: string } } } };
			}
		).parsed.layout;
		expect(layout.yaxis.range).toEqual([0, 1]);
		expect(layout.yaxis.tickformat).toBe('.0%');
		expect(layout.yaxis.title?.text).toBeUndefined();
		expect(layout.template.layout.plot_bgcolor).toBe('white');
	});

	it('TryThis: without ax.set(xlabel=None, ylabel=None), seaborn names the axes month and share', () => {
		const { figures } = runFigures(
			examples.libraries.seaborn.replace('ax.set(xlabel=None, ylabel=None)\n', '')
		);
		const fs = figures[0].figspec!;
		expect([fs.x.label, fs.y.label]).toEqual(['month', 'share']);
	});

	it('Altair: points in their line’s colour, no grid, no frame', () => {
		const { figures } = runFigures(examples.libraries.altair);
		const spec = (
			figures[0] as unknown as {
				parsed: {
					layer: { mark: { point?: { color: string } } }[];
					config?: { view?: { stroke: null } };
				};
			}
		).parsed;
		expect(spec.layer.slice(0, 2).map((l) => l.mark.point!.color)).toEqual(['#bbbbbb', '#1f77b4']);
		expect(spec.config!.view!.stroke).toBeNull();
	});

	it('Altair: sort=None keeps the months in order; without it they come A–Z', async () => {
		const xDomain = async (code: string) => {
			const { figures } = runFigures(code);
			const spec = (figures[0] as unknown as { parsed: TopLevelSpec }).parsed;
			const view = new vega.View(vega.parse(compile(spec).spec), { renderer: 'none' });
			await view.runAsync();
			return view.scale('x').domain() as string[];
		};
		expect(await xDomain(examples.libraries.altair)).toEqual(NAMES);
		expect(await xDomain(examples.libraries.altair.replaceAll('sort=None, ', ''))).toEqual(
			[...NAMES].sort()
		);
	});
});
