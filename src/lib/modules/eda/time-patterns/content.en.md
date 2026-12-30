<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Every capture has a time stamp, and a time stamp holds several clocks. One runs straight through
the year: the date, the week, the month. Others go round and come back: the hour of the day and the
day of the week. Each clock you count by sorts the same 4,499 captures into different bins, and
each shows a different pattern. Some of the patterns are real. One of them is made by a single day.

First, a choice about what to count. A day counts if at least one net was open: it has a row in
`effort.csv`. There are 240 such ringing days. On two of them, 23 June and 9 July, the nets were
open and caught nothing, so they count as 0. On six days of the season every net stayed closed
(wind, rain), so those days don't count at all. A zero is a day on which the nets caught nothing.
A closed day is a day without an answer.

## Your turn: five clocks

The chart shows birds per ringing day for each bin of the clock you pick: the mean or the median
over the ringing days in the bin. The bin that holds 14 October, the fall from the first module of
this chapter, is marked. Start with the weekday, then try the other clocks, the median and leaving
14 October out.

<Lesson />

**The weekday.** Wednesday looks like the best day for birds: a mean of 23.3 birds per ringing day,
against 16.5 to 19.4 for the other days. Switch to the median and Wednesday drops to the bottom, at 12. A mean is pulled by one large value, and here that value is 14 October, a Wednesday with 286
birds. Leave the day out and Wednesday's mean falls to 15.6, the lowest of the week. Birds don't
know the calendar, and the nets were open about equally long on every weekday. What is left is a spread of 3.9
birds between the highest and the lowest weekday.

Is that spread a pattern? The lineup asks the question as a chart. Five of the six charts are made
by shuffling the weekdays at random over the days, so their differences are pure chance. If you
can't tell the real chart from the five shuffled ones, the real chart shows nothing that chance
doesn't. Leave 14 October out and try a few lineups. Then keep it in. The shuffled charts get a tall
bar too, wherever the shuffle put the 14th, and in most of them that bar is taller than the real
Wednesday.

**The month and the week.** October has the highest mean, 45.0 birds per ringing day, and 36.9
without the 14th: the month is busy even without its biggest day. The median (32) doesn't move at
all. Week 42 (12 to 18 October) stands out with a mean of 92.4. Its median is only 47, below week
40, so one day lifts the whole week. March and November have only 15 ringing days each, and the
first week (week 11) has a single day. A mean per ringing day lets you compare such bins, a total
wouldn't.

**The hour.** Across the season the birds come in a wave that peaks at 7 h UTC, about 3 birds per
ringing day in that hour. But that wave is a mix of seasons. The birds come at dawn, and dawn moves
through the year. The Python below shows the hour and the month at once.

## The library draws it

- The list of ringing days comes from `effort.csv`, as a `DatetimeIndex`
  (<DocLink lib="pandas" api="DatetimeIndex" />). The method reindex
  (<DocLink lib="pandas" api="Series.reindex" />) puts the counts on those days, so a day with nets open
  and no bird becomes 0, and a day with every net closed stays out.
- `day_name()` (<DocLink lib="pandas" api="DatetimeIndex.day_name" />) names each day's weekday, and
  `agg(["mean", "median"])` (<DocLink lib="pandas" api="api.typing.SeriesGroupBy.agg" />) gives both
  summaries side by side. `reindex(weekdays)` puts them in calendar order instead of alphabetical
  order.
- The shuffle is the lineup in numbers. `rng.permutation` shuffles the weekday names over the days
  without 14 October, a thousand times, and the code counts how often the shuffled means spread at
  least as widely as the real ones.
- `crosstab` (<DocLink lib="pandas" api="crosstab" />) counts the captures per hour and month, and
  seaborn's <DocLink lib="seaborn" api="heatmap" /> draws the table. Each column is a month, each row an
  hour, with 2 h at the top.

<PythonPanel code={examples.clocks} />

The shuffles spread at least as widely as the real weekdays in 98 % of the runs. The real spread is
what chance gives. In the heat map the brightest cell of each month traces the dawn: 5 h in March,
3 h in May and June, 7 h in October, 8 h in November. Nearly half the birds of 7 h are October birds, from the month with the most captures.
The hour in UTC mixes the time of day with the season, as in the last module. Hours after sunrise
would separate the two.

<TryThis>

- Add `print(no_fall.groupby(no_fall.index.day_name()).mean().round(1))`. Without 14 October,
  Wednesday has the lowest mean of the week, 15.6.
- Change `"Monday"` in `weekdays` to `"Mon"`. `reindex` finds no day of that name, and the row
  becomes `NaN`: reindex keeps the labels you give it, matching or not.
- Replace `rng.permutation(no_fall.index.day_name())` with `no_fall.index.day_name()`. Every
  "shuffle" is now the real order, so all 1,000 spreads equal the real one and the share is 100 %.

</TryThis>

**Takeaway:** a time stamp holds several clocks, and each sorts the same rows into a different
pattern. Count per day the nets were open, so that a zero means no birds and a closed day means no
data. Compare means with medians: when they disagree, one day is doing the work. And before you
believe a pattern on a cyclic clock, see whether you could pick it out of a lineup of shuffled ones.
