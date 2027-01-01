<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

A pie shows each part of a whole as an angle, and angles are hard to compare (`perception/encoding-ranking`):
two wedges of 24 and 22 % look the same. A 3D pie makes it worse, and not by accident. Tilt the disc
away from you and every angle gets squashed: wedges at the front and back open up, wedges at the sides
close. Give the disc a rim and only the wedges in front show one, so they get extra ink. How big a
wedge looks then depends on where it sits, and whoever turns the pie decides that.

## Your turn: scrub or reed?

The observatory's twelve nets stand in four habitats, three nets each. The pie splits the 4,499
captures by the habitat of the net. Answer the question from the 3D pie first, then turn it, flatten
it, and look at the bars.

<Lesson />

The scrub nets caught 1,060 birds (23.6 %), the reed nets 994 (22.1 %), 66 fewer. In the 3D pie as it
starts, turned to 240°, reed takes 30.9 % of the ink and scrub 20.9 %. The reed wedge sits in front
and shows its rim, and the scrub wedge sits at the back. Turn the pie through a full circle and
scrub's share of the ink runs from 18.5 to 33 %, reed's from 17.3 to 31.1 %. At 139 of the 360
one-degree steps reed looks like the bigger one. Garden, almost half of all birds, runs from 35.7 to
57.1 %. The angles as drawn move just as much: scrub's from 13.6 to 34.1 %.

Only the top faces keep the true shares, because tilting shrinks every one of them by the same
factor. But nobody measures the area of an ellipse slice. You compare angles and colour, and both are
off. So the 3D pie doesn't only fail to help: it shows the numbers wrong, by an amount that depends
on the view.

The flat pie is honest in that sense, and still weak. The four shares can only be read with the
percentages written on them, and a pie that needs its numbers written on is a table with a picture
around it. Sorted bars put the shares on one common scale. Scrub's bar is longer than reed's from
every side, and the bars keep working with twelve nets or 25 species, where a pie turns into slivers.

One more thing the pie hides, and the bars don't fix either: these are raw counts. The reed nets
stood open 165 days, the others 240 (`honest/normalise-first`). A share of captures says where the
birds were caught, not where the nets worked best.

## The library draws it

First the numbers. `merge` gives every capture its net's habitat, and `value_counts` counts them,
largest first:

<PythonPanel code={examples.numbers} />

The same numbers as matplotlib's pie, as it comes.
The function <DocLink lib="matplotlib" api="axes.Axes.pie" /> starts the first wedge at 3 o'clock and goes counterclockwise, so garden fills the top half and
`autopct` writes each share on its wedge.

<PythonPanel code={examples.pie} />

The honest chart in four libraries: horizontal bars in `value_counts` order, largest at the top, each
with its share written at the end. matplotlib's `barh` draws the first bar at the bottom, so
`invert_yaxis()` turns the order round. seaborn takes it from the data, plotly from
`category_orders`, and Altair keeps it with `sort=None`. The labels come from
matplotlib's <DocLink lib="matplotlib" api="axes.Axes.bar_label" />, plotly's `text=`, and an Altair
text layer.

<LibraryPanels code={examples.libraries} />

<TryThis>

- In the lesson, set the pie to "3D, steeper" and turn it until the dune wedge sits in front. Dune,
  8.8 % of the birds, gets up to 14.8 % of the ink at 195°.
- In the pie panel, add `startangle=90, counterclock=False` after `autopct="%.1f %%"`. Now the pie
  starts at 12 o'clock and runs clockwise, as plotly and Altair draw one. The shares stay the same,
  and so does the trouble of telling scrub from reed.
- In the matplotlib panel of the four, delete `ax.invert_yaxis()`. Dune moves to the top: barh draws
  the first value at the bottom.

</TryThis>

**Takeaway:** a 3D pie draws the wedge in front bigger and the wedges at the sides smaller, and
whoever turns it decides which is which. Use a flat pie only for two or three parts that differ a lot.
For anything closer, use sorted bars with the numbers on them.
