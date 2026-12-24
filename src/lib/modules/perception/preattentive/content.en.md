<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Some differences you see before you start looking. One orange dot among blue ones catches your eye at
once, wherever it is and however many blue dots surround it. Your visual system finds it in parallel,
across the whole picture, in a fraction of a second. Such differences are called **preattentive**. Colour
hue is one, and so are size, orientation, motion and, to a lesser degree, simple shape.

That stops working when the thing you look for is defined by **two features together**. In 1980 Anne
Treisman and Garry Gelade showed people displays in which the target was, say, the only orange triangle
among orange circles and blue triangles. Every other item now shares one feature with the target, so
nothing pops out, and people had to check the items more or less one by one. Each extra item added
time. For targets that differed in a single feature the time hardly changed with the number of items.

For a chart this means: whatever the reader should spot at once needs its own feature, one that nothing
else on the chart has.

## Your turn: find the redstart

Each dot is a bird in a net, and one of them is a redstart among robins. Choose how the redstart
differs, press **Start** and click the quarter of the chart where you see it (or move to the quarter
with Tab and press Enter). Answer a few displays with 10 birds and a few with 60, first for colour,
then for colour + shape. The table keeps your median time per answer and how much each extra bird adds.

<Lesson />

With colour alone, 60 birds take about as long as 10: the orange dot pops out, and the time per extra
bird stays close to zero. With colour + shape the redstart is the only orange _triangle_, and both the
orange circles and the blue triangles look half right. You have to look at them, and with 60 birds you
need noticeably longer than with 10. Shape alone usually sits in between: a triangle among circles can
be found quickly, but less reliably than a colour.

One caveat: in the colour trial colour is the only signal, on purpose. If you see blue and orange as
similar, that trial is hard for you, which is the problem chapter 3 deals with.

## The library draws it

Here are the 618 robins and redstarts of chapter 1, wing against mass, three times, drawn with
matplotlib's <DocLink lib="matplotlib" api="axes.Axes.scatter" /> into three Axes
from <DocLink lib="matplotlib" api="pyplot.subplots" />. The robins are always blue circles
(`"tab:blue"`, matplotlib's default blue). The redstarts are drawn on top of them and differ by colour
(`"tab:orange"`), by shape (marker `"^"`, a triangle) or by both. The
names of all markers are in the <DocLink lib="matplotlib" guide="gallery/lines_bars_and_markers/marker_reference" label="marker reference" />.

<PythonPanel code={examples.search} />

In the left panel you see at once where the redstarts are: a cloud to the right of the robins (longer
wings) and lower down (lighter). In the middle panel you need a closer look. The 81 triangles are the
same blue as the 537 circles, and where the two clouds overlap they blend in. In the right panel the
colour does the popping out, and the shape makes sure the chart still works without colour: printed in
black and white, or for a reader who can't tell the two colours apart. Two features for the same
column is called a **redundant encoding**.

## Colour and shape, in four libraries

Here is that redundant encoding, colour and shape for the species, in all four libraries: matplotlib
with one `scatter` call per species and a `marker` each,
seaborn's <DocLink lib="seaborn" api="scatterplot" /> with `hue` and `style` on the same column,
plotly's <DocLink lib="plotly" api="express.scatter" /> with `color` and `symbol`
(<DocLink lib="plotly" guide="marker-style" />), and Altair with a `color` and
a <DocLink lib="altair" api="channels/Shape" label="shape" /> channel. Each library has its own order
of default shapes, so the code states them, as you would state colours: REDST gets the circle and
ROBIN the triangle, the species in alphabetical order. seaborn, plotly and Altair then show one legend
for both features, because they encode the same column.

<LibraryPanels code={examples.redundant} />

<TryThis>

- In the lesson, run colour + shape with 10 birds and with 60, a few displays each. Then do the same for
  colour alone. Compare the column "per extra bird": close to zero for colour, clearly above zero for
  colour + shape.
- In the first Python panel, make the redstarts bigger: add `s=80` to the second `scatter` call. The
  default size is `s=36` (in points², the square of the default marker size of 6). Size pops out too, and
  now the middle panel works much better.
- In the seaborn panel, delete the `markers` argument. seaborn picks its own markers: ROBIN becomes a circle
  and REDST an X, in the order the species first appear in the data. Without `symbol_map` plotly gives
  ROBIN a circle and REDST a diamond. In Altair, write `shape="species:N"` without the scale: REDST gets a
  circle and ROBIN a square, in alphabetical order.
- In the matplotlib panel, delete `, marker=markers[name]`: every bird is a circle again (the default
  `"o"`), and only colour tells the species apart.

</TryThis>

**Takeaway:** give what the reader should find at once a feature of its own, usually a colour, that
nothing else on the chart shares. A target that differs only by a combination of features doesn't pop
out, and the reader has to search for it. If colour carries a group, add a second feature such as
shape, so the chart still reads without colour.
