<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

A figure leaves matplotlib as a file: <DocLink lib="matplotlib" api="figure.Figure.savefig" />
writes it, and the file's extension picks the format. A **PNG** is a grid of pixels, as many as the
figure's size in inches times the **dpi** (dots per inch) you save it at. An **SVG** or **PDF** is a
**vector** file: lines and letters stored as shapes, drawn sharp at any size, so the dpi doesn't
change them.

The figure you see and the file you save are two renderings, and they can differ. This panel draws
every figure with `bbox_inches="tight"`, as Jupyter does: it crops to whatever was drawn, even past the
figure's edge. `savefig` doesn't, unless you ask. Anything you placed outside the figure, such as a
legend to the right of the Axes, is on screen but not in the file.

## Your turn: save the season's figure

The observatory's report wants the captures per month of the three strategies as a file, 6.4 × 3.6 in,
with the legend to the right of the Axes so it covers no line. Save it three ways, at four dpi, in
three formats. The dashed outline is the file's edge, and anything outside it is dimmed: it isn't in
the file. The square on the short-distance line is the quarter inch the magnifier shows.

<Lesson />

- **As it is:** the file is the figure, 6.4 × 3.6 in, 640 × 360 px at 100 dpi. The legend
  starts at 5.93 in and ends at 7.42 in, and the file ends at 6.4. A third of the legend makes it in:
  its frame and the three line samples, but not one readable name. The panel above the file shows
  the whole legend, because it crops "tight".
- **`bbox_inches="tight"`:** `savefig` measures everything drawn, adds `pad_inches` (0.1 in) on each
  side and saves that box: 7.47 × 3.43 in, 746 × 343 px. The legend is whole, but the file is wider
  and lower than the figsize you set, and the text in it is smaller than you planned once the file is
  scaled to fit the 6.4 in column.
- **`layout="constrained"`:** the figure makes room for the legend itself, before anything is saved.
  The Axes shrinks from 4.96 to 4.03 in wide, the legend ends at 6.36 in, and the file is 6.4 × 3.6 in
  as asked. The guide <DocLink lib="matplotlib" guide="users/explain/axes/constrainedlayout_guide" />
  shows what else it makes room for.

The dpi changes only the pixels. Text and lines are sized in points (1/72 in), so the 1.5 pt line
is 1.5 px wide at 72 dpi and 6.25 px at 300: the same picture, on a finer grid, in a larger file
(about 21 KB at 72 dpi, 118 KB at 300; the browser's build of matplotlib writes its PNGs up to a
sixth larger). An SVG or PDF has no grid: it is 460.8 × 259.2 points, 72 to
the inch, at every dpi.

## The library draws it

The figure saved as it is, and what matplotlib can tell you about the file.
Its <DocLink lib="matplotlib" api="pyplot.imread" /> reads the PNG back as an array of rows × columns × 4 (red, green, blue, alpha). The legend's box comes
from <DocLink lib="matplotlib" api="axes.Axes.get_legend" />
and <DocLink lib="matplotlib" api="artist.Artist.get_window_extent" /> in pixels at the figure's 100 dpi,
and <DocLink lib="matplotlib" api="figure.Figure.get_tightbbox" /> gives the box round everything
drawn, in inches: the one `bbox_inches="tight"` saves. Below the figure, the panel shows
`captures.png` as it is on disk.

<PythonPanel code={examples.sizes} />

640 × 360 px, so 6.4 × 3.6 in at 100 dpi. The legend runs from 593 to 742 px, past the file's last
column at 640, and everything drawn reaches 7.42 in. The figure above shows the whole legend; the
file below doesn't.

`fig.savefig` saves the figure you name. <DocLink lib="matplotlib" api="pyplot.savefig" /> saves
pyplot's current figure, and after the figure is closed there is none, so pyplot makes a new, empty
one and saves that. Closing is what happens to a figure in a script when you close the window
`plt.show()` opened, and in Jupyter at the end of the cell. The script below closes the figure
with <DocLink lib="matplotlib" api="pyplot.close" /> and then saves both ways.

<PythonPanel code={examples.closed} />

`pyplot.png` is 640 × 480 px, matplotlib's default figsize, and its darkest pixel is white (1.00):
an empty figure. `fig.png` has the chart. The empty figure appears in the panel too: pyplot made it.

<TryThis>

- In the first script, add `bbox_inches="tight"` to `fig.savefig`. The file is now 746 × 343 px.
  Add `pad_inches=0` as well: 726 × 323 px, cropped right up to the outermost pixel drawn.
- Save with `dpi=300` instead: 1920 × 1080 px. The second line still says 100 dpi: the dpi you
  give `savefig` is for the file, and the figure keeps its own.
- Add `transparent=True` to `fig.savefig` and `print(plt.imread("captures.png")[0, 0])` at the end.
  The corner pixel is `[1. 1. 1. 0.]`: white, but with an alpha of 0, so the background of the figure
  (and of the Axes) lets through whatever is underneath, such as a slide's colour.

</TryThis>

**Takeaway:** the panel and Jupyter crop every figure tight, but `savefig` saves the figure's own
size unless you tell it otherwise. Make room for what sits outside the Axes with
`layout="constrained"`, so the file keeps the size you planned, or crop with `bbox_inches="tight"`
and accept a different size. Save with `fig.savefig`, not `plt.savefig`, and before `plt.show()`.
Pick PNG at a known dpi for screens and slides, SVG or PDF where the picture must stay sharp at any
size, and open the file you wrote before you send it.
