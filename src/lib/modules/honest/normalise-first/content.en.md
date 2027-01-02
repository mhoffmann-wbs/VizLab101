<script>
	import Lesson from './Lesson.svelte';
	import Funnel from './Funnel.svelte';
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

## A rate on little effort is noisy

Normalising fixes the chances to count, not the luck. Three captures in a month could as easily have
been one or six, and per 100 net-hours that difference looks like one between nets. So before you
read a rate, ask how many captures it rests on. You might expect the reed nets in April to be the
shaky ones: they go up in mid-April and stand only half the month. Are they?

Each dot below is one net in one month, 99 in all. Its height is its captures divided by the captures
_expected_ for it: what its habitat caught that month per net-hour, times this net's hours. A 1 means
"as the habitat's nets did". Captures behave roughly like a count of random events, so the ratio has
a standard error of 1 divided by the square root of the expected captures. The two pairs of lines,
at 2 and at 3 standard errors, are the edges of a funnel plot: they narrow as more captures are
expected, and a dot outside them differs from its habitat by more than chance likes to produce. Switch
the x-axis to the net-hours and ring the groups.

<Funnel />

Read it in this order:

- **Few expected captures, wide scatter.** The 26 net-months that expect fewer than 10 captures
  have ratios from 0.17 to 1.93. The 14 that expect 100 or more stay between 0.78 and 1.44.
- **Hours aren't the cause.** Against net-hours there is no funnel: the 39 net-months with 135 to 145
  net-hours expect anywhere from 2.6 to 145 captures. What makes a rate noisy is how few captures it
  rests on, and that depends on the rate as well as the hours.
- **Reed in April is not the shaky group.** Each of the three reed nets was up about 73 hours and
  caught 23, 28 and 34 birds (31.3 to 45.9 per 100 net-hours), with ratios from 0.81 to 1.19, inside
  the funnel. The widest relative swing is the dune nets in June and July: about 140 net-hours each,
  yet 1 to 5 captures, ratios 0.38 to 1.93, and every one of the six inside the funnel. That is
  chance, and a chart of those rates alone would invite a story about it.
- **One net does stand out.** The reed nets do swing widest in the plain rate, but because of N08: in
  May it caught 77.7 per 100 net-hours, N07 29.2 and N09 31.2. N08 is above its habitat in every month
  from May (ratios 1.32 to 1.78) and beyond 3 standard errors in three of them. Of the other 81
  net-months only 5 lie beyond 2 standard errors, about as many as chance brings (5 % of 81 is 4).

So the funnel separates two things a table of rates mixes up: differences you can't tell from chance
(the dune nets in summer) and one you can (N08). It also gives you a rule for your own charts: show
the count behind a rate, or the band it belongs in, and be careful with the ranks of small numbers.

### The library draws it

The monthly table needs the month of each `effort` date and of each capture's `caught_at`
(with <DocLink lib="pandas" api="to_datetime" />), a <DocLink lib="pandas" api="DataFrame.groupby" /> per
net and month, and a merge with the habitat of each net. The expected captures come from a second
grouping by habitat and month whose `transform`
(<DocLink lib="pandas" api="api.typing.DataFrameGroupBy.transform" />) writes each group's sum back onto
every row, so the row can divide by it. matplotlib draws the dots with
`scatter` (<DocLink lib="matplotlib" api="axes.Axes.scatter" />), one call per habitat so each gets a marker and
a legend entry, and the funnel is four `plot` lines on a log axis
(<DocLink lib="matplotlib" api="axes.Axes.set_xscale" />). The first line of output is the number of
net-months, those beyond 2 standard errors and those beyond 3.

<PythonPanel code={examples.funnel} />

<TryThis>

- In the lesson, follow N01 through the four measures: 1st, 1st, 3rd, 7th. Then follow N03: 3rd, 4th,
  8th, 5th. Which nets barely move?
- In the matplotlib panel, replace every `"per_100h"` with `"per_1000mh"`. N01 is now seventh, behind
  N08 and five 12 m nets. Change the title and the axis label to match.
- In the Altair panel, remove `, sort="-y"` (write `x="net_id:N"`). The bars go back to N01 to N12,
  and finding the best net means reading every bar.
- In the lesson, ring the dune nets in June and July and switch between the two x-axes. The six dots
  sit at about the same hours as any other net-month, yet they are the most scattered ones at the
  left of the funnel, and none leaves it.
- In the funnel panel, delete the line `ax.set_xscale("log")`. The cells with few expected captures
  crowd against the left edge, and the wide mouth of the funnel, where all the scatter is, gets
  squeezed.
- In the funnel panel, change `["habitat", "month"]` to `["month"]` in the `groupby` that feeds
  `transform`. Each net is now compared with the whole island, not its habitat, and the first line
  reads 99 41 27: the dune and reed nets differ by habitat, and the funnel shows it.

</TryThis>

**Takeaway:** rank by a rate, not a count, whenever the things you rank had different chances to be
counted. Name the denominator in the title or the axis label. Then check what survives another sensible
denominator. That part is the finding, and what changes depends on your choice. A rate is also only as firm as the count under it: show the captures, or the band the rate may
fall in, next to a rate built on little effort, and don't rank the small ones. A funnel plot of the
rate against its count separates what chance explains from what it doesn't.
