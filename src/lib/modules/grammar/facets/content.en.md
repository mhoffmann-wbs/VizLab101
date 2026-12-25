<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Colour is one way to show a category: every group gets its own colour, and all groups share one
chart. A **facet** is the other way: every group gets its own small chart, and the charts share
everything else (the mark, the encodings, the axes). The panels sit side by side, and the eye
compares them like frames of one picture. Such a row of panels is also called **small multiples**.

In the grammar a facet is one more channel. In Altair you add `column="strategy:N"` to the
encoding, as you would add `color=`, and each value of `strategy` gets a panel of its own. The
panels share their scales: one x axis and one y axis for all of them. That is the default because it
makes heights comparable across panels. You can give each panel its own scale instead, and that is
the second choice this module is about.

## Your turn: three strategies over the season

Skerryholm's birds follow three strategies. Long-distance migrants winter south of the Sahara,
short-distance migrants in western Europe, and residents stay on the island all year. The lesson
counts the captures of each strategy per month (4,499 in the season) and draws them three ways.

<Lesson />

- **One panel, colour:** the overlay. The timing compares directly, because all three lines share
  one month axis: long-distance migrants peak in May (356) and August (601), short-distance
  migrants in April (444) and October (1,338). But the lines cross, you look up each colour in the
  legend, and the residents, 82 captures in their best month, lie flat along the bottom.
- **Facets, shared y:** one panel per strategy, all on one y scale from 0 to 1,400. Each line now
  has a panel to itself and needs no colour, and a height still means the same number in every
  panel. The residents' best month reaches 6 % of the height. That is honest, and it is also all
  you can see of them.
- **Facets, own y:** each panel's y scale fits its own line (0 to 650, 0 to 90, 0 to 1,400). The
  residents get a shape: a summer hump in July (82) and August (79), when the young birds of the
  year are about. The price: every peak now reaches 91 to 96 % of its panel, so 82 captures look as
  big as 1,338. With independent scales you have to read the y axis of each panel.

Neither scale is wrong. A shared scale answers "which group is bigger?", an independent one
answers "what shape does each group have?". The title or the text should say which question the
chart is for.

## The library draws it

matplotlib knows no facets: you make one Axes per group
with <DocLink lib="matplotlib" api="pyplot.subplots" /> and draw the same chart in each. `sharey=True`
gives the Axes one y scale. The snippet counts the captures per month and strategy
with <DocLink lib="pandas" api="api.typing.DataFrameGroupBy.size" /> and turns the strategies into
columns with <DocLink lib="pandas" api="Series.unstack" />, then draws the loop twice: with and
without a shared y.

<PythonPanel code={examples.loop} />

The printout is the table the panels draw. `unstack(fill_value=0)` writes a 0 where a strategy had
no capture (long-distance migrants in March, short-distance migrants in July). The engine's charts
leave those months out, so their lines join the neighbouring months instead of dipping to 0. In the
second figure, look at the residents' panel: matplotlib doesn't start a line chart's y axis at 0,
so its axis runs from about 5 to 86, and the quietest months (9 captures) sit on the floor.

Here are the facets with their own y scales in all four libraries. Each one names the switch
differently. In matplotlib it is `sharey` left out. seaborn's <DocLink lib="seaborn" api="relplot" />
draws a <DocLink lib="seaborn" api="FacetGrid" /> with `col=` and takes `facet_kws=dict(sharey=False)`.
plotly express makes facets with `facet_col=` in <DocLink lib="plotly" api="express.line" /> (see the
page <DocLink lib="plotly" guide="facet-plots" />), and its axes are untied
with <DocLink lib="plotly" api="graph_objects.Figure#update_yaxes" />. Altair has the
channel <DocLink lib="altair" api="channels/Column" /> and `resolve_scale` (see the
guides <DocLink lib="altair" guide="compound_charts" /> and <DocLink lib="altair" guide="scale_resolve" />).

<LibraryPanels code={examples.libraries} start="altair" />

<TryThis>

- In the lesson, pick "facets, shared y" and run its Altair code. Change `column=` to `row=`. The
  panels stack, one above the other, and share one month axis at the bottom. Now the peaks of May,
  August and October line up vertically, which makes timing easier to compare than heights.
- In the matplotlib panel, add `ax.set_ylim(bottom=0)` inside the loop, under `ax.set_title(…)`.
  The residents' axis now runs from 0 to 86, and the quiet months lift off the floor: the hump is
  still there, but no longer a cliff.
- In the plotly panel, delete `, showticklabels=True`. The ranges stay independent, but only the
  first panel has numbers on its axis. The other two look as if they shared its scale. That is the
  trap of independent scales: every panel needs its own labels.

</TryThis>

**Takeaway:** a facet splits one chart into one panel per group, with the same mark, encodings and
axes in each. Colour puts the groups on top of each other, facets put them next to each other. A
shared scale keeps heights comparable across panels; independent scales show each group's shape and
make you read every axis.
