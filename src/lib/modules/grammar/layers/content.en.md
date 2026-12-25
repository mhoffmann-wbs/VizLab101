<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

So far every chart had one mark. A **layer** is a second one on the same chart: the points and a
line through them, bars and a line for their target, a cloud of dots and its mean. Each layer is a
chart of its own (data, mark, encodings, stat), and the layers are stacked like transparent sheets,
the first at the bottom. What the sheets have in common is their scales. The x axis and the y axis
must hold every layer, so adding a layer can change how all the others look.

In Altair you build each layer as a chart and stack them with `+`: `points + line`. Usually the
layers start from one base chart that holds the data and the encodings, and each layer adds its
mark and its stat. The order of the sum is the drawing order: the right-hand chart lies on top.

## Your turn: the line and the points

The last module left the goldcrests' fitted line alone on its chart, where it looked steep. Here
are the 421 goldcrests again, mass against the time of day. Draw the points, the line, or both, and
with both, choose which one lies on top.

<Lesson />

- **Points:** 421 points from 4.8 to 7.1 g. The rise over the day is in there, but it is small
  next to the spread of the birds.
- **Line:** the least-squares line from 5.67 g at the first bird (3:50) to 6.25 g at the last
  (16:31), so it climbs 0.58 g. Alone, its y axis runs from 5.65 to 6.3 g, and those 0.58 g fill
  89 % of the height.
- **Both, line on top:** the two layers share one y axis, and it has to hold the points: 4.8 to
  7.2 g. The same line now climbs 24 % of the height. Nothing about the line changed, only the
  scale it shares. Now you see the trend and how far each bird lies from it.
- **Both, points on top:** the same two layers in the other order. In the morning hours, where
  most birds were caught, the points cover the line. A summary usually goes on top of the data it
  sums up, and in a colour of its own (here red), so it stays visible.

## The library draws it

In matplotlib every call that draws on the same Axes adds a layer. But the order of the calls is
not the drawing order. matplotlib draws the artists of an Axes by their **zorder**: a line has 2,
the dots of a scatter 1. Call order only decides between equal zorders. The snippet draws the line
first and the points second, twice: once as it is, once with `zorder=3` on the scatter
(see <DocLink lib="matplotlib" api="artist.Artist.get_zorder" /> and the
example <DocLink lib="matplotlib" guide="gallery/misc/zorder_demo" />).

<PythonPanel code={examples.zorder} />

The printout lists each Axes' line and points with their zorder. On the left the points come last
and still lie under the thick red line: `('Line2D', 2), ('PathCollection', 1)`. On the right the
points have zorder 3 and cover it.

Here is the line on top of the points in three libraries. matplotlib adds
an <DocLink lib="matplotlib" api="axes.Axes.plot" /> to
an <DocLink lib="matplotlib" api="axes.Axes.scatter" />. seaborn draws both layers in one
call, <DocLink lib="seaborn" api="regplot" />, which draws the points and fits the line; `line_kws` styles
the line. Altair stacks a point chart and a line chart
(see <DocLink lib="altair" guide="compound_charts" /> and <DocLink lib="altair" guide="transform/regression" />).
plotly isn't here: plotly express fits a line only as the `trendline` of a scatter, and that needs
statsmodels, which the browser doesn't load. In plotly a layer is a trace: you add one to a figure
with `fig.add_scatter`.

<LibraryPanels code={examples.libraries} start="altair" />

<TryThis>

- In the zorder snippet, change `zorder=3` to `zorder=2`. Now the line and the points have the same
  zorder, so the order of the calls decides: the scatter came last and lies on top.
- In the seaborn panel, delete `ci=None, `. `regplot` adds a third layer between the points and the
  line: a band for the 95 % confidence interval of the line, computed by bootstrapping.
- In the lesson, pick "both" and run its Altair code. Change the last line to
  `(points + line).resolve_scale(y="independent")` (see <DocLink lib="altair" guide="scale_resolve" />).
  Each layer gets its own y scale. The line's runs from 5.65 to 6.3 g again, on a second axis on
  the right, and the line looks steep again. A chart with two y axes is easy to misread: the
  honesty chapter comes back to it.

</TryThis>

**Takeaway:** a layer is a chart of its own stacked onto another, and all layers share the scales.
Adding the points to a fitted line changes how steep the line looks, because the axis now has to
hold the points too. Which layer lies on top is a choice: the summary on top of the data, in a
colour of its own. In matplotlib that choice is the zorder, not the order of your calls.
