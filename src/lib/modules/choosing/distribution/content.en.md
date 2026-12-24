<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

A distribution question asks how the values of one column are spread. Where is the middle? How wide is
the spread? Is there one hump or two, a long tail, a value far from the rest? What share lies below some
threshold? No single chart answers all of these. Each of the usual five answers one of them best.

The column here is a real ringer's question. The Common Whitethroat and the Lesser Whitethroat look alike
in the hand, and the wing length is one of the measurements that tells them apart. Skerryholm caught 265
whitethroats in 2026. Below are their wings, all 265 together, with no species attached, as the
measurements would look before anyone sorted the birds.

## Your turn: which chart answers which question?

The five charts share one x axis, the wing length. Pick a question, then the chart that answers it. Then
each chart tells you what it shows for that question.

<Lesson />

The first question has a trap. The box plot answers it fastest: the median is 70 mm, and half the birds
lie between 65 and 73 mm. That is a correct summary, and it misleads. The histogram and the density curve
show two humps, around 65 and 73 mm, with a dip at 68 mm, where only 7 birds lie. They are the two species:
112 Lesser Whitethroats with a median wing of 65 mm, and 153 Common Whitethroats with a median of 72 mm.
For a mix of two groups there is no typical wing, and the median of 70 mm falls between the humps.

So look at the shape before you summarise it. In short, the five charts do this:

- **Strip plot**: every value as a dot. It works up to a few hundred values and shows details such as
  wings measured in whole millimetres.
- **Histogram**: the shape, counted in bins. The bins change what you see (see the first look in
  chapter 0).
- **Density curve**: the shape, smoothed. The smoothing (the bandwidth) changes what you see, and the
  curve runs past the data: it starts at 54.7 mm, although no bird has a wing under 59 mm.
- **Box plot**: five numbers and the outliers. Many boxes fit side by side to compare groups, but a box
  hides humps.
- **ECDF**: the share of values up to each point, with no bins and no smoothing. Shares and percentiles
  are read straight off the curve.

## The library draws it

seaborn has a function for each of the five, and here they share one figure: five Axes
from <DocLink lib="matplotlib" api="pyplot.subplots" /> with `sharex=True`. The functions
are <DocLink lib="seaborn" api="stripplot" />, <DocLink lib="seaborn" api="histplot" /> (with
`discrete=True`: one bar per whole millimetre), <DocLink lib="seaborn" api="kdeplot" />, the
function <DocLink lib="seaborn" api="boxplot" /> and <DocLink lib="seaborn" api="ecdfplot" />. The panel also prints
`describe()` (<DocLink lib="pandas" api="Series.describe" />): its 25 %, 50 % and 75 % are the box. The
seaborn tutorial on distributions covers all of them
(<DocLink lib="seaborn" guide="tutorial/distributions" />).

<PythonPanel code={examples.fiveViews} />

## One box per group, in four libraries

Box plots are made for comparing groups. Here is one box per species, in all four libraries:

- matplotlib's <DocLink lib="matplotlib" api="axes.Axes.boxplot" /> takes one list of values per box,
  so pandas splits the wings by species first. `orientation="horizontal"` lays the boxes down, and as
  with horizontal bars the first box goes to the bottom, so the code turns the axis round.
- seaborn's <DocLink lib="seaborn" api="boxplot" /> and plotly's <DocLink lib="plotly" api="express.box" />
  split by `y="species"` themselves. In plotly, `category_orders` lists the groups from the top down.
- Altair's box is a mark of its own, `mark_boxplot` (<DocLink lib="altair" guide="marks/boxplot" label="mark_boxplot" />),
  and Vega computes its numbers in the browser.

All four draw the same two boxes: the Lesser Whitethroats from 63 to 66 mm around a median of 65, the
Common Whitethroats from 70 to 74 mm around 72. One difference is hidden in the code: plotly.js computes
the quartiles by its own rule, at position p·n − 0.5 of the sorted values where NumPy (and so matplotlib,
seaborn and Vega) uses (n − 1)·p. For whole millimetres it makes no difference here, but on other data
plotly's box can be a little wider or narrower.

<LibraryPanels code={examples.boxes} />

<TryThis>

- Add `hue="species"` to the `histplot` call and run it. The bars split by species: the Lesser
  Whitethroats (LESWH) make the left hump, the Common Whitethroats (WHITE) the right one. Their wings
  overlap from 67 to 69 mm.
- Give `kdeplot` a wider bandwidth: `bw_adjust=2`. The two peaks melt into one, at about 71 mm. A density
  curve that is smoothed too much hides the very thing the histogram shows.
- Change the box plot to `sns.boxplot(wings, x="wing_mm", y="species", ax=axes[3])`. Now there are two
  boxes, with medians of 65 and 72 mm. One box per group is how box plots are meant to be used.
- In the **plotly** box panel, hover over the box of the Lesser Whitethroats. plotly lists what it
  computed: the fences at 59 and 69 mm (the whisker ends), q1 63, median 65, q3 66.

</TryThis>

**Takeaway:** for one column, start with a chart that shows the shape (a histogram or a density curve).
Use a box plot to compare groups, an ECDF to read shares, and a strip plot to see every value.
