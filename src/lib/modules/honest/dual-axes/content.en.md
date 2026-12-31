<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

A second y axis puts two quantities with different units in one frame: birds on the left, degrees on
the right. It looks economical, and it hands the chart maker a choice the reader can't see. On one axis,
two lines that cross have the same value there. On two axes "the same height" means nothing, because a
count of birds and a temperature have no common height. Where the lines cross, which one runs above
the other, whether they seem to rise together: all of that depends on how the two axes are scaled
against each other, and nothing in the data fixes it.

## Your turn: pick where the lines meet

The chart shows the captures per month on Skerryholm and the mean temperature per month, March to
November. Captures use the left axis and temperature the dashed line on the right. It starts as
matplotlib draws it. Then pick a month: the right axis moves so that the two lines meet there, and the
rings mark every crossing.

<Lesson />

matplotlib fits each axis to its own line, so the right axis runs from 4.8 to 15.8 °C. The lines cross
between April and May, between September and October and between October and November. None of those
crossings means anything. They are where two independent fits happen to put the lines.

Every month can be a meeting point. To meet in May, the right axis runs from 5.3 to 21.8 °C. To meet
in August, from 5.3 to 26.9 °C. Each time the left axis and the data stay as they are. In five of the
nine months (March, April, May, August, September) the axis needed is one a temperature chart could
plausibly have, so nothing on the chart gives the choice away. The other four take an axis to 59, 153
or 162 °C, or down to −71 °C. A careful reader would see the trick there. In the other five there is
nothing to see.

Two panels on one shared x axis fix this. Each line gets its own y axis, labelled, and the lines can't
cross because they don't share a frame. You still read the timing from the shared months: captures
peak in October (1,394), temperature in July (15.3 °C). If the question is whether the catch follows
the temperature, a dual axis can't answer it either way, and a scatter of one against the other is
the chart for it. Over these nine months r = 0.25, so the temperature tells you little about the
catch.

## The library draws it

First the numbers: captures per month
from <DocLink lib="pandas" api="api.typing.DataFrameGroupBy.size" />, joined with the mean temperature
per month (<DocLink lib="pandas" api="DataFrame.join" />), and how closely the two go together
(<DocLink lib="pandas" api="Series.corr" />).

<PythonPanel code={examples.numbers} />

Now the twin axes. <DocLink lib="matplotlib" api="axes.Axes.twinx" /> gives a second Axes that shares
the x axis and draws its y axis on the right. The last block is the trick from the lesson. It reads
how high captures sit in their axis in the month `meet` (`p`, 0 at the bottom, 1 at the top), then
sets the right axis with <DocLink lib="matplotlib" api="axes.Axes.set_ylim" /> so that the
temperature sits at the same height, choosing the narrowest axis that still shows the whole line.

<PythonPanel code={examples.twin} />

`twinx` gives the new Axes its own colour cycle, so its first line is blue (`C0`) like the left one.
That is why both `plot` calls name their colour, and why each y label repeats it. Colour alone can't
tell the reader which line belongs to which axis, so the temperature line is also dashed and its
points are squares.

Here is the honest chart in four libraries: two panels with one x axis and a y axis each. matplotlib
makes them with `plt.subplots(2, 1, sharex=True)`. The other three facet a long table (one row per
month and quantity, from <DocLink lib="pandas" api="DataFrame.melt" />) by `variable` and unlink the y
axes. In seaborn that is `facet_kws={"sharey": False}` in <DocLink lib="seaborn" api="relplot" />, in
plotly `fig.update_yaxes(matches=None)` (<DocLink lib="plotly" api="graph_objects.Figure#update_yaxes" />)
and in Altair `resolve_scale(y="independent")`
(<DocLink lib="altair" guide="scale_resolve" />). Without it, both panels share one y axis made for the
captures, and temperature lies flat along its bottom.

<LibraryPanels code={examples.libraries} />

<TryThis>

- In the lesson, click through the months and watch the right axis. Five of them need an axis no
  reader would question. Which four give the trick away?
- In the twin-axes panel, set `meet = "Oct"`. The right axis now runs from −71.3 to 15.3 °C. Then try
  `"Aug"`: 5.3 to 26.9 °C, an axis nobody would question.
- In the same panel, remove `, color="C1"` from `right.plot(...)`. Both lines are blue now: `twinx`
  starts its own colour cycle.
- In the plotly panel, delete `fig.update_yaxes(matches=None)`. Both panels share one y axis again, and
  the temperature line lies flat at the bottom.

</TryThis>

**Takeaway:** on twin axes the place where two lines cross is a choice of scale, not a fact about the
data, and most choices look plausible. Put each quantity in its own panel on a shared x axis. When the
question is whether one follows the other, plot one against the other.
