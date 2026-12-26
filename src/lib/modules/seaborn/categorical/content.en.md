<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

To compare a number across groups, seaborn puts the groups on one axis and draws each group's
values in its band: <DocLink lib="seaborn" api="boxplot" /> as five numbers,
the function <DocLink lib="seaborn" api="violinplot" /> as a mirrored density curve,
and both <DocLink lib="seaborn" api="stripplot" /> and <DocLink lib="seaborn" api="swarmplot" />
as one dot per row. The two summaries look the same whether a group has four rows or four hundred.
The two dot plots show every row, until there are too many for the band.

## Your turn: does a fatter goldcrest weigh more?

Ringers score the fat they see under a bird's skin from 0 (none) to 8. A goldcrest that is fuelling
up for the crossing should weigh more with every fat score, and on Skerryholm it does: the median
mass climbs from 5.40 g at fat 0 to 6.95 g at fat 5. But the six classes are not equally sure:
124 birds at fat 2, and only 4 at fat 5. Draw the same 421 birds four ways, and for the violin
try its two settings.

<Lesson />

- **Box:** six boxes, each with median, quartiles and whiskers to the last bird within 1.5 times
  the box's height. The box for fat 5 stands on 4 birds and looks as solid as the one on 124. Six
  birds are drawn as fliers: points beyond the whiskers, not errors.
- **Violin, `density_norm="area"`** (the default): seaborn draws one density curve per class and
  scales all of them by the highest density of any. The four birds at fat 5 weigh 6.8 to 7.1 g, so
  their curve is narrow and high, and theirs becomes the widest violin of the six. `"count"` scales
  each by its number of birds (fat 5 shrinks to a sliver), `"width"` makes every violin as wide as
  the band.
- **Violin, `cut=2`** (the default): each curve runs two bandwidths past its lightest and heaviest bird, so
  the violins reach from 4.56 to 7.32 g, though no goldcrest weighed less than 4.8 or more than 7.1 g.
  `cut=0` stops each one at its own birds.
- **Strip:** every bird, spread sideways by a random jitter of at most 0.1. Masses are weighed to
  0.1 g, so many birds share one mass: up to 18 at fat 1.
- **Swarm:** every bird, moved sideways just enough not to overlap. At fat 0 to 3 the band of 0.8
  fills up: 67 birds (9, 23, 26 and 9) don't fit, and seaborn puts them back on the band's edge, where
  they pile up in a line, and warns: "21.0% of the points cannot be placed".

## The library draws it

A swarm is laid out when the figure is drawn, because how much room a dot takes depends on the
Axes' size in points. The script draws the figure, then reads each class's dots back
with <DocLink lib="matplotlib" api="collections#Collection.get_offsets" /> and counts those on the
edge, 0.4 from the centre.

<PythonPanel code={examples.swarm} />

9, 23, 26 and 9 birds on the edge, as in the lesson, and seaborn's warnings under the figure.

A common way out: a box for the summary and the birds on top, with the number of birds in each
label. `fill=False` and `showfliers=False` keep the box from hiding the dots or drawing the fliers
twice; <DocLink lib="matplotlib" api="axes.Axes.set_xticks" /> writes the labels.

<PythonPanel code={examples.boxAndBirds} />

Now the box for fat 5 says n=4, and its four dots show it. The seaborn
tutorial <DocLink lib="seaborn" guide="tutorial/categorical" /> shows the other ways
to draw categories.

<TryThis>

- In the first script, add `size=3` to `swarmplot`. Smaller dots fit better: 4 birds on an edge
  (3 at fat 1, 1 at fat 3) instead of 67.
- In the lesson's panel, pick `boxplot` and add `whis=(0, 100)`. The whiskers now run from the
  lightest to the heaviest bird of each class, and there are no fliers.

</TryThis>

**Takeaway:** a box or violin summarises each group to the same size, however many rows it has: say
how many (in the label, or with the dots on top). A violin's default `density_norm="area"` can give a
handful of rows the widest shape, and `cut=2` draws values nobody measured; use `cut=0` for
values with hard limits. A swarm shows every row until the band is full; when seaborn warns that
points cannot be placed, use smaller dots or a strip plot.
