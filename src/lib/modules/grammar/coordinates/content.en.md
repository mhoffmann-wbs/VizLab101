<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

The scales turn a value into a position on an axis. The **coordinate system** decides where that
position ends up on the page. Every chart so far had Cartesian coordinates: x runs left to right,
y bottom to top, at a right angle. Swap the two and the bars lie on their side (horizontal bars).
Bend x round a circle and let y grow out from the centre, and you have **polar coordinates**: each
bar becomes a wedge. The data, the mark, the stat and the scales stay the same. Only the plane they
are drawn on changes.

A pie chart is the best-known case. It is a single stacked bar in polar coordinates: the segments'
lengths become angles. Here the bars stay separate, one per category, so each gets an equal angle
and its value becomes the wedge's length.

Altair has no coordinate system to switch. It has two polar channels instead, `theta` (the angle)
and `radius` (the distance from the centre), and the arc mark that uses them.

## Your turn: 365 days of wind

The weather table has one row per day of 2026, and `wind_dir` says where the wind came from, in
eight directions. Count the days per direction, draw the counts as bars or as wedges, and choose the
order of the eight directions.

<Lesson />

- **Cartesian, alphabetical:** every library sorts text by name, so E comes first and N second.
  The heights are right, but only 3 of the 8 pairs of neighbouring directions (N–NE, NE–E, …, NW–N)
  stand side by side.
- **Cartesian, compass:** N to NW. Now 7 of the 8 pairs stand side by side. NW and N, 45° apart in
  the sky, sit at the two ends of the axis: a straight axis has to cut the circle somewhere. The
  south-west and west winds make the hump, 168 of the 365 days.
- **Polar, alphabetical:** round a circle the last category touches the first, so every wedge has
  two neighbours. In alphabetical order they are mostly the wrong ones: still 3 of 8, and E points
  up, where north belongs. In a rose the angle looks like a direction, so a wrong order misleads
  more than it did on the bars.
- **Polar, compass:** all 8 pairs touch, NW and N included. The angle is the wind's own direction,
  and the rose points where the wind came from: south-west and west. This is a **wind rose**, and
  the one kind of data where polar coordinates clearly win: the categories are directions, and they
  go round.

One thing gets worse in polar coordinates. A wedge's length shows the count, but its area grows
with the square of the length. SW (95 days) is 6.8 times as long as N (14 days) and has 46 times
its area, and the eye tends to read area. A rose makes the large categories look larger still.

## The library draws it

In matplotlib the coordinate system belongs to the Axes: you choose it when you make one, with
`projection="polar"` in <DocLink lib="matplotlib" api="figure.Figure.add_subplot" />
(or `subplot_kw=dict(projection="polar")` in `plt.subplots`). The snippet makes one Axes of each kind
and calls the same <DocLink lib="matplotlib" api="axes.Axes.bar" /> on both, with the eight angles
in radians as x.

<PythonPanel code={examples.sameCall} />

The printout first gives the counts in compass order. Then the limits: on the Cartesian Axes x runs
from −0.71 to 6.20, the bars plus a margin. On the polar Axes it runs from 0 to 6.28, the full
circle (2π), so the last bar's edge meets the first one's. y runs from 0 to 99.75 on both: the
highest count, 95, plus matplotlib's 5 % margin. On a polar Axes y is the radius. matplotlib's polar
angle starts on the right and goes counterclockwise, as in mathematics. Two calls turn it into a
compass: <DocLink lib="matplotlib" api="projections.polar#PolarAxes.set_theta_zero_location" />
and <DocLink lib="matplotlib" api="projections.polar#PolarAxes.set_theta_direction" /> (see also
the example <DocLink lib="matplotlib" guide="gallery/pie_and_polar_charts/polar_bar" />).

Here is the compass rose in three libraries. matplotlib spreads the categories over the circle
itself. plotly's <DocLink lib="plotly" api="express.bar_polar" /> takes a category column as
`theta` and starts at north, clockwise, by default; `category_orders` gives the compass order
(see <DocLink lib="plotly" guide="wind-rose-charts" />). Altair maps the directions
to <DocLink lib="altair" api="channels/Theta" /> and the count
to <DocLink lib="altair" api="channels/Radius" /> of an arc mark
(see <DocLink lib="altair" guide="marks/arc" />).
Vega-Lite starts the first wedge at north instead of centring it there, so the code turns the
range back by half a sector. It draws no polar axes at all, so a text layer names the wedges.
seaborn isn't here: its functions draw on Cartesian axes only.

<LibraryPanels code={examples.libraries} start="altair" />

<TryThis>

- In the first snippet, delete the two lines that start with `right.set_theta`. matplotlib's own
  polar angle puts N on the right and E at the top, and goes counterclockwise: the rose is mirrored
  across its SW–NE diagonal. Only SW and NE stay where they belong.
- In the Altair panel, change the radius to
  `radius=alt.Radius("count():Q", scale=alt.Scale(type="sqrt"))` (see <DocLink lib="altair" api="core/Scale" />).
  Now a wedge's area grows with its count: SW is 2.6 times as long as N instead of 6.8 times.
- In the plotly panel, delete the `category_orders` argument. plotly takes the directions in the
  order of the data, which `groupby` sorted alphabetically: E points north.

</TryThis>

**Takeaway:** the coordinate system is where the grammar puts positions on the page: the same bars
in Cartesian coordinates, flipped on their side, or bent into polar wedges. Polar coordinates fit
categories that go round, like wind directions, and then only in their real order: round a circle
the last category touches the first. The price is area, which grows with the square of a wedge's
length.
