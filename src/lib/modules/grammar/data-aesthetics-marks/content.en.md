<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Every chart in this app so far had the same three parts, whatever a library calls them:

- **data**: a table with one row per observation, here one row per bird caught;
- a **mark**: the shape that stands for the rows, such as a point, a line or a bar;
- **encodings**: which column drives which visual channel of the mark: its position on x and
  y, its colour, and later its size, shape or facet.

This split is the **grammar of graphics** (from Leland Wilkinson's book of that name). ggplot2 in R
is built on it, and so is Vega-Lite, the grammar under Altair. It is why Altair needs no "scatter
plot function" and no "bar chart function": marks and encodings combine freely. Change one part and
the others stay.

An encoding also needs to know what kind of column it gets. Altair writes the type after a colon:
`Q` for quantitative (numbers, where differences mean something), `N` for nominal (names without an
order), `O` for ordinal (ordered categories) and `T` for temporal (dates and times). The type picks
the scale: a number line or one band per category, a palette of different hues or shades of one.

## Your turn: one table, three parts

The table holds the 1,100 captures of three species: goldcrest (`GOLDC`), blackcap (`BLACA`) and
redwing (`REDWI`). Pick a mark and a column for x, y and colour. `count()` is not a column: it
counts the rows that share an x (and a colour). The chart and the Altair code below it follow every
choice, and the code is ready to run.

<Lesson />

Start from the scatter plot and change one part at a time:

- **Swap the mark** to line. The encodings stay, and the Altair code changes by one word:
  `mark_point` becomes `mark_line`. The chart turns into nonsense, though. A line joins its points
  from left to right, and through 1,100 single birds that is a zigzag. A line wants one y per x.
- **Swap y** to `count()`. Now there is one y per x: how many birds had each wing length. The line
  shows three humps, one per species, and they never touch: goldcrests have wings of 50–58 mm,
  blackcaps 69–80 mm and redwings 108–123 mm.
- **Swap x** to `species` and the mark to bar: one bar per species, 421 goldcrests, 323 blackcaps and
  356 redwings. Colour by `age` and each bar splits in two. First-year birds outnumber the adults in
  all three species.

Some choices don't make a chart: points on a category pile up, a line across categories invents
values in between, and a bar needs one number per category. The lesson says what to change.
Altair itself would draw several of them (try one in the code). The grammar lets you write any
combination; picking one that shows something is your job.

## The library draws it

In Altair the three parts are three calls. `alt.Chart(df)` takes the data, `mark_point()` picks the
mark (see the guide <DocLink lib="altair" guide="marks/index" />), and `encode()` puts the columns on
the channels (<DocLink lib="altair" guide="encodings/index" />). Nothing is drawn yet. The chart is a
description, a Vega-Lite spec, and `to_dict()` shows it (see <DocLink lib="altair" guide="internals" />).
Vega draws it in the browser when the cell ends with the chart.

<PythonPanel code={examples.grammar} />

The printout is the whole chart: a mark, three encodings with a field and a type each, and the
1,100 rows. The keys come out sorted, so `color` comes first.

The other libraries map columns to channels too, but with one function per mark instead of a mark you
swap. seaborn's <DocLink lib="seaborn" api="scatterplot" /> calls the colour channel `hue=`, and
plotly's <DocLink lib="plotly" api="express.scatter" /> calls it `color=`. matplotlib has no
encodings at all: it draws marks from the arrays you hand it. One colour per species is a loop over
the groups, one call of <DocLink lib="matplotlib" api="axes.Axes.scatter" /> per species, plus a
legend you ask for.

<LibraryPanels code={examples.libraries} start="altair" />

<TryThis>

- In the lesson, pick the line mark with `mass_g` on y and colour by species: three zigzags, one
  per species. Switch y to `count()`. How many different wing lengths does each species have?
- In the Python panel, change `mark_point()` to `mark_line()`. The printout now says
  `'type': 'line'`, the encodings are the same, and the chart shows three zigzags.
- Change `"species:N"` to `"species:O"`. An ordinal colour scale uses shades of one hue: three
  blues instead of blue, orange and red, as if the species had an order (here the alphabetical one).
- Change `"wing_mm:Q"` to `"wing_mm:N"`. Each wing length becomes a category of its own: 35 bands,
  all the same width, so the gaps between the species (58 to 69 mm, 80 to 108 mm) disappear.
- In the seaborn panel, replace `scatterplot` with `lineplot`. seaborn doesn't draw the zigzag: at
  each wing length it draws the mean mass of the birds, with a 95 % confidence band. Add
  `estimator=None` to get one point per bird, as in Altair.

</TryThis>

**Takeaway:** a chart is data, a mark and encodings. Pick the mark for what one row (or one group)
should look like, put each column on a channel with the right type, and change one part at a time.
