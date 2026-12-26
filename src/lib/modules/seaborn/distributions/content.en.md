<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

seaborn has three functions for the distribution of one column: <DocLink lib="seaborn" api="histplot" />
counts the values in bins, <DocLink lib="seaborn" api="kdeplot" /> draws a smooth density curve,
and <DocLink lib="seaborn" api="ecdfplot" /> draws the running share. Which of the three answers which
question is the subject of [Looking at a distribution](../../choosing/distribution/). This module is
about what seaborn does once you have picked one, and about `hue=`, which draws one distribution per
group in one Axes. Two choices decide what the height of a bar or a curve means: the **bins**, and
the **stat** with **`common_norm`**, which says what each count is divided by.

## Your turn: two warblers, one wing ruler

The chiffchaff and the yellow-browed warbler are two small leaf warblers, and their wings overlap.
The chiffchaff is common on Skerryholm in spring and autumn. The yellow-browed warbler breeds in
Siberia and turns up in autumn, a few at a time: 264 chiffchaffs against 34 yellow-browed warblers.
A bird with a 55 mm wing is in your hand. Draw both species' wings with `hue="species"`, then change
the function, the bins, the stat and `common_norm`. The axis and the 55 mm line stay where they are,
and only the heights change.

<Lesson />

- **The bins:** seaborn's default `bins="auto"` asks NumPy for bins on the wings as decimal numbers
  and gets 14 bins 0.857 mm wide, from 51 to 63 mm. The wings are whole millimetres, 13 values in 14
  bins, so one bin, 56.14 to 57.00 mm, holds no whole millimetre and stays empty: a dip in the middle
  of the chiffchaffs that isn't in the birds. `discrete=True` gives one bin per millimetre, centred
  on it.
- **`stat="count"`:** 11 chiffchaffs and 15 yellow-browed warblers at 55 mm. `"percent"` and
  `"density"` with the default `common_norm=True` divide every count by all 298 birds, so the picture
  stays the same and only the axis changes: 3.7 % and 5.0 %, still 1.36 times as high. That
  answers "which species is a 55 mm bird likely to be?": of the 26 birds at 55 mm, 15 were
  yellow-browed.
- **`common_norm=False`:** each species is divided by its own birds, so each species' bars add up to
  100 %. Now the yellow-browed bar at 55 mm is 44.1 % of its species and the chiffchaff's 4.2 %, 10.6
  times as high. That answers another question: "how typical is a 55 mm wing for each species?" Both
  answers are right. They answer different questions, and the axis label ("Percent") is the same for both.
- **`kdeplot`** normalises in common by default too: the yellow-browed's curve has an area of 0.114, a
  low hump (peak 0.032) beside the chiffchaff's 0.152. With `common_norm=False` each curve has an area
  of 1, and the yellow-browed's, narrower, peaks higher (0.282 against 0.171). At 55 mm the common
  curves put the chiffchaff a little higher (0.82 times), where the bars put the yellow-browed higher
  (1.36): the smoothing spreads the yellow-browed's 15 birds at 55 mm over its neighbours.
- **`ecdfplot`** has no `common_norm`: each line is the share of its own birds and ends at 1 (or at
  its own count with `stat="count"`). 74 % of the yellow-browed warblers have a wing of 55 mm or
  less, and 6 % of the chiffchaffs.

## The library draws it

Where the empty bin comes from. The edges seaborn asks NumPy for, printed, and for each bin the whole
millimetres inside it; then both histograms side by side.

<PythonPanel code={examples.bins} />

The bins are 0.857 mm wide, and the line `56.14 to 57.00: []` is the empty one: 56 falls into
the bin before it, and 57 sits on the next bin's left edge. For integers NumPy keeps a bin at least
1 wide, but seaborn hands NumPy the values as decimals, even from a column of integers, so that rule
never applies. With `discrete=True` every bar stands on one millimetre.

The two shares behind `common_norm`, computed by hand with the help
of <DocLink lib="pandas" api="crosstab" /> (birds per millimetre and species), then drawn
with `stat="percent"` both ways. The bars at 55 mm match the printed table.

<PythonPanel code={examples.shares} />

At 55 mm, 3.7 % and 5.0 % of all 298 birds, but 4.2 % of the chiffchaffs and 44.1 % of the
yellow-browed warblers. On the left both species share one 100 %, on the right each has its own. The
seaborn tutorial <DocLink lib="seaborn" guide="tutorial/distributions" /> shows more
of `stat`, `common_norm` and `multiple`.

<TryThis>

- In the first script, replace `discrete=True` in the second `histplot` with `binwidth=1`. You get
  12 bars, not 13: the edges run from 51 to 63, and NumPy's last bin includes its right edge, so the
  last bar holds the 19 chiffchaffs at 62 mm and the 7 at 63, 26 together.
- In the lesson's panel, pick `kdeplot` and add `bw_adjust=0.5`. With half the bandwidth, the
  chiffchaff's curve gets a bump at every whole millimetre from 55 to 63 (and one at 53): the KDE now
  shows that wings were measured to the millimetre, not a second shape.
- In the second script, add `multiple="stack"` to the first `histplot`. The two species' bars are
  stacked, and the stack at 55 mm reaches 8.7 %: the two shares of all birds added up, the share of
  all 298 birds that have a 55 mm wing.

</TryThis>

**Takeaway:** with `hue=`, ask what the height means before you compare. By default `histplot` and
`kdeplot` normalise all groups together (`common_norm=True`), so a rare group stays small, which
answers "how many of all birds?". Set `common_norm=False` to compare the shapes of the groups, as
`ecdfplot` always does. Give whole numbers `discrete=True` (or a `binwidth` that fits them), or
the default bins may leave gaps that aren't in the data.
