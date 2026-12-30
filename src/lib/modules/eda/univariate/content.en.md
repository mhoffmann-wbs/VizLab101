<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

The first look in chapter 0 put `describe()` next to a histogram. It found two humps in the wings and
a robin of 192 g in the masses. A look at one column often stops there, with words like "bimodal",
"skewed" or "an outlier". In an EDA, that is where the questions start. Where do the two humps come
from? What is in the tail? And is the robin the only value that can't be right?

A column of the whole table is a mix of groups: here 25 species, from a goldcrest of 6 g to a
fieldfare of 104 g. Many shapes you see in such a column are the shape of that mix. So the next chart
splits the column by the group that made it.

## Your turn: the whole column, then one row per species

Start with `wing_mm` and the whole column: seaborn's histogram with its default bins. Then switch to
one row per species. Each bird is a dot in the row of its species, the rows go from the lowest
median to the highest, and a short bar marks each median. Then do the same for `mass_g`, on a linear
axis and on a log one.

The slider flags each value that lies far from the median of its own species: more than k times
above it, or below 1/k of it. Flagged values are diamonds in both views, and the table lists the
ones farthest from their median.

<Lesson />

**The wings.** The whole column has two humps. One row per species explains them. Each species is
one narrow band, none wider than 20 mm (the blackbird, 120 to 140 mm), and the bands climb from the
wren (median 48 mm) to the fieldfare (145 mm). The four thrushes stand apart: no bird has a wing
between 102 mm (a wheatear) and 108 mm (a redwing). So the two humps are small birds and thrushes,
and within each species there is one hump.

**The masses.** On a linear axis the whole column is one tall heap with a long tail to the right.
The mean, 25.5 g, lies far above the median, 16.9 g. Now switch the axis to log. The tail becomes a
second hump, the thrushes again, and between the humps lie five empty bins: no real bird weighs
between 31.8 and 53.1 g. A log axis suits a column whose groups differ by a factor. A fieldfare is
about 18 times as heavy as a goldcrest, but its wing is not even three times as long.

**What hides in the tail.** Set the slider to 2. Five masses are flagged, each six to eleven times
the median of its species: a robin of 192 g, a reed warbler of 131 g, a lesser whitethroat of 126 g,
a yellow-browed warbler of 63 g and a willow warbler of 63 g. Four of them are decimal slips (a robin
of 19.2 g, typed as 192). The willow warbler is the bird with the 8.2 mm wing from the first look:
its wing and mass were swapped, and in `wing_mm` the slider flags the same bird.

Now go back to the whole column. Only the robin stands out there. The two birds of 63 g sit among the
redwings (53.1 to 80.4 g), and 126 and 131 g lie just above the heaviest fieldfare (125.4 g). In the
whole column they have the mass of a thrush, so they look fine. Only next to their own species are
they impossible.

Move the slider and watch the count. Real masses lie between 0.77 and 1.29 times their species'
median, so every k from 1.3 to 6.6 flags the same five values. Below 1.3, real birds start to
appear (97 at 1.2). Because the gap is so wide, the exact k hardly matters. For the wings the gap is
wider still: real wings lie between 0.90 and 1.11 times their median, the swapped one at 0.12.

## The library draws it

The notebook page draws both views for one column and prints the rows it flags. It works in three
steps:

1. The whole column in three numbers: `agg(["mean", "median", "skew"])`
   (<DocLink lib="pandas" api="Series.agg" />). A skew of 1.88 means a long right tail, and so does a
   mean far above the median.
2. Each bird against its species: `groupby("species")[col].transform("median")`
   (<DocLink lib="pandas" api="api.typing.SeriesGroupBy.transform" />) gives each row the median of
   its own species, so one division gives every ratio. The rows outside `k` are the suspects.
3. The two views: seaborn's <DocLink lib="seaborn" api="histplot" /> with `log_scale=True` for the
   whole column, and the function <DocLink lib="seaborn" api="stripplot" /> for one row per species.
   The rows follow the species' medians (<DocLink lib="pandas" api="api.typing.SeriesGroupBy.median" />,
   then <DocLink lib="pandas" api="Series.sort_values" /> with `kind="stable"`, so ties keep their
   A–Z order). A second `stripplot` of the suspects, without jitter, draws them as diamonds on top.

<PythonPanel code={examples.column} />

<TryThis>

- Change `col = "mass_g"` to `col = "wing_mm"`. One suspect is left: capture 1706, the willow
  warbler with a wing of 8.2 mm, 0.12 times its species' median. It is the same bird as the one of
  63 g in the mass list. The wings have a mean of 77.87 mm, a median of 72 mm and a skew of 1.17.
- Set `k = 1.2`. Now 97 rows come out, nearly all of them real birds that are a little heavy or
  light. The threshold is part of the question: put it where the ratios leave a gap.
- Delete `log_scale=True` from the `histplot` call. The tail comes back, and the axis runs on to
  192 g for a bar that is one bird tall: the robin.

</TryThis>

**Takeaway:** the shape of one column is often the shape of a mix. Split the column by the group
that made it before you call it bimodal or skewed. Try a log axis when the groups differ by a
factor. And judge each value against its own group: an impossible value can look normal in the
whole column.
