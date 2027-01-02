<script>
	import Lesson from './Lesson.svelte';
	import Fat from './Fat.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

A mark draws a table: one point per row, one bar per row, a line through the rows. Often that is not
your table. A histogram's bars come from a table of bins and counts, a mean line from a table of
means, and a trend line from two numbers. The step that makes that new table is the **stat**
(short for statistical transformation). It sits between the data and the mark, and every chart has
one. Without a stat, the table goes to the mark as it is.

In Altair the common stats go into the encoding: `bin=` on a channel cuts a column into intervals,
and `count()` or `mean(mass_g)` aggregates per interval or category. Stats that need a whole
calculation are `transform_…` methods on the chart, such as `transform_regression` or
`transform_loess`. In both cases your DataFrame stays as it is: Altair writes the stat into the
spec, and Vega computes it in the browser.

## Your turn: 421 goldcrests over the day

Goldcrests are the smallest birds caught on Skerryholm, about 5 to 7 g. Birds feed during the day,
so a goldcrest caught in the afternoon should be a little heavier than one caught at dawn. The
lesson has the 421 goldcrests of the year, with their mass (`mass_g`) and the time of day they were
caught (`hour`, in hours UTC: 8:30 is 8.5). Pick a stat and watch the table the mark gets.

<Lesson />

- **None:** 421 rows, 421 points. The masses are weighed to 0.1 g, so the points form rows. They
  scatter by about 0.46 g (the standard deviation), as much as the whole day adds, so the rise is
  hard to see.
- **Bin + count:** the stat cuts `hour` into 14 bins of one hour and counts the birds in each. The
  y axis now shows `count`, a column your table doesn't have, and the chart answers a different
  question: when goldcrests are caught, not how heavy they are. 85 of them came between 7 and 8
  o'clock.
- **Bin + mean:** the same bins, but the y value is the mean mass of the birds in each one. Now the
  rise shows: 5.67 g at 4 o'clock, 6.31 g at 14 o'clock. A mean is only as good as the number of
  birds behind it: the bins at 3 and 16 o'clock hold one bird each, and the dip at 15 o'clock is
  seven birds.
- **Linear fit:** the least-squares line, `mass_g = 5.50 + 0.0454 · hour`, gives 0.58 g more from
  the first bird to the last. 421 rows go in, two numbers come out. Look at the y axis, though:
  without the points it spans only 5.65 to 6.3 g, and the line looks steep. A fit shows the trend
  and hides the spread, so it usually goes on top of the points. That is a second layer, and the
  next module adds it.

## The library draws it

matplotlib computes almost no stats itself (`hist` is one exception): you compute the table with
pandas or NumPy, and matplotlib draws what you give it. That makes each stat visible as a table.
The snippet uses <DocLink lib="pandas" api="DataFrame.groupby" /> and
then <DocLink lib="pandas" api="api.typing.DataFrameGroupBy.agg" /> for the bins, and NumPy's
`polyfit` for the line. Each table goes to a mark: <DocLink lib="matplotlib" api="axes.Axes.bar" />
for the bins, <DocLink lib="matplotlib" api="axes.Axes.plot" /> for the line.

<PythonPanel code={examples.tables} />

`hour // 1` rounds each time down to its hour: 8.5 becomes 8, so 8:00 to 8:59 make one bin. That
is all a bin is. The printout is the table the two bar charts draw: 14 bins, the counts and the
means. The fit prints as `mass_g = 5.50 + 0.0454 * hour`.

Here is the mean per hour in the libraries that draw it. Each one computes the stat in a different
place. matplotlib gets it from pandas, plotly express computes it with `histfunc="avg"`
in <DocLink lib="plotly" api="express.histogram" /> (see the
page <DocLink lib="plotly" guide="histograms" />), and Altair writes it into the encoding
with <DocLink lib="altair" api="core/BinParams" /> and `mean(mass_g)` (see the
guides <DocLink lib="altair" guide="transform/bin" /> and <DocLink lib="altair" guide="transform/aggregate" />).
seaborn isn't here: its `histplot` counts the rows in each bin, or sums a column with `weights=`,
but it doesn't average one. For the fit it has <DocLink lib="seaborn" api="regplot" />, which
plotly express only offers as the `trendline` of a scatter (and that needs statsmodels).

<LibraryPanels code={examples.libraries} start="altair" />

## A mean and the count it rests on

A mean is one number for a whole group, and its bar is as tall for two birds as for sixty. But the stat
that makes the mean has counted the group on the way: a `groupby` hands you both. So the count is a second
column of the same table, and you can map it to a channel next to the mean's height. The stat here is
"mean `mass_g` per fat score" for the 184 garden warblers of the year. The fat score says how much fat a
bird carries, from 0 to 6, and a warbler about to cross the sea puts it on, so the mean mass should rise
with it.

## Your turn: how many birds is a mean over?

Show the count as a shade, as a number or both, and look for the bars you would not trust.

<Fat />

- **Hidden:** seven bars, and the mean rises from 17.78 g at score 0 to 23.30 g at score 6. Every bar
  looks equally solid.
- **Shade:** the opacity is the count, from 0.15 (no bird) to 1 (70 birds or more). Score 0 holds 6
  birds and score 6 holds 2, so both are pale. They are also outlined with a dashed line: the weak bars
  don't depend on a shade alone.
- **Number:** the same counts as text above the bars: 6, 19, 50, 63, 32, 12 and 2. Scores 1 to 5 hold 176
  of the 184 birds, the two ends only 8. The lowest mean (17.78 g) rests on 6 birds and the highest
  (23.30 g), the one you would quote as "fat warblers weigh 23 g", on 2.

## The library draws it

`groupby("fat")["mass_g"].agg(["count", "mean"])` is the stat as a table: a column of counts and a
column of means. Altair writes both as aggregates in the encoding: `mean(mass_g)` on y and `count()` on
the opacity (<DocLink lib="altair" api="channels/Opacity" />), with a scale
(<DocLink lib="altair" api="core/Scale" />) that says which count gets which opacity. A second layer with
the <DocLink lib="altair" guide="marks/text" /> mark writes the count above each bar, and `+` puts the
layers on one chart (see <DocLink lib="altair" api="api/layer" />).

<PythonPanel code={examples.fat} />

<TryThis>

- In the lesson, pick "bin + mean" and run its Altair code. Change `mean(mass_g)` to
  `median(mass_g)`. With masses in steps of 0.1 g the medians are coarser: 5.6 g at 4 o'clock,
  6.5 g at 14 o'clock.
- In the matplotlib snippet, change `// 1` to `// 2 * 2`: two-hour bins. The table shrinks to 8
  rows, and the mean climbs at every step from 5.74 g (4–6 o'clock) to 6.12 g (14–16 o'clock). With
  more birds per bin, fewer of the ups and downs are left.
- In the lesson, pick "linear fit" and run its Altair code. Change `transform_regression` to
  `transform_loess` (see <DocLink lib="altair" guide="transform/loess" />): a curve that follows the
  local means and bends with them.
- In the plotly panel, delete `, histfunc="avg"`. The bars jump to the hundreds: with a `y` and no
  `histfunc`, plotly sums the masses per bin (496.3 between 7 and 8 o'clock, 85 birds × 5.84 g). The
  axis title you set still says `mass_g`.
- In the garden warbler panel, change `"GARWA"` to `"SONTH"` (song thrush). The table has six scores, 0 to 5,
  with 38, 42, 56, 29, 11 and 4 birds, and again the highest mean (83.70 g) is the one over the fewest
  birds.
- In the garden warbler panel, change `range=[0.15, 1]` to `range=[0.5, 1]`. The two-bird bar is now half
  opaque (0.51) and is no longer easy to tell from the bar over 63 birds (0.95): the gap between them
  shrinks from 0.74 to 0.44. A shade that starts too high hides what it is there to show.

</TryThis>

**Takeaway:** between the data and the mark there is always a stat, even if it is "none". Binning,
counting, averaging and fitting each make a new, smaller table, and the mark draws that table. Each
answers its own question, and each leaves something out: the count leaves out the mass, the mean
the spread, the line everything but two numbers. And a stat often yields more than the number you draw: the mean comes with a count, so map the count to a channel (shade, a label) and a mean over two birds looks as weak as it is.
