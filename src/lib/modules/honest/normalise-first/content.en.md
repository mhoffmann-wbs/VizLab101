<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

A count goes up with everything that makes more chances to count: more time, more space, more
people, more nets. Rank places by a raw count and you often rank them by their size or their effort,
not by the thing you meant. The chart isn't wrong. It answers a different question from the one in its
title. Dividing by the effort (normalising) turns the count into a rate. A rate needs a denominator,
though, and each choice of denominator answers its own question.

## Your turn: which net is the best?

Skerryholm has 12 mist nets in four habitats. They weren't open equally long. The reed nets go up
in April and come down in September. The garden nets open first every morning. Wind and rain close
nets for days at a time. The `effort` table records how many hours each net was open on each day.

<Lesson />

N01 caught the most birds, 851, and it was also open the longest: 2,310 net-hours. Divide by the days
each net was open and the reed nets move up, because they stood for 165 days and the others for 240.
N01 still leads, because it is open 9.6 hours on an average day. Divide by the net-hours and N08 leads
with 61.5 captures per 100 hours, against 36.8 for N01. Net-hours still treat a 12 m net like an
18 m one. Per 1,000 metre-hours (hours × metres of net) N08 still leads, and N01 falls to 7th.

So "the busiest net" and "the best net" are different nets, and the count chart only answers the first
question. It isn't wrong to show it. It's wrong to rank by it and call the winner the best. Two more
things to read off the lesson. Only N08 really stands out. Behind it, places 2 to 8 per 100 net-hours
lie between 30.8 and 37.2, so ranks there are close calls. And one result survives every denominator:
the three dune nets are always the last three. A pattern that holds whatever you divide by is a
finding. One that changes with the denominator depends on that choice, so say which one you made.

## The library draws it

First the table: captures per net from <DocLink lib="pandas" api="Series.value_counts" />, days
and hours from the `effort` table with <DocLink lib="pandas" api="DataFrame.groupby" />, and the three
rates as columns. The index (`net_id`) lines the columns up net by net, so dividing one column by
another divides each net's numbers by its own. <DocLink lib="pandas" api="DataFrame.rank" /> with
`ascending=False` gives each net its place by every measure at once.

<PythonPanel code={examples.numbers} />

The count and the rate side by side, each sorted
with <DocLink lib="pandas" api="Series.sort_values" /> and drawn
by <DocLink lib="pandas" api="Series.plot.barh" />. `barh` draws the first value at the bottom, so
sorting from the smallest puts the largest on top.

<PythonPanel code={examples.sideBySide} />

The honest chart in four libraries: the nets by captures per 100 net-hours, highest first, with a
title that states the finding and an axis label that names the denominator. matplotlib, seaborn and
plotly draw the bars in the order of the table, so `rate` is sorted first. Altair sorts nominal values
A–Z unless you tell it otherwise, and `sort="-y"` (<DocLink lib="altair" api="channels/X" />) orders the
nets by their bar, highest first. seaborn's <DocLink lib="seaborn" api="barplot" /> averages the rows
of each net and draws a confidence interval. With one row per net there is nothing to average, and
`errorbar=None` says so.

<LibraryPanels code={examples.libraries} />

<TryThis>

- In the lesson, follow N01 through the four measures: 1st, 1st, 3rd, 7th. Then follow N03: 3rd, 4th,
  8th, 5th. Which nets barely move?
- In the matplotlib panel, replace every `"per_100h"` with `"per_1000mh"`. N01 is now seventh, behind
  N08 and five 12 m nets. Change the title and the axis label to match.
- In the Altair panel, remove `, sort="-y"` (write `x="net_id:N"`). The bars go back to N01 to N12,
  and finding the best net means reading every bar.

</TryThis>

**Takeaway:** rank by a rate, not a count, whenever the things you rank had different chances to be
counted. Name the denominator in the title or the axis label. Then check what survives another sensible
denominator. That part is the finding, and what changes depends on your choice.
