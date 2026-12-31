<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Everything on a chart asks for your reader's attention: the bars, but also the frame, the grid lines, the
tick marks, the legend, the colours. Only some of it carries data. Edward Tufte called the rest
_non-data ink_ and asked, of each piece: what would the reader lose without it? If the answer is
"nothing", take it out. What is left is easier to read, and what matters stands out.

Decluttering is not minimalism for its own sake. You keep what helps reading: the axis that gives the scale,
the labels that name the bars. You take away what repeats them or adds nothing.

## Your turn: six things to remove

The chart shows the captures of each of the twelve nets in 2026, as matplotlib draws it when every bar is
drawn with its own `label`, a grid is switched on and a legend is added. Remove one thing at a time. The
sentence under the chart says what that thing was doing; the table counts what is left besides the bars.

<Lesson />

From 95 elements besides the bars to 26, and from ten colours to one, and the chart lost nothing. The
legend only repeated the x axis. The ten colours suggested groups that don't exist: N11 shares N01's blue,
not because the two nets have anything in common, but because matplotlib's colour cycle has ten colours and
starts over. The vertical grid lines ran between categories, where there is nothing to read off. And with
twelve bars, the counts fit on the bars, so the y axis can go: your reader reads each number instead of
estimating it.

## The library draws it

Here is the cluttered start in matplotlib. The colours come from calling `ax.bar`
(<DocLink lib="matplotlib" api="axes.Axes.bar" />) once per net: each call takes the next colour of the cycle. <DocLink lib="matplotlib" api="axes.Axes.grid" /> with `True` draws grid lines on both axes, 12
vertical and 9 horizontal ones (0 to 800); matplotlib's default is no grid at all (`axes.grid` is `False`).
The frame is matplotlib's own: an Axes has four spines, all visible.

<PythonPanel code={examples.cluttered} />

And the decluttered chart in all four libraries. Each library starts from different defaults, so each
needs other steps:

- **matplotlib**: one `ax.bar` call, one colour. <DocLink lib="matplotlib" api="axes.Axes.bar_label" />
  writes the counts on the bars. `ax.spines` (<DocLink lib="matplotlib" api="spines#Spine" />) holds the
  four frame lines; three of them go with `set_visible(False)`, and so does the whole y axis.
  `tick_params(length=0)` keeps the net names but drops their tick marks.
- **seaborn**: <DocLink lib="seaborn" api="barplot" /> with one `color`. Then
  `sns.despine` (<DocLink lib="seaborn" api="despine" />) removes the top and right spines (and with `left=True` the
  left one too). The rest is the same matplotlib calls on the Axes it returns.
- **plotly**: the default template draws a grey-blue plot area (`#E5ECF6`) with white grid lines.
  The `simple_white` template draws no grid and a plain line along each axis. In <DocLink lib="plotly" api="express.bar" />,
  `text="count"` puts the counts on the bars, and `update_yaxes(visible=False)`
  hides the y axis.
- **Altair**: Vega-Lite frames the view in light grey (`#ddd`) and draws a grid on the quantitative axis
  only. `axis=None` on y removes that axis with its grid, `configure_view(stroke=None)` the frame. The
  counts are a second layer, a <DocLink lib="altair" guide="marks/text" label="mark_text" /> on top of the bars
  (<DocLink lib="altair" guide="compound_charts" />).

<LibraryPanels code={examples.libraries} />

The title now states the finding, as in the module before: decluttering and a finding title go together.
Once nothing else competes for attention, the title tells your reader where to look.

<TryThis>

- In the cluttered code, write `ax.grid(True, axis="y")`: the 12 vertical lines go, the 9 horizontal ones
  stay. If your reader needs to read values off the axis, this is the grid to keep.
- In the decluttered matplotlib code, delete `color="#1f77b4"`. Nothing changes: one `ax.bar` call gets one
  colour, the first of the cycle, which is this blue. The ten colours came from the loop, not from
  matplotlib.
- Delete `template="simple_white"` in the plotly code: the grey-blue background and its white grid come back.
- Delete `.configure_view(stroke=None)` in the Altair code and look for the thin grey frame round the bars.

</TryThis>

**Takeaway:** for every element of a chart, ask what your reader would lose without it. Remove legends that
repeat an axis, colours that mean nothing, frames and grids nobody reads off, and an axis whose numbers can
sit on the marks. Then the data and the title are what your reader sees first.
