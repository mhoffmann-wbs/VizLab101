<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Exploratory data analysis is a loop, not a checklist. You ask a question, draw the chart that
answers it, and write down what you see. What you see raises the next question, and that question
picks the next chart. A checklist ("one histogram per column, then a correlation matrix") draws
every chart and asks nothing. The loop draws few charts, and each one has a job.

This chapter walks the captures of Skerryholm through that loop. This module shows one round of
it, four turns long, and the modules after it take one kind of chart each: one column, two, many,
time, place, and the errors you can see.

## Your turn: four questions

Each turn gives you a question and the chart that answers it. Pick the statement that the chart
supports. The right one goes into your log, with its numbers, and opens the next question.

<Lesson />

Look at how each turn came from the one before:

- **The first chart had no special question**: birds per day, the overview. It showed the
  seasons, and one day that didn't fit: 14 October with 286 birds, against a median of 14.
- **An outlier is a question, not a deletion.** A day twenty times the median could be a batch
  typed in twice. The second chart checks that: 11 species, 278 of them short-distance migrants,
  the birds of October. A duplicate would look like one batch, a wrong date like another season.
- **The answer came from another table.** Captures alone can't say why the birds came. The
  weather table can: east wind for three days, then a calm, murky morning with 3 km visibility.
- **Then back to the whole year**, with what you learnt: split by strategy, the busy months are two
  migrations, with the long-distance migrants coming later in spring and leaving earlier in autumn.

The log matters as much as the charts. It holds what you found, with numbers, and the questions
still open. Here two are open: does east wind bring birds on other days too, and how many birds
per net-hour, when the busiest day had fewer net-hours than most?

## The library draws it

In code the loop is a notebook: one cell per question. Here the four turns share one figure, made
with <DocLink lib="matplotlib" api="pyplot.subplots" /> as a 2×2 grid, and each turn prints the
numbers its finding rests on:

1. Captures per day: `groupby("day").size()` (<DocLink lib="pandas" api="api.typing.DataFrameGroupBy.size" />)
   after <DocLink lib="pandas" api="Series.dt.normalize" /> has cut each timestamp to its day,
   drawn with <DocLink lib="matplotlib" api="axes.Axes.plot" />, and the three busiest days
   from <DocLink lib="pandas" api="Series.nlargest" />.
2. The birds of 14 October, counted by seaborn's <DocLink lib="seaborn" api="countplot" />, with
   the strategy as `hue`; the strategy comes from the species table
   through <DocLink lib="pandas" api="DataFrame.merge" />.
3. The week around it from the weather table, picked with <DocLink lib="pandas" api="Series.between" />:
   visibility as bars (<DocLink lib="matplotlib" api="axes.Axes.bar" />) with the wind direction
   written on top (<DocLink lib="matplotlib" api="axes.Axes.text" />).
4. Captures per month and strategy as lines, with seaborn's <DocLink lib="seaborn" api="lineplot" />,
   and the same numbers as a table from <DocLink lib="pandas" api="crosstab" />.

<PythonPanel code={examples.loop} />

<TryThis>

- In turn 2, change the date to `"2026-10-15"`. The day after the fall still has 157 birds, 155 of
  them short-distance migrants: many of the birds stay a day before they move on.
- Is there a spring day like it? Add `print(per_day[per_day.index.month == 5].nlargest(3))`. The
  busiest day in May is 17 May, with 37 birds. Nothing in spring comes near the fall.
- `print((per_day >= 100).sum())` counts the days with 100 birds or more. There are two, and both
  are in your log.

</TryThis>

**Takeaway:** start with an overview, then let each finding pick the next question. Treat an
outlier as a question, look for its cause in another table, and write down what you found and
what is still open.
