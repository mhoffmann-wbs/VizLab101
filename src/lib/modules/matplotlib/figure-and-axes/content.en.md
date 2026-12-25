<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Every matplotlib chart, and every seaborn chart (seaborn draws with matplotlib), is built from the
same objects. The **Figure** is the page: it has a size in inches and a resolution in dots per inch
(dpi). The **Axes** is a plot on that page: a rectangle with an x and a y axis, the data drawn
inside it, a title above. A Figure can hold one Axes or many. Note the name: one Axes is one plot,
and its two axes are `ax.xaxis` and `ax.yaxis`.

Everything you see in the picture is an **artist**: the Figure, the Axes, each axis with its ticks
and labels, the four lines around the plot (the **spines**), each line of data, the legend, every
piece of text. Each artist is a Python object you can reach from `fig` or `ax`, read and change.
The matplotlib guides draw the parts on one picture
(<DocLink lib="matplotlib" guide="gallery/showcase/anatomy" />, and the section "Parts of a Figure"
in the <DocLink lib="matplotlib" guide="users/explain/quick_start" />).

Three units are at work in one figure, and knowing which part uses which explains most layout
surprises:

- **Fractions of the figure:** where the Axes sits. By default it starts 12.5 % from the left and
  11 % from the bottom, and fills 77.5 % of the width and 77 % of the height.
- **Points** (1/72 inch): text, tick lengths, line widths, the legend. Text is 10 pt, the title
  12 pt, whatever the size of the figure.
- **Pixels:** only at the very end, when the figure becomes an image: inches × dpi.

## Your turn: one figure, three units

The figure shows the captures per month of the three migration strategies (as in
the facets module). The sketch is drawn to scale: a wider figure is a wider sketch. Change the
figure's width and height, change the dpi, and pick a part to see what it is called in Python.

<Lesson />

- **The default, 6.4 × 4.8 in at 100 dpi:** 640 × 480 pixels. The Axes is 4.96 × 3.70 in. The
  ticks: 9 on x, 8 on y. The legend takes 7 % of the Axes.
- **Change the dpi:** nothing in the sketch moves. The figure has the same size in inches and the
  text the same size in points, so the picture is the same, with more or fewer pixels. At 100 dpi
  10 pt text is 13.9 pixels high, at 200 dpi twice that.
- **Make the figure smaller:** the Axes shrinks with it, since it is a fraction of the figure. The
  text doesn't, since it is in points. matplotlib puts fewer ticks on a shorter axis, as many as
  its tick labels have room for: at 3.2 × 2.4 in there are 4 on x and 6 on y, and the legend now
  covers 29 % of the Axes.
- **Narrower than 5.2 in, lower than 4.0 in:** the margins are fractions too, and they get thinner
  than the text that has to fit in them. From the Axes' left edge to the y label's left edge is
  46 pt (tick, tick labels, the label), and 12.5 % of a 5.14 in figure is just that. Below it, the y
  label lies partly outside the figure and is cut off when the figure is saved. The x label does the
  same below 3.91 in. The fix is a layout that measures the text: the module on subplots and layout.

## The library draws it

The snippet builds the same figure with matplotlib's defaults written out:
`figsize=(6.4, 4.8), dpi=100` in <DocLink lib="matplotlib" api="pyplot.subplots" />. One call
of <DocLink lib="matplotlib" api="axes.Axes.plot" /> per strategy draws a line, and the text comes
from <DocLink lib="matplotlib" api="axes.Axes.set_title" />, <DocLink lib="matplotlib" api="axes.Axes.set_xlabel" />,
as well as <DocLink lib="matplotlib" api="axes.Axes.set_ylabel" /> and <DocLink lib="matplotlib" api="axes.Axes.legend" />. After that the snippet asks the objects
what they are. The call <DocLink lib="matplotlib" api="figure.Figure.draw_without_rendering" /> lays
the text out first, because only then does each artist know its size.

<PythonPanel code={examples.anatomy} />

The printout:

- The size from <DocLink lib="matplotlib" api="figure.Figure.get_size_inches" /> and `fig.dpi`:
  6.4 × 4.8 in at 100 dpi, 640 × 480 px.
- The place from <DocLink lib="matplotlib" api="axes.Axes.get_position" />: the Axes in fractions
  of the figure, 0.125, 0.110, 0.775, 0.770.
- The artists in the Axes, from <DocLink lib="matplotlib" api="axes.Axes.get_children" />. Three
  `Line2D` (one per `plot` call, also in `ax.lines`), four `Spine`, the `XAxis` and `YAxis`, the
  `Legend`, and a `Rectangle`: the Axes' background, `ax.patch`. The three `Text` artists are
  three title slots: `ax.title` in the centre, and one on the left and one on the right, both
  empty (`set_title` takes `loc="left"` or `"right"`).
- The ticks from <DocLink lib="matplotlib" api="axes.Axes.get_xticks" /> that lie within
  the limits from <DocLink lib="matplotlib" api="axes.Axes.get_xlim" />: the 9 of the lesson.
- Whether the y label lies inside the figure: its box in pixels comes
  from <DocLink lib="matplotlib" api="artist.Artist.get_window_extent" />, and its left edge
  (`x0`) is at or right of the figure's left edge, 0.

The picture in the panel isn't 640 × 480 pixels. The panel saves every figure at 110 dpi and trims
it to what is drawn (`bbox_inches="tight"`): the white border goes, and a label past the edge
isn't cut off, because the picture grows to include it. The module on saving looks at both. For
more on the two objects, see <DocLink lib="matplotlib" guide="users/explain/figure/figure_intro" />
and <DocLink lib="matplotlib" guide="users/explain/artists/artist_intro" />.

<TryThis>

- Change the size to `figsize=(3.2, 2.4)`. The printout gives 320 × 240 px, the Axes the same
  fractions, 4 x ticks (4, 6, 8, 10), and `False` for the y label: its left edge lies past the figure's
  left edge. The panel still shows the label, because it trims to what is drawn. A plain `savefig` would
  cut it off.
- Change `dpi=100` to `dpi=200`. The pixels double to 1280 × 960, while the Axes' fractions and the
  ticks stay the same, and so does the y label: inside. The panel's picture doesn't change at all,
  because it saves at its own 110 dpi.
- Hide two spines: add `ax.spines[["top", "right"]].set_visible(False)` before the
  `draw_without_rendering` line (see <DocLink lib="matplotlib" api="artist.Artist.set_visible" />
  and <DocLink lib="matplotlib" guide="gallery/spines/spines" />). The top and right lines go from the
  picture, but the printout still counts four `Spine`. An artist you hide is still there.

</TryThis>

**Takeaway:** a matplotlib figure is a tree of objects: the Figure holds Axes, each Axes holds its
axes, spines, lines, text and legend, and every one of them is an artist you can reach and change.
The Axes is placed in fractions of the figure, the text is sized in points, and pixels only appear
when the figure is saved: so a smaller figure keeps its text size and loses room, and a higher dpi
gives more pixels for the same picture.
