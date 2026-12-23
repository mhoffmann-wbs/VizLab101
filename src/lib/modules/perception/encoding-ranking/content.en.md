<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

A chart turns numbers into something you see: a **position**, a **length**, an **angle**, an **area** or a
**colour**. These are the chart's _encodings_, and they are not equally easy to read. In 1984 William Cleveland
and Robert McGill showed people pairs of marked values and asked them to judge what percentage the smaller one
was of the larger. People were most accurate when both values sat on a common scale, then with lengths, then
with angles, and least accurate with areas and shades of colour. Later studies, with many more people, found the
same order.

So the encoding you choose decides how precisely your reader can compare. You can test this on yourself.

## Your turn: twelve nets, five encodings

The chart below shows how many birds each of the twelve mist nets at Skerryholm caught in 2026, all 4,499
captures. It starts as a pie. Two nets are marked **A** and **B**, and B is the smaller one. Estimate B as a
percentage of A with the slider, then press **Check**. Do a few pairs, then switch the encoding and do a few
more. The table ranks the encodings by your mean error.

<Lesson />

On the **position** chart every dot sits on the same vertical scale, so you compare two heights. The
**length** chart has the same bars, but each one starts at a different height: you now have to compare two
lengths, which is harder. In the **pie** you compare angles, and in the **area** chart circles whose area is
proportional to the count. A circle with twice the area does not look twice as big, so area ratios are easy to
misjudge. In the **colour** chart a darker tile means more captures. You can see which tiles are dark, but you
can hardly say how much darker.

## The library draws it

Here are the same counts in matplotlib, once as a pie with <DocLink lib="matplotlib" api="axes.Axes.pie" /> and
once as bars with <DocLink lib="matplotlib" api="axes.Axes.bar" />, side by side.
First the pandas method <DocLink lib="pandas" api="Series.value_counts" /> counts the rows per net, and
`sort_index()` puts the nets in order:

<PythonPanel code={examples.pieAndBars} />

N01 caught the most birds (851), N06 the fewest (121). Now look at N04, N05 and N06 in the pie: three thin
wedges with 148, 125 and 121 captures. Which of them is the largest? In the bar chart the three bars stand on one
baseline, and you can see at once that N04 is a little taller than the other two.

The bar chart wins, so here it is in all four libraries. Switch between them. The chart is the same, but each
library does the counting in its own way:

- **matplotlib** draws only what it gets, so pandas counts first, with
  `groupby` (<DocLink lib="pandas" api="DataFrame.groupby" />) and `size()`.
- **seaborn**'s <DocLink lib="seaborn" api="countplot" /> counts by itself. It orders the bars as the nets
  appear in the data, so the code sorts them.
- **plotly**'s <DocLink lib="plotly" api="express.bar" /> draws the numbers it gets, so pandas counts here too.
- **Altair** counts in the encoding: `count()` on the y channel
  (<DocLink lib="altair" guide="encodings/index" />), with <DocLink lib="altair" guide="marks/bar" label="mark_bar" /> for the bars.

<LibraryPanels code={examples.libraries} />

<TryThis>

- Switch the lesson to **colour** and find the net with the fewest captures. Then switch to **position** and
  check. It is N06 with 121, just below N05 with 125: two tiles you can't tell apart.
- Which net caught about half as many birds as N01? Answer in the pie first, then in the position chart. It is
  N08 with 468 captures, 55 % of N01's 851.
- In the first Python panel, add `autopct="%.0f%%"` to `left.pie(...)`. Every wedge now has its percentage
  printed on it: N01 has 19 % of all captures. A pie that needs numbers to be read is a table.
- Sort the bars by size: write `per_net = per_net.sort_values(ascending=False)` before the plot. The order is
  then N01, N02, N03, N08, N11, N10, N12, N07, N09, N04, N05, N06. In Altair the same is
  `alt.X("net_id:N", sort="-y")`.

</TryThis>

**Takeaway:** when the reader has to compare values, put them on a common scale: positions or bars on a
shared baseline. Angles, areas and colour shades are read less precisely. Keep them for when exact comparison
doesn't matter, or for a second variable on top of position.
