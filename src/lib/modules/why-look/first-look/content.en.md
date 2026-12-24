<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

When a new table arrives, most people start with `describe()`. It prints eight numbers per column: how many
values, their mean and standard deviation, the smallest, the three quartiles and the largest. That is a good
start. But eight numbers can't tell you the **shape** of a column: one hump or two, a long tail, a few values
far away from the rest. A histogram shows the shape. Use both, side by side.

## Your turn: one column, two views

Here are the wing lengths of all 4,499 birds caught at Skerryholm in 2026. On the left is what
`describe()` prints. On the right is the histogram `df.hist()` draws with its default of 10 bins. Under the
histogram the same `describe()` numbers are drawn as a strip: a line from min to max, a box from the 25 % to
the 75 % quartile, a bar at the median and a diamond at the mean.

<Lesson />

`describe()` says: half of the wings lie between 64 and 83 mm, the median is 72 mm. That sounds like one
group of birds around 72 mm. The histogram shows two groups. The warblers, finches and chats make up the big
hump between about 45 and 100 mm. The thrushes (blackbird, song thrush, redwing, fieldfare) make a second,
smaller hump between 108 and 153 mm. The bin from 95.1 to 109.6 mm holds only 33 birds: that's the gap between
the groups. The whole second group lies above the 75 % quartile, so only `max` (153 mm) hints that it
exists. And the mean, 77.9 mm, sits above the median, because the thrushes pull it up.

Each view also catches something the other misses. `describe()` reports the smallest wing as 8.2 mm, and no
bird at Skerryholm has a wing that short. In the histogram that one bird is a bar of height 1, next to a bar of
1,753. You can't see it.

Now switch to `mass_g`. With 10 bins, 3,527 of the 4,499 birds fall into the first bar (4.8 to 23.5 g), and
the shape disappears. Drag the bins up to 60. Two groups appear again, small birds and thrushes. The bars end
before 140 g, yet the x axis runs on to 200. `hist()` spans its bins from the smallest value to the largest,
so something is out there: one bird at 192 g, a bar too low to see. A 192 g bird is heavier than any fieldfare. It is a robin, and a
robin weighs about 18 g. Someone left out the decimal point. Chapter 8 hunts for errors like this.

## The library draws it

The method <DocLink lib="pandas" api="DataFrame.describe" /> prints the numbers, and
the method <DocLink lib="pandas" api="DataFrame.hist" /> draws one histogram per column with matplotlib (`column=`
picks the columns, `bins=` the number of bins, 10 by default). The pandas user guide on chart
visualisation (<DocLink lib="pandas" guide="visualization" />) shows the other quick plots that `df.plot`
offers.

<PythonPanel code={examples.firstLook} />

The panel draws exactly what the lesson draws with 10 bins: two humps in `wing_mm`, and in `mass_g` almost
everything in the first bar.

<TryThis>

- In the lesson, find the number of bins at which the gap between the two `wing_mm` groups becomes a bin with
  almost no birds. With 30 bins the bin from 104.7 to 109.6 mm holds just 5.
- Compare mean and median of `mass_g`: 25.5 g against 16.9 g. Which group pulls the mean up? Look at the
  histogram with 60 bins.
- In the Python panel, change `bins=10` to `bins=60`. The two groups separate, and the `mass_g` panel
  still reaches 192 g with no visible bar there: the robin's bar is one bird tall.
- Print the bird behind the 8.2 mm wing
  with <DocLink lib="pandas" api="DataFrame.nsmallest" />: `print(captures.nsmallest(1, "wing_mm"))`. It is a willow warbler
  with a mass of 63 g. Its wing and mass were swapped.

</TryThis>

**Takeaway:** `describe()` gives you the centre, the spread and the extremes. The histogram gives you the
shape: groups, gaps, tails. Look at both before you summarise a column, and try more than one bin count.
