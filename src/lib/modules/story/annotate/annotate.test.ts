// Pins every number the lesson and content.{en,de}.md state (the fall, the median day, October's
// share, the weather before the fall) against the engine's counts and against pandas in .venv; the
// notes every library's figure carries (figspec `notes`, computed from the data in the snippets); and
// what figspec counts as a note.
import { describe, expect, it } from 'vitest';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import {
	CONTEXT,
	DAYS,
	FALL,
	FALL_TIMES_MEDIAN,
	MEDIAN,
	OCTOBER_SHARE,
	OCTOBER_SPAN,
	OCTOBER_TOTAL,
	TOTAL
} from './notes.ts';

describe('the numbers', () => {
	it('246 days, 4,499 captures; 14 October 286, about 20 times the median day of 14', () => {
		expect([DAYS.length, TOTAL]).toEqual([246, 4499]);
		expect([FALL.date, FALL.total, MEDIAN, FALL_TIMES_MEDIAN]).toEqual(['2026-10-14', 286, 14, 20]);
		const ranked = [...DAYS].sort((a, b) => b.total - a.total);
		expect(ranked.slice(0, 3).map((d) => [d.date, d.total])).toEqual([
			['2026-10-14', 286],
			['2026-10-15', 157],
			['2026-09-30', 68]
		]);
	});

	it('October: 1,394 of 4,499 captures, 31 %; the span runs from day 200 to day 230', () => {
		expect([OCTOBER_TOTAL, OCTOBER_SHARE]).toEqual([1394, 31]);
		expect(OCTOBER_SPAN.map((i) => DAYS[i].date)).toEqual(['2026-10-01', '2026-10-31']);
	});

	it('east wind on 12 and 13 October (18 and 16 kn); on the 14th 6 kn and 3 km visibility', () => {
		expect(CONTEXT).toEqual([
			{ date: '2026-10-12', windDir: 'E', windKn: 18, visibilityKm: 20 },
			{ date: '2026-10-13', windDir: 'E', windKn: 16, visibilityKm: 9 },
			{ date: '2026-10-14', windDir: 'E', windKn: 6, visibilityKm: 3 }
		]);
	});
});

const NOTES = [
	'14 October: 286 birds,\nafter two days of east wind',
	'median day: 14 birds',
	"October:\n31 % of\nthe year's birds"
];

describe.skipIf(!hasVenvPython())('the Python', () => {
	it('pandas: the same top days, median 14, October 1394 of 4499, the same weather', () => {
		const out = runSnippet(examples.numbers);
		expect(out).toMatch(/2026-10-14\s+286\n2026-10-15\s+157\n2026-09-30\s+68/);
		expect(out).toContain('median day: 14.0');
		expect(out).toContain('October: 1394 of 4499');
		expect(out).toMatch(
			/2026-10-12\s+E\s+18\s+20\n2026-10-13\s+E\s+16\s+9\n2026-10-14\s+E\s+6\s+3/
		);
	});

	it('every library carries the three notes, computed from the data', () => {
		for (const [lib, code] of Object.entries(examples.libraries)) {
			const { figures } = runFigures(code);
			expect(figures, lib).toHaveLength(1);
			const fs = figures[0].figspec!;
			expect([...(fs.notes ?? [])].sort(), lib).toEqual([...NOTES].sort());
			expect(fs.title, lib).toBe('Captures per day, Skerryholm 2026');
		}
	});

	it('figspec: bar_label values and facet titles are no notes; ax.text and an arrowed annotate are', () => {
		const mpl = runFigures(String.raw`import matplotlib.pyplot as plt
fig, ax = plt.subplots()
bars = ax.bar(["a", "b"], [3, 5])
ax.bar_label(bars)
ax.annotate("no arrow", xy=(0, 3))
ax.annotate("arrow", xy=(1, 5), xytext=(0, 4.5), arrowprops=dict(arrowstyle="->"))
ax.text(0, 1, "text")`).figures[0].figspec!;
		expect(mpl.notes).toEqual(['arrow', 'text']);
		const px = runFigures(String.raw`import pandas as pd, plotly.express as px
df = pd.DataFrame({"x": [1, 2, 1, 2], "y": [1, 2, 3, 4], "g": ["a", "a", "b", "b"]})
fig = px.line(df, x="x", y="y", facet_col="g")
fig.add_hline(y=2, annotation_text="two")
fig.show()`).figures[0].figspec!;
		// add_hline draws its line and label in every facet panel: one note per panel, as drawn
		expect(px.notes).toEqual(['two', 'two']);
		const alt = runFigures(String.raw`import pandas as pd, altair as alt
df = pd.DataFrame({"x": ["a", "b"], "y": [3, 5]})
base = alt.Chart(df).encode(x="x:N", y="y:Q")
lit = alt.Chart(pd.DataFrame({"x": ["a"], "y": [4]})).mark_text(text="literal").encode(x="x:N", y="y:Q")
base.mark_bar() + base.mark_text(dy=-6).encode(text="y:Q") + lit`).figures[0].figspec!;
		expect(alt.notes).toEqual(['literal']);
	});

	it('matplotlib: xy and xytext in data coordinates; axhline and axvspan span the axes whatever the limits', () => {
		const out = runSnippet(
			examples.libraries.matplotlib.replace('plt.show()', '') +
				String.raw`
a = next(t for t in ax.texts if t.arrow_patch is not None)
print(a.xycoords, a.anncoords)
hline = ax.get_lines()[-1]
# x in axes fractions (0 to 1, the whole width), y in data: the y axis' transform, and the x axis' for the span
print(list(hline.get_xdata()), hline.get_transform() == ax.get_yaxis_transform(which="grid"))
ax.set_ylim(-100, 1000)  # other limits: the span still covers the whole height
fig.canvas.draw()
print(round(ax.patches[0].get_window_extent().height, 6) == round(ax.get_window_extent().height, 6))`
		);
		expect(out.trim().split('\n')).toEqual(['data data', '[0, 1] True', 'True']);
	});

	it('plotly: add_hline spans the x domain, add_vrect the y domain', () => {
		const { figures } = runFigures(examples.libraries.plotly);
		const shapes = (
			figures[0] as unknown as { parsed: { layout: { shapes: Record<string, unknown>[] } } }
		).parsed.layout.shapes;
		expect(shapes.map((sh) => [sh.type, sh.xref, sh.yref])).toEqual([
			['rect', 'x', 'y domain'],
			['line', 'x domain', 'y']
		]);
	});

	it('TryThis: the mean day is 18.3 birds (4,499 / 246), pulled up by the fall', () => {
		expect(Math.round((TOTAL / DAYS.length) * 10) / 10).toBe(18.3);
		const out = runSnippet(examples.numbers + '\nprint(round(daily.mean(), 1))');
		expect(out.trim().split('\n').at(-1)).toBe('18.3');
	});

	it('Altair has no arrow mark; matplotlib and plotly draw one', () => {
		expect(runSnippet('import altair as alt\nprint(hasattr(alt.Chart, "mark_arrow"))').trim()).toBe(
			'False'
		);
	});
});
