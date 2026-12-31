<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

The default chart a library draws is a first look: it shows your data, and it is how you find out what is
in it. It is not yet a chart for someone else. That chart has one finding, and everything on it supports
that finding. Getting there is rarely one big change. It is a few small ones, each with a reason, and
you met most of them in this chapter: [a title that states the finding](../title-states-finding/),
[decluttering](../declutter/), [annotation](../annotate/) and [a highlight](../highlight/). Here they
come together on one chart.

Before you start, write the finding down in one sentence. Every step below is checked against that
sentence: does this change help your reader see it?

## Your turn: six steps

Each bird ringed at Skerryholm is aged: `first-year` (hatched this year) or `adult`. Here is the default
chart pandas draws for captures per month by age. Walk through the six steps, back and forth, and read
what each one changes and why.

<Lesson />

The finding was in the data all along: in spring, fewer than half the birds caught are young; from
August, about four in five are. The default chart showed it only to a reader willing to compare nine
pairs of bars. The biggest step was the first one, and it isn't about looks: the finding is about a
**share**, so the chart has to show the share. The other steps help your reader read that share:
names they know, a scale with its natural ends, nothing that competes, a line that says what 50 %
means, the part that matters in colour with its numbers, and the sentence on top.

Something got lost on the way, and that is on purpose: the counts. The default chart also shows that
autumn is busier than spring. That is a different finding, and it needs its own chart.

## The library draws it

The default. <DocLink lib="pandas" api="crosstab" /> counts the captures per month and age, and
then <DocLink lib="pandas" api="DataFrame.plot.bar" /> draws a bar per column next to each other, in the
first two colours of matplotlib's cycle. pandas turns the labels of a bar chart on their side (`rot=90`), names
the x axis after the index (`caught_at`, the column the month came from) and the legend after the
columns (`age`):

<PythonPanel code={examples.before} />

The numbers behind the made-over chart. `normalize="index"` turns each month's counts into shares of
that month, and `["first-year"]` keeps the share the finding is about. The month numbers become names
with `rename(index=…)` (<DocLink lib="pandas" api="Series.rename" />) and Python's `calendar.month_abbr`;
the index keeps its order, so March stays first. The two notes on the chart are computed from the
data, not typed:

<PythonPanel code={examples.numbers} />

And the made-over chart in all four libraries. The steps are the same in each; the calls differ:

- **matplotlib**: the whole line in grey, then the autumn on top in blue and thicker
  (<DocLink lib="matplotlib" api="axes.Axes.plot" />, twice). Then the reference at half with
  `axhline` (<DocLink lib="matplotlib" api="axes.Axes.axhline" />) and the notes with `text`
  (<DocLink lib="matplotlib" api="axes.Axes.text" />), at a month name as x: on an axis of
  categories, a name is a position. `set_ylim(0, 1)` and a `PercentFormatter`
  (<DocLink lib="matplotlib" api="ticker#PercentFormatter" />) give the scale. The title as in
  [the title module](../title-states-finding/): `fig.suptitle` for the finding, `ax.set_title(loc="left")`
  for the label.
- **seaborn**: <DocLink lib="seaborn" api="lineplot" /> twice on the same Axes, the second one with the
  autumn rows only. seaborn names the axes after the columns (`month`, `share`), so
  `ax.set(xlabel=None, ylabel=None)` takes those names away. The rest are the same matplotlib calls.
- **plotly**: <DocLink lib="plotly" api="express.line" /> with `template="simple_white"` (no grid, no
  background), and the autumn as a second trace with `add_scatter`
  (<DocLink lib="plotly" api="graph_objects.Figure#add_scatter" />). `add_hline` draws the reference with its
  label, `add_annotation` each note. `tickformat=".0%"` writes the shares as percent.
- **Altair**: a layer of four charts (<DocLink lib="altair" api="api/layer" />): the grey line, the autumn
  line (the same data, filtered with `transform_filter`), the rule at half and the notes from a small
  DataFrame of their own. `sort=None` on x keeps the months in the order of the data. Without it, Altair
  sorts them A–Z. `grid=False` and `configure_view(stroke=None)` declutter as in
  [the declutter module](../declutter/).

<LibraryPanels code={examples.libraries} />

<TryThis>

- In the default, write `counts.plot.bar(rot=0)`: the month numbers stand upright. Then try
  `counts.plot.bar(stacked=True)`: one bar per month, and now the total is easy to read but the share
  still isn't.
- In the Altair code, delete `sort=None`: the months come A–Z (Apr, Aug, Jul, Jun, Mar, …) and the line
  zigzags across the season.
- In the seaborn code, delete `ax.set(xlabel=None, ylabel=None)`: `month` and `share` come back as axis
  titles. Would your reader miss them?
- Write your own finding for the counts (the default chart) instead of the shares, and make that chart
  over. Which steps stay the same, and which change?

</TryThis>

**Takeaway:** a makeover starts with the finding in one sentence. Then show the number the finding is
about, give it names and a scale your reader knows, remove what competes, add a reference and a
highlight that point at it, and put the sentence on top. Each step has a reason you can say out loud.
