<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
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

<TryThis>

- Add `hue="species"` to the `histplot` call and run it. The bars split by species: the Lesser
  Whitethroats (LESWH) make the left hump, the Common Whitethroats (WHITE) the right one. Their wings
  overlap from 67 to 69 mm.
- Give `kdeplot` a wider bandwidth: `bw_adjust=2`. The two peaks melt into one, at about 71 mm. A density
  curve that is smoothed too much hides the very thing the histogram shows.
- Change the box plot to `sns.boxplot(wings, x="wing_mm", y="species", ax=axes[3])`. Now there are two
  boxes, with medians of 65 and 72 mm. One box per group is how box plots are meant to be used.

</TryThis>

**Takeaway:** for one column, start with a chart that shows the shape (a histogram or a density curve).
Use a box plot to compare groups, an ECDF to read shares, and a strip plot to see every value.
