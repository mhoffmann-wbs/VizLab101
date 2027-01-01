<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

"Up 60-fold", "down 96 %": a percent change compares two moments, and somebody picked them. Pick the
first from a trough and the last from a peak and anything grows. Swap them and it collapses. The chart
that goes with the headline usually shows only the window in between, with its axes fitted to it, so
the reader can't see what came before or after. Every number in such a headline can be correct. The
lie is in the choice of the window.

## Your turn: five headlines, one season

The chart counts the captures per week: 7 days at a time from 15 March, as pandas'
`resample("7D")` cuts them. Each headline compares its last week with its first. Start with
"Collapse", then switch the chart to the whole season. Try the other headlines, or drag the two
sliders to make your own.

<Lesson />

The same 36 weeks give five headlines. From the week of 5 July (11 birds) to the week of 11 October
(655), captures rose 5,855 %. From 11 October to the week of 8 November (25) they fell 96 %. From
17 May (125) to 25 October (124) nothing changed, although the summer lull of 9 birds a week and the
October peak both lie in between. First week against last week says +32 %. And the last week of all
fell 92 %, from 25 birds to 2, because it is only one day long. The season runs to 15 November, so
the last block of 7 days holds a single day. A period that isn't over yet, or that is cut short by
the calendar, always looks like a drop.

None of the five says what the season did. Bird migration comes and goes every spring and autumn, so
any two weeks differ, and the headline only tells you which two weeks somebody picked. Whether
Skerryholm caught more birds than usual would need the same weeks from another year, and the
observatory's table holds one year. A two-week comparison can't answer that question.

Look at "only the window" once more. The axis of "Collapse" runs from below zero to 687, as
matplotlib fits any line, with 5 % to spare on each side. The fall then fills the whole frame. It is
the same move as a truncated axis (`honest/truncated-axes`), this time on the x axis: what's cut off
is time, not the zero.

So the honest way to show a change is to draw the whole series you have, shade the window you talk
about, and say in the title which weeks you compared and why the change happens. A reader can check
it then: the fall after the peak is the end of the autumn migration, not a collapse of the bird
population. Leave an unfinished period out, or mark it.

## The library draws it

First the numbers. `captures.resample("7D", on="caught_at").size()` counts the captures in blocks of
7 days from the first day
(see <DocLink lib="pandas" api="DataFrame.resample" />). That gives 36 blocks, and the last holds 2 birds
from one day. Each headline is `weekly[last] / weekly[first] - 1`:

<PythonPanel code={examples.numbers} />

The headline's chart: only the window, `weekly.loc["2026-10-11":"2026-11-08"]`, five weeks with the
axes fitted. The title gives the number and nothing else.

<PythonPanel code={examples.window} />

The honest chart in four libraries: every full week, the window shaded, the finding and its reason in
the title. The last one-day block is dropped with `weekly.iloc[:-1]`, and the axis label says how the
weeks are cut. matplotlib and seaborn shade with <DocLink lib="matplotlib" api="axes.Axes.axvspan" />,
plotly with <DocLink lib="plotly" api="graph_objects.Figure#add_vrect" />, and Altair with a
`mark_rect` layer that brings its own one-row table (<DocLink lib="altair" guide="marks/rect" />).
All four draw the same 35 weeks.

<LibraryPanels code={examples.libraries} />

<TryThis>

- In the lesson, pick "Whole season" and switch between the two charts. +32 % from March to November
  is true, and it hides both migrations.
- In the first panel, add `print(change("2026-05-10", "2026-06-28"))`: spring "collapses" by 94 %,
  from 163 birds to 9. It is the same pattern as in autumn: the migrants have passed.
- In the second panel, change the window to `"2026-05-17":"2026-10-25"`. The title says "Captures
  down 1 %", and the chart shows the summer lull and the October peak.
- In the matplotlib panel of the four, delete the line `weekly = weekly.iloc[:-1]`. The last point
  falls to 2 birds: a one-day week.

</TryThis>

**Takeaway:** a percent change is a choice of two moments. Show the whole series, shade the window
you compare and name it, and say why the numbers change. Leave out a period that isn't complete, or
mark it.
