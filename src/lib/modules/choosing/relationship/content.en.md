<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

A relationship question asks whether two columns move together. When one goes up, does the other go up
too, go down, or do nothing? For two numeric columns the chart is the scatter plot: one dot per row,
one column on x and the other on y. Put the column you think does the driving on x and the one that
responds on y. A trend line summarises the cloud, and a third column, such as a group, goes on colour.

The question here: do birds with longer wings weigh more? Skerryholm caught 537 robins and 81
redstarts in 2026, two small chats of the same family, and every one was measured and weighed. One robin
is left out: the 192 g bird from the first look in chapter 0, a mass typed without its decimal point.

## Your turn: one line or two?

Start with the robins and their trend line. Then add the redstarts, and finally colour the species and
give each its own line. The table under the chart gives each line's r (how closely the dots follow a
straight line, from −1 to +1) and its slope (how many grams a bird gains per millimetre of wing).

<Lesson />

Within each species the answer is yes. A robin with a longer wing is heavier, by 0.34 g per millimetre
(r = +0.47), and a redstart by 0.32 g (r = +0.50). One line through all 618 birds says the opposite: it
falls by 0.08 g per millimetre (r = −0.15). Both lines are computed correctly. The one line answers a
different question, because it mixes two species that differ. Redstarts fly to West Africa for the
winter and have long wings (median 80 mm against the robins' 73 mm) but light bodies (median 15.7 g
against 18.2 g). Their cloud sits to the lower right of the robins' cloud, and a line through both
clouds tilts down.

A trend that reverses when you split the data into groups is called Simpson's paradox. In a scatter
plot you can see it coming: two clouds where you expected one. So colour the groups before you draw a
line through everything, and give each group its own line when they differ.

A scatter plot is the default for two numeric columns, and a few cases call for something else:

- **Many points** that hide each other: transparency, hexagonal bins or a 2D density (chapter 2,
  overplotting).
- **x has only a few ordered values**, such as the fat score from 0 to 8: the dots stack in columns, so
  a box or strip per value works better.
- **x is time**: a line, which joins the values in order (change over time, later in this chapter).
- **Many columns at once**: a pair plot or a correlation heatmap (chapter 8).

And r only measures how close the dots are to a straight line. Four very different pictures can share
one r, as the four nets in chapter 0 showed, so look at the dots before you trust the number.

## The library draws it

seaborn's <DocLink lib="seaborn" api="regplot" /> draws a scatter and its least-squares line in one call
(`ci=None` leaves out the confidence band around the line). Here it draws both charts side by side: one
line for all birds on the left, one per species on the right, where pandas splits the birds
with <DocLink lib="pandas" api="DataFrame.groupby" /> first. The panel also prints r for each,
from <DocLink lib="pandas" api="Series.corr" />. The seaborn tutorial on regression covers the line and
its band (<DocLink lib="seaborn" guide="tutorial/regression" />).

<PythonPanel code={examples.lines} />

## Colour by group, in four libraries

Here is the scatter with the species on colour, in all four libraries. It is the same chart each time:
matplotlib's <DocLink lib="matplotlib" api="axes.Axes.scatter" /> once per species (one call per colour),
seaborn's <DocLink lib="seaborn" api="scatterplot" /> with `hue`,
plotly's <DocLink lib="plotly" api="express.scatter" /> with `color`, and Altair's `mark_point`
(<DocLink lib="altair" guide="marks/point" label="mark_point" />) with a `color` encoding. All four
filter the same way first: the two species, then the masses below 100 g.

<LibraryPanels code={examples.scatter} />

<TryThis>

- In the regplot panel, delete the line `birds = birds[birds["mass_g"] < 100]` and run it. The 192 g
  robin is back, the y axis reaches 200 g, and r falls to −0.04 for all birds and to 0.09 for the robins.
  One typo hides the relationship.
- Swap the axes: `x="mass_g", y="wing_mm"` in the regplot calls. r stays the same (it is symmetric), but
  the slope is now millimetres per gram: 0.64 mm per gram for the robins.
- Replace the whole figure with one call: `sns.lmplot(birds, x="wing_mm", y="mass_g", hue="species", markers=["o", "^"], ci=None)`. It draws both species with their own colour, marker and line, and a
  legend (<DocLink lib="seaborn" api="lmplot" />).

</TryThis>

**Takeaway:** for two numeric columns, draw a scatter plot, the driver on x and the response on y. Look
for groups before you trust a trend line, and when there are groups, colour them and draw one line per
group.
