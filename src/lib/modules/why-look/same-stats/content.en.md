<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

A table of summary statistics feels like a description of the data. It is a description of a few
**properties** of the data: where its centre is, how far it spreads, how strongly two columns move together.
Data sets that differ in every other way can share those properties exactly. The only way to see the
difference is to look.

The warden of Skerryholm gives every new volunteer a puzzle. Four nets, A to D, eleven mornings each: the wind
speed at dawn (`wind_kn`) and the birds caught per 10 net-hours (`birds`). "Which net behaves differently?" The
numbers are not from this year's ringing. They are the four data sets the statistician Francis Anscombe built
in 1973 for exactly this lesson, now known as **Anscombe's quartet**.

## Your turn: four nets, one set of numbers

The table below the charts gives each net's summary. Every net has a mean wind of 9.00 knots with a standard
deviation of 3.32, a mean of 7.50 birds with a standard deviation of 2.03, a correlation of r = 0.82, and the
same least-squares line, y = 3.00 + 0.500·x. They agree to two decimals. At first the charts show only what
these numbers describe: one line, four times. Then switch to **The mornings**.

<Lesson />

**A** is what the numbers suggest: a cloud of points around a rising line. **B** is a smooth curve. Birds rise
with the wind up to about 11 knots and drop above it. A straight line is the wrong model here, however well
r = 0.82 sounds. **C** lies on a perfect line except for one morning, and that single point tilts the line
and pulls r down from 1. **D** has no relationship at all: ten mornings at 8 knots and one stormy morning at 19. That one point alone creates the slope and the correlation.

Click points to leave them out, and watch the table. In A, no single morning moves r by more than 0.07. In
C and D, one morning changes everything. A summary can't tell you which kind of data you have.

## The library draws it

pandas confirms the numbers. <DocLink lib="pandas" api="DataFrame.groupby" /> splits the table by net,
`agg(["mean", "std"])` (<DocLink lib="pandas" api="api.typing.DataFrameGroupBy.agg" />) gives the means and
standard deviations, and the correlation per net comes from the
grouped <DocLink lib="pandas" api="api.typing.SeriesGroupBy.corr" />. Then seaborn's
function <DocLink lib="seaborn" api="lmplot" /> draws one panel per net (`col="net"`, two per row with `col_wrap=2`),
each with its points and its fitted line. `ci=None` leaves out the confidence band around the line:

<PythonPanel code={examples.quartet} />

The printed table has the same numbers four times. The picture has four different stories.

<TryThis>

- In the lesson, leave out C's morning at 13 knots with 12.74 birds. The other ten lie on one line:
  r = 1.00 and the line becomes y = 4.01 + 0.345·x.
- Leave out D's stormy morning at 19 knots. The ten left all have 8 knots: the wind doesn't vary, so there
  is no correlation and no line (pandas gives `NaN`). The table shows a dash.
- In A, find the morning that changes r the most when you leave it out. It is the one at 13 knots with
  7.58 birds, well below the line: without it r rises from 0.82 to 0.89.
- In the Python panel, add `order=2` to `sns.lmplot(...)`. seaborn then fits a parabola instead of a line,
  and in B it passes through every point: B's mornings follow a curve exactly.

</TryThis>

**Takeaway:** summary statistics describe a few properties of the data, not the data. Before you trust a
mean, a standard deviation or a correlation, plot the points they summarise.
