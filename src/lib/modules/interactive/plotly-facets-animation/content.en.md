<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

How does the season change from month to month? In px, one more argument answers that in two ways.
`facet_col="month"` puts each month into a panel of its own, all in one figure: small multiples,
as in the chapter on the grammar of graphics. `animation_frame="month"` gives the figure one
**frame** per month instead, with a slider and a play button, and shows them one after another.
Both look like the same idea, but plotly builds them very differently, and the difference decides
what you get to see.

## Your turn: where are the long-distance migrants?

All 4,499 captures, wing against mass, coloured by migration strategy, with the month taken
from `caught_at`. Look at the panels first, then switch to the animation and play it. Follow the
green long-distance migrants: 1,523 of them were caught between April and November.

<Lesson />

- **`facet_col="month"`:** nine panels on shared axes, March top left (`facet_col_wrap=3` starts a
  new row after three). px makes one trace per strategy and month that has birds: 25, because March
  has no long-distance bird and July no short-distance one. Only the first trace of each strategy
  goes into the legend, so it has all three. The long-distance migrants arrive in April, peak in
  August with 601 birds and are nearly gone in November.
- **`animation_frame="month"`:** px builds one frame per month, each with one trace per strategy
  _that month has_. The figure itself, `fig.data`, is the first frame: March, with short-distance
  and resident only. When plotly.js plays a frame, it hands the frame's first trace to the figure's
  first trace, the second to the second, and has nowhere to put a third. So from April on, the
  long-distance migrants are dropped in every frame but July's. The legend never mentions them.
- **July:** no short-distance bird, so the frame's first trace is the residents and its second the
  long-distance migrants. The figure's two traces take their points and their colours, red and
  green, while the legend still says short-distance and resident. The only long-distance birds the
  animation ever shows are July's 44, in a colour the legend doesn't explain.
- **The axes:** px sets no range, so plotly.js fits the axes to the first frame and keeps them.
  March's birds reach 135 mm and 112.6 g. In October 59 birds lie beyond that: 39 fieldfares and 7 blackbirds
  above, 9 goldcrests and 4 wrens below, at the edge of the plot or off it. `range_x=[0, 160], range_y=[0, 200]` holds the whole
  season.
- **A row for every month and strategy:** if each month has a row for each strategy (an empty one
  where none was caught), every frame has the same three traces in the same order. The legend gets
  all three, and each colour stays with its strategy.

The panels needed none of that: every month is on screen at once, and you compare them with your
eyes rather than your memory. An animation is good at showing that something moves. To compare
months, small multiples usually do better.

## The library draws it

The lesson's panel runs the code for each choice. This script prints what the animation is made of:
the traces in `fig.data`, then each frame with its traces and their sizes. The run draws the
figure too; press play and watch the legend.

<PythonPanel code={examples.frames} />

`fig.data` has two traces; nine frames follow, seven of them with a third. The guide <DocLink lib="plotly" guide="animations" /> advises setting `range_x` and `range_y`. The guide <DocLink lib="plotly" guide="facet-plots" /> shows the other facet options.

To fill the gaps, the lesson's code builds every pair of month and strategy
with <DocLink lib="pandas" api="MultiIndex.from_product" />, turns it into a DataFrame
with <DocLink lib="pandas" api="MultiIndex.to_frame" /> and merges the captures into it
with <DocLink lib="pandas" api="DataFrame.merge" /> (`how="left"`). A pair without birds keeps one
row whose wing and mass are NaN, which plotly draws as nothing.

<TryThis>

- In the script above, add `category_orders={"strategy": ["long-distance", "resident", "short-distance"]}`
  to the `px.scatter` call. The traces change their order, but March still has two of them, and
  the long-distance migrants still have nowhere to go.
- In the lesson, pick `facet_col="month"` and change `facet_col_wrap=3` to `facet_col_wrap=5`
  in the panel: two rows, March to July on top.
- With `facet_col="month"`, add `fig.update_yaxes(matches=None)` before the
  last line. Then <DocLink lib="plotly" api="graph_objects.Figure#update_yaxes" /> unshares the y axes, and each
  panel fits its own birds. June's heaviest bird weighs 26.7 g, so its panel ends near there,
  and its small birds reach as high as October's thrushes: read the tick labels before the heights.

</TryThis>

**Takeaway:** `facet_col` draws every level side by side on shared axes, and `animation_frame` shows
them one at a time. px builds the animation from its first frame: a level missing there is missing
from the whole animation, and the axes fit the first frame unless you pass `range_x` and `range_y`.
Give every frame every level, fix the ranges, and ask first whether panels would show it better.
