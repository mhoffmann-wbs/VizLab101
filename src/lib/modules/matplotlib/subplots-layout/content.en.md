<script>
	import Lesson from './Lesson.svelte';
	import Ratios from './Ratios.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

A figure with several Axes needs two decisions. The first is the **grid**: how many rows and
columns, and which panel goes where. <DocLink lib="matplotlib" api="pyplot.subplots" /> gives you a
regular grid, <DocLink lib="matplotlib" api="pyplot.subplot_mosaic" /> a grid of named panels where a
panel can span several cells. The second is the **layout**: how the figure's space is shared out
between the Axes and the text around them.

That text is the catch. Without a layout engine, matplotlib places the grid at fixed fractions of
the figure: the Axes start 12.5 % in from the left and 11 % up from the bottom, and they end at
90 % across and 88 % up. Between neighbours there is 0.2 of an average Axes' width or height
(`wspace` and `hspace`). The text around each Axes is sized in points (tick labels, axis labels,
title). The fractions don't know the text is there. A layout engine measures the text first and
then places the Axes.

## Your turn: four panels on one figure

A dashboard of the season at Skerryholm: captures per month, the wing lengths of all 4,499 birds,
captures per net and captures per hour of the day. Each panel has a title and two axis labels. The
sketch is drawn to scale in points, so the text keeps its size when you change the figure's width.
Shaded: the room each Axes' text takes up. Hatched: where text runs into other text or off the
figure.

<Lesson />

- **No engine, 8 × 6 in:** the rows are 30.2 pt apart. The upper panels' x axis (tick labels and
  label) needs 31.2 pt below the Axes, the lower panels' title 16.1 pt above. So 17 pt of text
  overlap: each lower title lies on the x label above it. The columns just fit: 40.6 pt of space,
  and the y axis of the right panels needs 40.1 pt.
- **Move the slider:** the fractions grow with the figure, the text doesn't. The columns fit from
  8 in wide, or from 8.5 in with the season across the top: there the net panel's y axis, with
  labels like "N01", needs 41.3 pt. The rows overlap at every width on the slider; at 0.07 of the
  figure's height they would need a figure 9.4 in tall. At 5 in the season panel's y label leaves the
  figure on the left, and the bottom x labels leave it at the bottom.
- **Constrained:** each column gets the widest y axis in it plus a pad of 3 pt, each row the
  tallest title and x axis plus the pads, and the Axes share what is left. Nothing overlaps at any
  width. At 8 in the Axes cover 62 % of the figure instead of 49 %, because the fixed fractions leave
  space unused at the edges. At 5 in it is the other way round (44 %): the Axes give up room for
  the text.
- **Season across the top:** in the mosaic, the name `"season"` fills both cells of the first row,
  so that Axes spans two columns. Constrained layout lines up its left edge with the wing panel's
  and its right edge with the net panel's.

At 8.5 in and up with constrained layout, and 9.5 in without, the wing axis gets a tick at 160,
near its right end, and the label "160" sticks out 9 pt past the Axes. Constrained layout makes
room for that as well: the right margin grows by the same amount.

## The library draws it

The dashboard without a layout engine. `plt.subplot_mosaic` takes the grid as a list of rows of
names and returns the Figure and a dict of Axes: `axd["season"]` is the panel named
`"season"`. The season panel is drawn with <DocLink lib="matplotlib" api="axes.Axes.plot" />, the
wing panel with <DocLink lib="matplotlib" api="axes.Axes.hist" />, the net panel
with <DocLink lib="matplotlib" api="axes.Axes.barh" /> and the hour panel
with <DocLink lib="matplotlib" api="axes.Axes.bar" />. Each time, <DocLink lib="matplotlib" api="axes.Axes.set" />
sets the title and both labels in one call. After the layout,
which <DocLink lib="matplotlib" api="figure.Figure.draw_without_rendering" /> runs without drawing
anything, the code prints where each Axes ended up
(<DocLink lib="matplotlib" api="axes.Axes.get_position" />, as fractions of the figure). Then it
checks whether the net panel's title reaches up into the season panel's x label, comparing the
boxes <DocLink lib="matplotlib" api="artist.Artist.get_window_extent" /> gives for both.

<PythonPanel code={examples.none} />

The Axes at the default fractions: 0.125 to 0.477 across and 0.53 to 0.88 up for the season panel.
And the title runs into the x label: `True`. In the sketch that is 17 pt of overlap.

The same figure with one more argument, `layout="constrained"`
(<DocLink lib="matplotlib" guide="users/explain/axes/constrainedlayout_guide" />):

<PythonPanel code={examples.constrained} />

The Axes move out towards the figure's edges, 0.086 to 0.500 across for the season panel, and the
check says `False`. Title and x label are now 6 pt apart: one pad of 3 pt below the upper panel's
text and one above the lower panel's. (matplotlib in the browser measures text a little
differently from an installed matplotlib, so with constrained layout a position can differ in the
third decimal, 0.959 instead of 0.956.) `fig.tight_layout()`, which earlier modules call (<DocLink lib="matplotlib" api="figure.Figure.tight_layout" />),
also makes room for the text, but only once, when you call it. Constrained layout runs every time
the figure is drawn, and it handles spans and colour bars as well.

`plt.subplots(2, 2)` and `plt.subplot_mosaic` make the same kind of grid. The first hands back the
Axes as a 2 × 2 NumPy array, so you reach a panel by row and column. The second hands back a dict,
so you reach it by name. Each Axes knows the cells it covers
(<DocLink lib="matplotlib" api="axes.Axes.get_subplotspec" />). The mosaic's season panel covers row 0
and columns 0 and 1:

<PythonPanel code={examples.grid} />

matplotlib's guides <DocLink lib="matplotlib" guide="users/explain/axes/arranging_axes" />
and <DocLink lib="matplotlib" guide="users/explain/axes/mosaic" /> show more grids: unequal rows and
columns, panels nested in panels, empty cells.

<TryThis>

- In the first snippet, add `fig.subplots_adjust(hspace=0.5)` on the line after the
  `subplot_mosaic` call (<DocLink lib="matplotlib" api="figure.Figure.subplots_adjust" />). The rows
  move apart, the season panel now starts at 0.572 up, and the check turns `False`. That is the
  manual fix: you
  pick the fraction yourself, and it holds only for this size and this text.
- Change `figsize=(8, 6)` to `figsize=(5, 3.75)` in both snippets. Without an engine the printed
  positions don't change: the grid keeps its fractions, the text keeps its size, and the overlap
  grows (28 pt in the sketch at 5 in). With constrained layout the check stays `False`, and the
  Axes get smaller instead.
- In the second snippet, add `width_ratios=[2, 1],` below `layout="constrained",`. The left column's
  Axes are now twice as wide as the right column's: the season panel runs from 0.086 to 0.638.

</TryThis>

## Panels of different sizes

A grid doesn't have to be even. The season at Skerryholm is one story in two parts: the captures per
day, which is what you want to read, and the wind of the same days, which explains the gaps. The
first deserves most of the figure and the second a strip below it. Both share the same dates, so they
should share the same x axis, and a date axis needs its tick labels once, not twice.

Three arguments of <DocLink lib="matplotlib" api="pyplot.subplots" /> do this. `height_ratios=[3, 1]`
makes the first row three times as tall as the second. `sharex=True` gives both panels the same x
axis: one range, and the tick labels only on the bottom panel.
And <DocLink lib="matplotlib" api="figure.Figure.supxlabel" /> writes one x label for the whole figure,
centred under both panels, where `set_xlabel` would label only one.

A colour bar is a third Axes, taken from the room of the panel it belongs to
(<DocLink lib="matplotlib" api="figure.Figure.colorbar" />). Here it shows the temperature of each day's
wind dot.

## Your turn: change the ratio, share the axis

Pick a height ratio, switch `sharex` and the colour bar on and off, and read the sizes of the two
Axes. The figure is 8 × 6 in, laid out by constrained layout.

<Ratios />

- **Ratio:** `height_ratios` sets the heights of the Axes, not of the rows with their text: at 3 : 1
  the Axes are 3.77 in and 1.26 in tall, exactly 3 : 1. Constrained layout makes room for the text on
  top of that, so the upper panel's title and the lower panel's tick labels cost no height in the
  ratio.
- **sharex:** the upper panel loses its 8 tick labels (`2026-04` to `2026-11`) and the figure gives
  their room to the panels: at 3 : 1 the upper Axes grows from 3.65 in to 3.77 in. Both panels
  keep the same width and the same x range, so a given day sits at the same x in both.
- **Colour bar:** it takes its room from the width of both panels, not only from the lower one: at
  3 : 1 the Axes are 6.49 in wide with a colour bar, 7.36 in without. The two panels stay lined up.
  The bar is as long as its panel and a twentieth as wide (`aspect=20`), so on a short panel it
  gets thin: 9.0 pt at 1 : 1, 4.5 pt at 3 : 1, 3.6 pt at 4 : 1.

## The library draws it

Here <DocLink lib="matplotlib" api="pyplot.subplots" /> returns the Axes as `(top, bottom)`, so the code
unpacks them by name. The panels are drawn with <DocLink lib="matplotlib" api="axes.Axes.bar" />
and <DocLink lib="matplotlib" api="axes.Axes.scatter" />, the colour bar
is <DocLink lib="matplotlib" api="figure.Figure.colorbar" /> with `ax=bottom`. After the layout the code
prints where each Axes ended up and how many x tick labels it shows.

<PythonPanel code={examples.ratios} />

The upper Axes runs from 0.328 to 0.956 up, the lower from 0.090 to 0.300: 0.628 and 0.209 of the
figure, 3 : 1. The upper panel shows no x tick labels, the lower 8, and both end at 0.886 across: the
colour bar took the rest. (Pyodide measures text a little differently from an installed matplotlib,
so with constrained layout a position can differ in the third decimal.)

`plt.subplots(…, height_ratios=…)` is shorthand. Underneath is
a <DocLink lib="matplotlib" api="gridspec.GridSpec" />, the grid the Axes are cut from, and you can
build it yourself with <DocLink lib="matplotlib" api="figure.Figure.add_gridspec" /> when the panels
come one at a time (<DocLink lib="matplotlib" api="figure.Figure.add_subplot" />), and when they need
more than `plt.subplots` offers, such as a panel spanning two cells. The same figure from a
GridSpec; `sharex=top` links the x axes and `tick_params(labelbottom=False)` hides the upper labels,
which `plt.subplots(sharex=True)` did for you:

<PythonPanel code={examples.gridspec} />

The printed positions are the same as above, to the last digit.

<TryThis>

- Change `height_ratios=[3, 1]` to `[1, 1]`. Two panels of the same height: each is 0.419 of the
  figure tall, the upper one starting at 0.537 up.
- Change `sharex=True` to `sharex=False`. The upper panel shows its 8 tick labels again and shrinks:
  it now starts at 0.347 up instead of 0.328, and the bottom panel is 0.203 tall instead of 0.209.
  The printed count for the top is 8.
- Change `layout="constrained"` to `layout="tight"` (<DocLink lib="matplotlib" api="figure.Figure.tight_layout" />).
  It makes room for the text, but it doesn't know that the colour bar belongs to the lower panel
  only: the upper Axes ends at 0.981 across, the lower at 0.803. The two date axes no longer line up.
  Also change `ax=bottom` to `ax=[top, bottom]` and a colour bar spans both panels. Now the panels line
  up again, but matplotlib warns: `UserWarning: This figure includes Axes that are not compatible with
tight_layout, so results might be incorrect.`
- Add `aspect=8` to `fig.colorbar(…)`. The colour bar is an eighth as wide as it is long instead of a
  twentieth, and both panels end at 0.874 instead of 0.886.

</TryThis>

**Takeaway:** a grid of Axes comes from `plt.subplots` (by position) or `plt.subplot_mosaic` (by
name, with spans). Without a layout engine the grid sits at fixed fractions of the figure, and the
text around the Axes, sized in points, can run into its neighbours or off the figure, more so the
smaller the figure. Pass `layout="constrained"` and matplotlib makes room for the text before it
places the Axes. Two panels of different
heights come from `height_ratios` (the heights of the Axes themselves), `sharex=True` keeps the tick
labels to the bottom panel and gives their room to the data, `fig.supxlabel` labels the whole figure
once, and constrained layout places a colour bar without moving the panels out of line, which
`tight_layout` can't promise.
