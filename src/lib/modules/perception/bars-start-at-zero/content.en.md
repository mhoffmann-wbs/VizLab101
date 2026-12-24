<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

A bar shows its value twice: where its top sits on the axis, and how long it is. Your eye reads the length.
A bar twice as long looks like twice the value. That only holds if every bar starts at zero. Cut the axis
at some higher value, and the lengths are no longer proportional to the values: a small difference turns
into a large one.

A dot has no length. It shows its value only by its position on the axis, so its axis does not have to
include zero, and often it shouldn't. A zero far below the data squeezes the dots together and hides the
differences you want to show. The rule is about the mark, not the axis: **bars start at zero, dots and
lines go where the data is.**

## Your turn: how much heavier are fat robins?

Ringers score the fat a bird carries under its skin from 0 (none) to 8. A robin with more fat weighs
more. The chart shows the mean mass of Skerryholm's robins for each fat score from 0 to 4 (537 birds; the
7 robins with a score of 5 or 6 are left out, and so is the 192 g decimal slip). The y axis starts at
16.5 g. Guess first, then check. After that, move the start of the axis and switch between bars and
dots.

<Lesson />

The robins with fat score 4 weigh 20.2 g on average and the lean ones 17.1 g: 1.18 times as much, 18 %
more. With the axis at 16.5 g the fat-4 bar is 6.4 times as long as the fat-0 bar. Your eye can't help
reading that length, so a guess well above 1.18 is no surprise. Push the start to 17 g and the bar is 43 times as long. At 0 the lengths are right again:
1.18 times.

With dots nothing like that happens. Moving the start shifts all five dots together and stretches or
squeezes the gaps between them, but there is no length that claims "six times". You read the positions
off the axis: 17.1, 17.7, 18.8, 19.5, 20.2 g. That is why a dot plot is the better choice when the
differences are small compared with the values and you want them visible: it can use an axis from 17 to
20.5 g honestly, and a bar chart can't.

## The library draws it

matplotlib knows the rule. Here are the five means three times: bars
from <DocLink lib="matplotlib" api="axes.Axes.bar" />, the same bars with the axis cut
by <DocLink lib="matplotlib" api="axes.Axes.set_ylim" />, and dots
from <DocLink lib="matplotlib" api="axes.Axes.plot" /> with the format `"o"` (markers, no line). The
means come from a pandas `groupby` (<DocLink lib="pandas" api="DataFrame.groupby" />).

<PythonPanel code={examples.axes} />

Without being asked, matplotlib starts the bars' axis at 0 and leaves its usual 5 % margin only at the
top (0 to 21.17 g): bars "stick" to zero. The dots get the margin at both ends, from 16.92 to 20.31 g,
because no zero is needed for them. To cut the bars you have to write `set_ylim` yourself, as in the
middle panel.

Here are the bars in all four libraries. All four start them at zero by themselves: matplotlib and
seaborn's <DocLink lib="seaborn" api="barplot" /> as you just saw,
plotly's <DocLink lib="plotly" api="express.bar" /> because plotly.js always includes 0 in the range of
a bar axis, and Altair's <DocLink lib="altair" guide="marks/bar" label="mark_bar" /> from
0 to 22 g, because Vega-Lite includes zero in every quantitative x or y scale unless you say otherwise.

<LibraryPanels code={examples.libraries} />

<TryThis>

- In the lesson, set the axis start to 0, then to 17 g. The fat-4 bar goes from 1.18 to 43 times the
  length of the fat-0 bar. The robins haven't changed.
- In the first Python panel, add `right.set_ylim(bottom=0)` before `right.set_title(...)`. The dots'
  axis now runs from 0 to 20.31 g, and the five dots sit close together near the top: a zero does a dot
  plot no favours.
- In the seaborn panel, replace `sns.barplot` with `sns.pointplot` (<DocLink lib="seaborn" api="pointplot" />). The axis now starts at 16.92 g, as
  matplotlib's dots did, and seaborn joins the dots with a line.
- In the Altair panel, replace `mark_bar` with `mark_point`. The axis still starts at 0: Vega-Lite keeps
  the zero for points too. Add `scale=alt.Scale(zero=False)` to `alt.Y(...)` and it runs from 17 to
  20.5 g.

</TryThis>

**Takeaway:** a bar's length is its value, so its axis must start at zero. When the differences are
small compared with the values, don't cut the bars: use dots (or a line) on an axis that fits the data,
or show the differences themselves.
