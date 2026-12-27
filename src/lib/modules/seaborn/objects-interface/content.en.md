<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

The seaborn functions so far each draw one kind of chart: `scatterplot` points, `regplot` points with
a line. To put a line through the means over the points, you call two functions on one Axes and keep
their colours in step yourself. seaborn's newer interface, `seaborn.objects`, is the grammar of
graphics from chapter 4 instead: you describe the chart, and it draws it.

- The class <DocLink lib="seaborn" api="objects.Plot" /> holds the data and the variables: `x`, `y`, `color` and
  more.
- Each call of <DocLink lib="seaborn" api="objects.Plot.add" /> adds a **layer**: a **mark** (what to
  draw: `so.Dots()`, `so.Line()`, `so.Bar()` …), optionally a **stat** (what to compute first:
  `so.Agg()`, `so.PolyFit()` …) and a **move** (how to shift the marks: `so.Jitter()`, `so.Dodge()` …).
- A variable in `Plot()` is inherited by every layer, and a variable in one `.add()` belongs to that
  layer only.

You import it as `import seaborn.objects as so`. The tutorial is the
page <DocLink lib="seaborn" guide="tutorial/objects_interface" />.

## Your turn: build the chart layer by layer

The 323 blackcaps again, wing against mass. Add the
mark <DocLink lib="seaborn" api="objects.Dots" /> for the birds,
a <DocLink lib="seaborn" api="objects.Jitter" /> to move them,
a <DocLink lib="seaborn" api="objects.Line" /> through the mean of each wing length
(<DocLink lib="seaborn" api="objects.Agg" />) or through a fitted curve
(<DocLink lib="seaborn" api="objects.PolyFit" />), and choose where `color="sex"` goes. The table
lists the layers and the rows each one hands to its mark. The drawing uses seaborn.objects' own
theme, grey Axes with a white grid, which it applies to every figure it makes without touching
matplotlib's settings.

<Lesson />

- **No layer:** `so.Plot(blackcaps, x="wing_mm", y="mass_g")` alone draws empty axes from 0 to 1.
  Until a layer adds a mark, a Plot only describes a chart.
- **`so.Dots()`:** 323 birds in 12 columns, because wings are measured to the whole millimetre. 116
  birds sit exactly on top of another bird, up to 8 on one spot. `Dots` is made for many points:
  faint rings that get darker where they overlap, but 8 birds on one spot still look like a few.
- **`so.Jitter()`** shifts each dot along x by a random amount and leaves y alone. The default moves
  it by at most ±0.08 mm (0.2 of the width a mark gets), which is about one dot. `so.Jitter(x=.5)`
  moves by up to ±0.25 mm, and the columns open into bands. The offsets are random, so every time
  seaborn plots, the dots land somewhere else.
- **`so.Line(), so.Agg()`:** the stat runs before the mark, and the Line gets 12 rows, one mean per
  wing length. Without dots, the y axis fits those means alone (15.47–22.68 g), and the spread of the
  birds (15.8–23.8 g) is gone from the picture.
- **`so.PolyFit()` fits a parabola** (`order=2` is its default), not the straight line `regplot`
  draws. It runs from 17.59 g at 69 mm to 22.30 g at 80 mm. Write `so.PolyFit(order=1)` for a
  straight line, 0.42 g per mm.
- **`color="sex"` in `Plot()`:** every layer inherits it, so every stat runs once per sex. Agg hands
  over 21 rows instead of 12, and the two lines of means lie almost on top of each other (at 75 mm,
  19.66 g for the males and 19.72 g for the females). The males are heavier overall (19.75 against
  19.41 g) only because their wings are longer (74.9 against 73.9 mm). Each PolyFit covers only its
  own birds: the females' parabola stops at 78 mm and bends up to 21.97 g, pulled there by four heavy
  birds.
- **`color="sex"` in the Dots layer:** only the dots split. The lines still summarise all 323 birds,
  and they draw in the first colour of the palette, which is the males' blue. The line that looks
  like the males' line belongs to all the birds.

## The library draws it

A Plot is a value: every method returns a new Plot and leaves the old one as it was. So you can keep
a base and branch from it. <DocLink lib="seaborn" api="objects.Plot.facet" /> splits the chart into
panels, and <DocLink lib="seaborn" api="objects.Plot.label" /> renames the axes. The panel draws the
Plot the cell ends with, as a notebook does.

<PythonPanel code={examples.branch} />

`False`: `dots` is a new Plot, and `base` still has no layer. Only the last expression is drawn: two
panels titled `M` and `F`, each with its dots and its own line of means.

The method <DocLink lib="seaborn" api="objects.Plot.on" /> draws a Plot into an Axes you made yourself
with <DocLink lib="matplotlib" api="pyplot.subplots" />, so seaborn.objects and matplotlib share one
figure. <DocLink lib="seaborn" api="objects.Plot.plot" /> draws it there and then.

<PythonPanel code={examples.on} />

The Line's points, read back
with <DocLink lib="matplotlib" api="lines.Line2D#get_ydata" />, are the mean mass per fat score: from
17.92 g at fat 0 to 22.08 g at fat 5, about 0.8 g per step. Both panels stay white: on an Axes of yours,
seaborn.objects keeps matplotlib's look, and its theme applies only to figures it makes itself.

<TryThis>

- In the lesson, pick `so.Jitter(x=.5)` and change it to `so.Jitter(x=.5, seed=0)` in the panel. Run
  it twice: the dots land in the same places.
- Switch on `so.Agg()` and write `so.Agg("median")`: a stat takes its function as an argument. The
  medians stay within 0.4 g of the means at every wing length.
- In the first script, change `.facet(col="sex")` to `.facet(col="age", row="sex")`: four panels,
  titled `adult | M`, `first-year | M`, `adult | F` and `first-year | F`.

</TryThis>

**Takeaway:** with `seaborn.objects` you describe a chart as data, variables and layers, and each
layer is a mark plus an optional stat and move. A variable in `Plot()` reaches every layer and splits
every stat. In one `.add()` it splits only that layer, and the other layers keep summarising all the
birds, in a colour you didn't choose. Check the defaults: `PolyFit` fits a parabola, and `Jitter` is
random unless you seed it.
