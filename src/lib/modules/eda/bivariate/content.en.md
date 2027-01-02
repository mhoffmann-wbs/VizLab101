<script>
	import Lesson from './Lesson.svelte';
	import Joint from './Joint.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

A ringer weighs each bird for a reason: mass tells you how much fuel a migrant carries. So the
question for two columns is: what goes with mass? Three columns are candidates. The wing (bigger
birds are heavier), the fat score from 0 to 8 (fat is fuel, and it weighs something) and the hour of
the day (a bird that has fed since dawn should be heavier at noon).

One chart answers each pair: a scatter plot, with each bird as one dot. Over the cloud you can put
a summary: the mean for each x value, or a straight line. And you can carry what you learnt in the
last module, the five masses that can't be right and the median of each species.

## Your turn: three pairs, raw and relative

`relative_mass` is a bird's mass divided by the median of its species: 1.0 is a typical bird of its
kind, 1.1 one that is 10 % heavier. Start with `wing_mm` against `mass_g`, the five errors kept. Then
work through `fat` and `hour`, first against `mass_g`, then against `relative_mass`. The table under
the chart gives the number of birds, Pearson's r and the straight line.

<Lesson />

**Wing and mass.** The cloud climbs steeply, r = 0.94, in two arms: the small birds and the
thrushes. Five points lie far off it, and they are the five errors from the last module. One of them
shows what a second column adds. The yellow-browed warbler with a wing of 55 mm and a mass of 63 g
passes each check on its own: other birds have wings of 55 mm, and other birds weigh 63 g. Only the
pair is impossible, and only a chart of the pair shows it. Without the five, r rises to 0.95.

**Fat and mass.** Against `mass_g`, fat seems to do nothing: r = −0.07. Turn on the means and it
looks worse: the means fall, from 26.9 g at fat 0 and 27.4 g at fat 1 to 22.1 g at fat 4. Do fatter
birds weigh less? No. This is the mix from the last module again. The heavy birds are thrushes, and
the thrushes carry less fat (a mean fat score of 1.65, against 2.09 for the others). So the high fat
classes are full of small birds, and their mean mass is low.

Switch to `relative_mass`. Each bird is now compared with its own species, and the pattern appears:
the means climb from 0.92 at fat 0 to 1.12 at fat 5, and r = 0.62. The line says that each fat class
adds 3.7 % of the species' median mass. Fat 6 and 7 hold only 24 birds and 3 birds, so their means
wobble.

Now keep the five errors. r drops from 0.62 to 0.18. Five rows out of 4,499 hide most of the
pattern, because a slip at ten times the median outweighs thousands of birds a few per cent off. In
an EDA you leave out what you have shown to be wrong, and you say so.

**Hour and mass.** Against `relative_mass`, the cloud of the day looks flat. r = 0.16, so the hour
explains little of the spread from bird to bird. The means tell a clearer story: from 0.98 at 3 h
UTC to 1.05 at 15 h, a steady climb, about 0.47 % per hour on the line, or 6 % over a long day. The
effect is real and small. The means show its direction, and the cloud shows its size. You need both
to describe it.

## The library draws it

The notebook page draws the three pairs side by side and prints the numbers behind them:

- `isin` (<DocLink lib="pandas" api="Series.isin" />) marks the five errors. They stay in the first
  panel as diamonds, a second <DocLink lib="seaborn" api="scatterplot" /> on top, and the other two
  panels leave them out.
- `relative_mass` comes from `transform("median")`
  (<DocLink lib="pandas" api="api.typing.SeriesGroupBy.transform" />), as in the last module.
- The method <DocLink lib="pandas" api="DataFrame.corrwith" /> gives r for raw and relative mass in
  one call, and `groupby("fat")` with <DocLink lib="pandas" api="api.typing.DataFrameGroupBy.mean" />
  gives the means per fat class side by side.
- seaborn's <DocLink lib="seaborn" api="regplot" /> draws the means and the line. With
  `x_estimator=np.mean` it draws one dot per fat score, the mean of that score. With
  `x_bins=np.arange(3, 17)` it gives each bird the nearest whole hour first (a bird at 8:30 goes to
  8). The line is fitted to every bird, not to the means.

<PythonPanel code={examples.pairs} />

Look at the y axis of the third panel: it runs from about 0.98 to 1.05. regplot fits the axis to the
means, so a rise of a few per cent fills the whole panel. The chart is right, but read the axis
before you call the effect large.

<TryThis>

- Keep the errors: change `birds = captures[~errors].copy()` to `birds = captures.copy()`. The
  correlation of `relative_mass` with fat drops to 0.18.
- Add `print(birds.groupby(birds["hour"].round())["fat"].mean().round(2))`. The birds caught around
  5 h carry the most fat (2.30), those at 12 h less (1.74). Fat goes with mass, so it hides part of the
  rise over the day: a third column that two columns at a time can't see. The next module looks at
  many columns at once.
- Delete `x_estimator=np.mean, ` from the second `regplot`. Now all 4,494 birds are drawn, in eight
  columns of dots, and the line stays exactly where it was.

</TryThis>

## The joint view: both columns at once, and each on its own

A scatter plot shows the pairs, but not how many birds each part of the cloud holds: the thrushes'
loose arm catches the eye, the packed small birds don't (the overplotting trap from chapter 2). seaborn's function <DocLink lib="seaborn" api="jointplot" /> adds the one-column view back: the scatter in the middle, and
along each axis that column's histogram, its **margin**.

## Your turn: read the margins

Pick a bar of the wing histogram on top. Its birds light up in the cloud and in the mass histogram on
the right, so you see where one slice of wings lands in mass.

<Joint />

The margins count what the cloud only hints at. Both have a gap where no bird is: no wing between 102
and 108 mm, no mass between 31.8 and 53.1 g. On each side of it sits one group: 3,704 small birds, 790
thrushes, and the small birds' bars stand several times taller. Pick a wing bar from 107 mm up and all its
birds land above the mass gap, pick one below 102 mm and they all land below it. The two columns split the
birds the same way, which is why r is 0.94 over the whole cloud.

A margin is a histogram like any other, with its bins: seaborn gives each margin NumPy's "auto" bins, 47
for the wing and 86 for the mass. The mass margin's bins are narrow enough to show the gap; with 5 bins
of about 24 g it would close.

## The library draws it: jointplot

The function <DocLink lib="seaborn" api="jointplot" /> returns a grid object,
a <DocLink lib="seaborn" api="JointGrid" />: the scatter on `g.ax_joint`, the margins on `g.ax_marg_x`
and `g.ax_marg_y`. Keyword arguments it doesn't know itself, like `alpha=0.1`, go to the plot in the
middle.

<PythonPanel code={examples.joint} />

<TryThis>

- Add `kind="hex"` to `jointplot`. The middle becomes hexagons, coloured by their count; the densest
  holds 229 small birds, and the thrushes' arm fades to the palest hexagons.
- Add `marginal_kws=dict(bins=5)`. With 5 bins per margin the mass gap disappears inside one bar, and
  the two groups look like one lopsided slope. With `bins=10` one empty bar still marks it.

</TryThis>

**Takeaway:** a scatter plot of two columns checks each row against both, so it catches values that
pass each column on its own. A relationship can hide behind a mix of groups, even run the wrong way,
until you compare each row with its own group. And for a small effect, show the means for its
direction and the cloud for its size. A joint plot puts
both views on one figure: the pairs in the middle, and in the margins how many rows each column has where.
