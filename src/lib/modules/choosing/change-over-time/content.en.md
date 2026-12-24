<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

A change-over-time question asks how something develops: when it rises, when it peaks, when it falls.
Time goes on the x axis, left to right, and when the steps are many and evenly spaced (days, hours), a
line joins them, so your eye follows the course instead of comparing bars. Skerryholm's season runs from
15 March to 15 November, 246 days with 4,499 birds caught. That makes one point per day, and the choice
that matters is how much of the day-to-day noise you keep.

- **Per day**: every day as it was. Single days stand out, the noise too.
- **7-day mean**: each day averaged with the three before and the three after. The noise is gone, and
  so is any single day.
- **7-day mean by strategy**: the same mean, one line per migration strategy. The total splits into its
  parts.

## Your turn: which view answers which question?

Pick a question, switch between the views, and pick the day that answers it.

<Lesson />

A rolling mean trades detail for course. On 14 October, after two days of easterly wind, 286 birds came
down on the island, a fall. The line per day shows it as one spike. The 7-day mean shares those birds
out over a week, so its peak reaches only 97, and it falls on 13 October, a day with 65 birds. The other
way round, the line per day hides the spring: from one day to the next the count jumps by 6 birds on
average, and only the mean shows two humps (mid-April and mid-May).

The width of the window is a choice, not a fact. Seven days is a common width for daily counts because
it smooths over a week's weather. A wider window smooths more, until it merges real features (try it
below). And a mean of the last seven days instead of the three on either side lags behind the data:
every peak shows up three days late.

One line for a total hides what its parts do. The long-distance migrants pass in late August, peaking
on 27 August. In the line of all birds that is a bump on the way up, because the short-distance migrants
keep the total rising until mid-October. When the parts have their own seasons, give each its own line
(and label the lines, so colour is not the only signal).

## The library draws it

pandas does the time-series work before any library draws. With `"D"`, the
method <DocLink lib="pandas" api="DataFrame.resample" /> counts the captures per calendar day, and a day
without a capture still gets its row, with 0. Then <DocLink lib="pandas" api="Series.rolling" /> with
`center=True` and `.mean()` makes the 7-day mean, and leaves the first and last three days empty
(`NaN`), because their window runs past the season. For the strategies, `.dt.normalize()`
(<DocLink lib="pandas" api="Series.dt.normalize" />) cuts each capture time to its day,
then <DocLink lib="pandas" api="crosstab" /> counts per day and strategy, and `asfreq`
(<DocLink lib="pandas" api="DataFrame.asfreq" />) fills in the missing days with 0. matplotlib then
draws three Axes with <DocLink lib="matplotlib" api="axes.Axes.plot" />, the middle one with the daily
counts in grey behind the mean.

<PythonPanel code={examples.threeViews} />

## Per day, in four libraries

Here is the line per day in all four libraries. The code counts with a groupby on the day
(<DocLink lib="pandas" api="DataFrame.groupby" />; Altair lets Vega count in the browser). Watch
what that does to the days without a capture: they have no row, so there is no point for them, and the
line runs straight across. Of the 246 days, 238 have a point. Eight days are missing: on six of them every
net stayed closed in heavy rain, and on 23 June and 9 July the nets were open and caught nothing. The
panel above uses `resample`, which puts in those days with 0.

<LibraryPanels code={examples.perDay} />

Whether a missing day should be a 0 is a question about the data, not the chart. On 23 June the nets were
open for 75.5 net-hours and caught no bird: a real zero. On a day with every net closed nobody counted
at all, so 0 is not quite right either. Leaving a gap in the line would say "not measured". Chapter 10
comes back to this, when the counts are divided by the net-hours.

<TryThis>

- In the first panel, delete `center=True` from the `daily.rolling(…)` line. The mean then averages each
  day with the six before it, and its October peak moves from 13 to 16 October, three days after the
  data.
- Change both `rolling(7,` to `rolling(29,` (about a month). The two spring humps merge into one, which
  peaks on 4 May, between them, and the autumn top drops to 56 birds a day on 2 October, twelve days
  before the fall.
- In the **plotly** panel, replace `captures.groupby("day")` with `captures.resample("D", on="day")`. The
  line then has all 246 days and drops to 0 eight times.

</TryThis>

**Takeaway:** for change over time, put time on x and join the points with a line. Then decide how much
to smooth (none to see single days, a rolling mean to see the course) and whether one line or one per
part answers your question. And check what your counts do on days without data.
