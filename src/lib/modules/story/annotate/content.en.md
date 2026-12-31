<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

A title says what the chart shows. An annotation says it at the place where it shows: a few words next to the
point, line or period they are about. Your reader no longer has to find the spot, estimate its value from
the axis, or wonder whether it matters.

Three kinds cover most charts:

- a **note** at one point, with an arrow if the text can't sit right next to it;
- a **reference line**, a value to compare with: a median, a target, last year;
- a **span**, a shaded period or range.

An annotation can also bring in what the chart doesn't hold: the weather on the day, a change of method,
a closed net. That is context. It is not proof, and the words should say so.

## Your turn: three annotations

The chart shows all 4,499 captures of 2026 per day, from 15 March to 15 November. One day stands out. Add
the annotations one by one and read what each one adds. For the note, try both versions of its text.

<Lesson />

The line alone shows a spike in October. With the note, your reader knows it is 14 October with 286 birds.
The context version also says what came before: two days of east wind. The reference line answers "is that
a lot?": the median day caught 14 birds, so the fall caught about 20 times as many. The span frames a period
rather than a point: October held 31 % of the year's captures. Kept light and behind the line, it frames the
data without covering it.

## The library draws it

First the numbers behind the notes. The context comes from the weather table, not from the captures:

<PythonPanel code={examples.numbers} />

Here is the chart with its three annotations in all four libraries. The note texts are computed from the
data (`daily[fall]`, `daily.median()`, October's share), so they can't drift from the line they describe.

- **matplotlib**: <DocLink lib="matplotlib" api="axes.Axes.annotate" /> takes the text, the point `xy` and
  the place for the text `xytext`, both in data coordinates unless you say otherwise. `arrowprops` draws the
  arrow from the text to the point. With <DocLink lib="matplotlib" api="axes.Axes.text" /> a text sits at one
  place without an arrow. The method <DocLink lib="matplotlib" api="axes.Axes.axhline" /> draws a line across
  the whole width, and <DocLink lib="matplotlib" api="axes.Axes.axvspan" /> a span over the whole height,
  whatever the axis limits.
- **seaborn** has no annotations of its own: the same matplotlib calls on the Axes, here created first with
  the size the dates need.
- **plotly**: <DocLink lib="plotly" api="graph_objects.Figure#add_annotation" /> places a text at a point.
  `ax` and `ay` move the text away from it, in pixels, and `showarrow` draws the arrow back.
  The methods <DocLink lib="plotly" api="graph_objects.Figure#add_hline" /> and <DocLink lib="plotly" api="graph_objects.Figure#add_vrect" /> draw shapes that span the whole plot
  area across, like `axhline` and `axvspan`. plotly.js breaks lines at `<br>`, so the code joins the lines with it.
- **Altair** has no annotation call and no arrow mark. Each annotation is a layer with its own small
  DataFrame: a `mark_rect` with `x` and `x2` for the span, a `mark_rule` for the median, a point and a
  `mark_text` beside it for the note, all combined
  with <DocLink lib="altair" api="api/layer" />. `lineBreak="\n"` tells Vega-Lite where to break the lines.

<LibraryPanels code={examples.libraries} />

<TryThis>

- In the matplotlib code, move the note onto the data: `xytext=(pd.Timestamp("2026-09-20"), 60)`. The text
  now covers the September line it sits on. Put notes where there is empty space, and let the arrow do the
  pointing.
- Swap the median for the mean: `median = daily.mean()`. The line rises to 18 birds (4,499 / 246 = 18.3),
  because the fall itself pulls the mean up. A reference meant for "an ordinary day" should be the median.
- In the Altair code, drop `dot` from `alt.layer(...)`. The note now floats beside the peak with nothing
  marking the day it is about.

</TryThis>

**Takeaway:** put the words where the data is. A note names a point, a reference line gives a value to
compare with, a span marks a period. Compute the numbers in the notes from the data, keep notes off the
marks, and present context as context.
