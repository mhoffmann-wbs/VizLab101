<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

The modules of this chapter each started from a kind of question: compare, look at a distribution, a
relationship, a composition, a change over time. In practice you often start from the other end. You
have a table, two columns catch your eye, and you wonder how to draw them. The columns narrow the
choice down to a few charts, and your question picks among those.

What matters about a column is its kind, and there are three:

- a **number** that is measured or counted, with many different values (`wing_mm`, `mass_g`);
- a **category**, a handful of names or labels (`net_id`, `strategy`);
- a **date** or time (`caught_at`).

One column, or two of different kinds, give a short list of candidate charts. Each one answers a
different kind of question.

## Your turn: from columns to charts

Pick one or two columns of the captures table. The chooser draws every candidate from the real data and
says what it answers and what to watch out for. Then pick the kind of question you have. The
candidates that answer another question get a dashed frame. If none of them fits, the chooser says
which columns your question needs. Each candidate opens in the chart builder, where you change its
columns, mark and bins yourself and get its code in all four libraries.

<Lesson />

Try the pairs one after another and a pattern shows. Which charts you can draw depends on the kinds
of the columns. Which one you should draw depends on the question:

- a **comparison** needs a category to compare across: bars, sorted, or a bar of the mean per group
  (with a date beside the category, the groups become lines over time);
- a **distribution** needs one number: a histogram, density or ECDF, and box plots or small multiples
  once a category splits it into groups;
- a **relationship** needs two numbers: a scatter plot;
- a **composition** needs parts and wholes, two categories or a category and a date: stacked bars;
- a **change over time** needs a date: a line, or bars per month.

So the same two columns can give very different charts. `strategy` and `wing_mm` make box plots
(how the wings are spread in each group) or bars of the mean (which group has the longer wings on
average). The mean is easier to read but answers less, and the box plots hide the humps that the
histograms side by side show.

The chooser has limits. It knows five columns of one table, and only the charts this app's grammar
engine draws. A real table has columns whose kind is not obvious, and that is the next section.

## The library draws it

The chooser starts from the kind of each column. pandas does not know that kind, only the dtype: how
the values are stored. A small function guesses the kind from the dtype and from the number of distinct
values. A datetime column (<DocLink lib="pandas" api="api.types.is_datetime64_any_dtype" />) is a date.
A numeric column (<DocLink lib="pandas" api="api.types.is_numeric_dtype" />) with more than 20 distinct
values (<DocLink lib="pandas" api="Series.nunique" />) is a number. Everything else is a category.
`captures.apply(kind)` (<DocLink lib="pandas" api="DataFrame.apply" />) runs it on every column.

<PythonPanel code={examples.kinds} />

The guess gets most columns right and two wrong, and both mistakes teach something. `capture_id` comes
out as a number (4,499 distinct values), but it is an identifier: its mean or its histogram means
nothing. `fat` comes out as a category (8 values), but its classes are ordered, from 0 for no visible fat
upward. Bars per class, in order, suit it better than a histogram of a measurement. The dtype is
where you start, but what a column means decides how you draw it.

## A heat map, in four libraries

Two categories give one chart the earlier modules did not draw in Python: the heat map, one cell per
net and strategy, coloured by the number of captures. pandas counts the pairs with
a <DocLink lib="pandas" api="crosstab" />, and matplotlib
(<DocLink lib="matplotlib" api="axes.Axes.imshow" />), seaborn (<DocLink lib="seaborn" api="heatmap" />)
and plotly (<DocLink lib="plotly" api="express.imshow" />) draw that table. Altair counts in the
encoding, with the mark <DocLink lib="altair" guide="marks/rect" label="mark_rect" />.

<LibraryPanels code={examples.heatmap} />

The largest count is the garden net N01 with its short-distance migrants (573). The reed nets
N07, N08 and N09 are the only ones that caught more long-distance than short-distance migrants, 91 % of them
warblers (reed and sedge warblers, willow warblers, garden warblers). The residents' row stays at the low end of the scale: no net caught more than 61 of
them. Which colour scale suits cells like these is the subject of chapter 3.

<TryThis>

- In the chooser, pick `caught_at` and `net_id` and look at the first candidate: twelve lines tangle
  into a knot. Switch the second column to `strategy`: three lines, three seasons.
- In the first panel, change `> 20` to `> 5`. Now `fat` counts as a number. Which do you think is
  right for a fat score?
- In the **seaborn** panel, add `annot=True, fmt="d"` to the `sns.heatmap(…)` call. Every cell then
  shows its count, which the colours alone don't give you exactly.

</TryThis>

**Takeaway:** the kinds of your columns (number, category, date) decide which charts are possible; your
question decides which of them to draw. Check the kind of a column by its meaning, not only its dtype.
