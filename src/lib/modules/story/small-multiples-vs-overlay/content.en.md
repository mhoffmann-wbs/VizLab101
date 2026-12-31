<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

With three lines, one chart works: you tell them apart by colour and compare them where they cross.
With twelve, the lines knot together, colours run out, and you spend your time in the legend. The
alternative is **small multiples**: one small panel per line, all panels on the same axes, so the eye
reads them like a row of frames. [Facets](../../grammar/facets/) showed how each library draws them.
This module is about making them tell a story. Two choices decide that: how the panels are arranged,
and whether each panel shows its line alone or against the others.

## Your turn: twelve nets

The chart shows the captures per month of Skerryholm's 12 mist nets, March to November. Three nets
stand in each habitat: garden (N01–N03), dune (N04–N06), reed (N07–N09) and scrub (N10–N12). Start
with one chart, then switch to panels, try three and four panels per row, and add the grey context.

<Lesson />

The overlay is still the right chart for one kind of question: a comparison at one moment across all
nets. In October the garden nets are clearly on top. Anything about one net's season, though, is lost
in the knot below 100 captures.

The panels give every net its own line. Because they share one y axis, a height means the same number
in every panel, and the dune nets look as small as they are. What the panels can't do on their own is
compare: to see whether N08 beats N01 in June, your eye jumps from one panel to another. Two things
help.

- **The arrangement.** Panels next to each other get compared. Three to a row, the rows are the
  habitats, and reading down the grid you compare the habitats: the scrub nets have the garden shape at
  half the height, the reed nets stop after September. Four to a row, the same panels mix habitats in
  every row, and that story is gone. Order and wrap the panels by the comparison you want.
- **Grey context.** Behind each net, the other eleven in grey: the panel shows the net's own shape and
  where it sits among the others. This is [grey plus one](../../colour/grey-plus-one/) twelve times,
  once per net.

## The library draws it

First the overlay, with every net in matplotlib's default colours (from <DocLink lib="pandas" api="DataFrame.plot" />,
one line per column). matplotlib's default cycle has ten colours, so N11 and N12 start over with the
blue and the orange of N01 and N02:

<PythonPanel code={examples.overlay} />

For the panels with grey context, every panel needs all twelve nets. The code builds that once, as a
table: each panel's name crossed with every row of the counts
(<DocLink lib="pandas" api="DataFrame.merge" /> with `how="cross"`), 12 panels × 99 rows = 1,188 rows,
and a column `self` that is True where the line is the panel's own net. Then each library draws the
same table:

- **matplotlib**: the grid is yours: <DocLink lib="matplotlib" api="pyplot.subplots" /> with 4 rows,
  3 columns and `sharex=True, sharey=True` (one axis for all), then a loop over the panels that draws
  the grey lines first and the panel's net last, on top.
- **seaborn**: <DocLink lib="seaborn" api="relplot" /> with `col="panel"` and `col_wrap=3` starts a new
  row after every third panel and shares the axes by default. `hue="self"` colours the lines with the
  `palette`, `units="net_id"` with `estimator=None` keeps one line per net instead of averaging them.
  seaborn draws the hue levels in order, False before True, so the net ends up on top.
- **plotly**: <DocLink lib="plotly" api="express.line" /> with `facet_col="panel"` and
  `facet_col_wrap=3`, and `line_group="net_id"` for one line per net in a colour. `color="self"` makes
  a trace for each value in each panel, ordered by where the value first appears in the table. That is
  why the table is sorted with False first: the grey traces come first and the net's line is drawn on
  top. plotly express titles each panel "panel=N01 garden";
  the method <DocLink lib="plotly" api="graph_objects.Figure#for_each_annotation" /> keeps only the
  part after the "=". Above 1,000 rows plotly express draws lines with WebGL (`scattergl`), and
  the table has 1,188; `render_mode="svg"` keeps twelve small panels as plain SVG.
- **Altair**: the grey lines and the net's line are two layers of one base, each with its
  own `transform_filter`. A layered chart is faceted with the method `.facet()` rather than an
  encoding: `facet="panel:N"` with `columns=3` wraps the panels (see the
  guide <DocLink lib="altair" guide="compound_charts" />).

<LibraryPanels code={examples.libraries} />

<TryThis>

- In the seaborn panel, set `col_wrap=4`. N04, a dune net, now ends the first row next to the three
  garden nets, and the reed nets are split over two rows.
- In the matplotlib panel, set `sharey=False`. Nothing changes: with the grey context every panel holds
  all twelve lines, and so N01's October 310 too. A y axis per panel only helps without context (see
  [facets](../../grammar/facets/)), and then a height no longer means the same number in every panel.
- In the plotly panel, delete the line `context = context.sort_values(…)`. The first row of the table is
  now N01 in its own panel, True comes first, and in every panel the blue line is drawn first, under the
  grey ones.

</TryThis>

**Takeaway:** overlay a few lines when the point is to compare them at the same moment. With many
lines, give each its own panel on a shared axis, arrange the panels so that what you want compared sits
side by side, and put the others in grey behind each one.
