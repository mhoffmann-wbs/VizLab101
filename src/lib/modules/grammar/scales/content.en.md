<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

An encoding says which column goes on which channel. It doesn't yet say _where_ a value lands. That
is the job of the **scale**: a function from the column's values (its **domain**, here 0 to 5,750 km)
to the channel's values (its **range**: pixels from the left edge of the axis to the right, or a
colour ramp, or a set of shapes). Every channel has one, even when you never write it down.

Altair picks the scale from the field's type. A quantitative field gets a linear scale that includes
0 and ends on round numbers; a nominal one gets one band per category on an axis and a palette of
different hues for colour. You change it with `alt.Scale(...)`: its `type`, its `domain`, whether it
includes `zero`. The colour chapter changed the range of colour scales; here it is the type of a
position scale.

## Your turn: 60 rings from far away

Some of the birds ringed on Skerryholm were found again somewhere else: 60 recoveries, each with its
distance from the station and the days since ringing. Ten were found on the island itself (0–2 km;
one exactly at the station, 0 km), 31 a few hundred km away around the North Sea (223–842 km), and 19
a thousand km or more away, from Finland to the Gulf of Guinea (1,260–5,750 km).

The top line in the lesson is the data: every km the same width. The bottom line is the chart's x
axis, and each line between them is one bird, taken by the scale from its distance to its position.

<Lesson />

- **Linear** keeps the top line as it is: equal km, equal width. That is fair to the distances,
  but 41 of the 60 birds share the left 14 % of the axis, and the ten found on the island land on
  one spot.
- **Log** gives every tenfold step the same width: 1 to 10 km takes as much room as 1,000 to
  10,000 km, a quarter of the axis each. The three groups come apart, and the island birds get
  room of their own. Read it in ratios now: one step right is ten times as far.
- **Log with the 0 km bird kept** breaks the Altair chart. log 0 is −∞, so no position can hold
  it, and Vega-Lite keeps the 0 in the scale's domain, which leaves every bird without a position:
  the x axis has no ticks, and the browser stacks all 60 points on its left edge. matplotlib and
  plotly leave out that one bird without a word. **Drop** it, and say so in the caption.

A log scale suits values that span several powers of ten, and questions about ratios ("twice as
far"). It hides the size of differences: the 4,490 km between Finland and the Gulf of Guinea look
like a short step. And it has no place for 0 or negative values.

## The library draws it

matplotlib keeps the scale as an object you can ask. <DocLink lib="matplotlib" api="axes.Axes.set_xscale" />
switches it to log, <DocLink lib="matplotlib" api="axes.Axes.get_xlim" /> gives the domain the axis
shows, and `ax.transData` is the whole function from data to pixels, scale and all. See the
guides <DocLink lib="matplotlib" guide="users/explain/artists/transforms_tutorial" /> and the
page <DocLink lib="matplotlib" guide="users/explain/axes/axes_scales" />.

<PythonPanel code={examples.transform} />

1, 10, 100 and 1,000 km land about 120 px apart: one decade, one step. The axis runs from 0.65 to
8,864 km, because matplotlib adds its 5 % margin on the log scale. And 0 km lands about 120,000 px
left of the figure: matplotlib's log replaces log 0 by −1000, a decade step a thousand times over.
The scatter leaves that point out.

The other libraries take the scale as an argument. In Altair it belongs to the encoding,
`alt.X("distance_km:Q", scale=alt.Scale(type="log"))` (<DocLink lib="altair" api="core/Scale" />).
seaborn draws on a matplotlib axis, so `ax.set(xscale="log")` does it there. plotly express has
`log_x=True` (see <DocLink lib="plotly" guide="log-plot" />). In each the scale is one line, and the
rest of the chart stays.

<LibraryPanels code={examples.libraries} start="altair" />

<TryThis>

- In the lesson, pick log and keep the bird at 0 km. Run the Altair code below the lesson: an x axis
  without ticks, and all 60 points in one column at its left edge. Drop the bird: 59 points over
  four decades.
- In the matplotlib panel above, change `"log"` to `"linear"`. Now 0, 1 and 10 km all land on the
  same pixel (103 px), 1,000 km only 78 px to the right of them, and 5,750 km at 553 px.
- Change it to `"symlog"`: linear near 0 and logarithmic further out. The 0 km bird gets a place
  (103 px, the left end of the data), and the ticks read 0, 1, 10, 100 and 1,000.
- In the lesson's Altair code (log, bird kept), change `type="log"` to `type="symlog"`. All 60
  points come back, but Vega puts the ticks of a linear axis on it (0, 1,000 … 6,000), and all
  but the 0 crowd into the right quarter of the axis.
- In the plotly panel, delete the line with `> 0`. plotly draws 59 points and no warning: the
  bird at 0 km is gone without a trace.

</TryThis>

**Takeaway:** a scale turns a column's values into positions (or colours). Linear keeps differences
honest, log keeps ratios honest and spreads values over many powers of ten. Neither shows 0 on a
log axis: decide what happens to it yourself, and say so.
