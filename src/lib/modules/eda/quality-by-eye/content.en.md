<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

The last modules found three kinds of error in the captures, each along the way: masses that are ten
times too heavy, a willow warbler with a wing of 8.2 mm, and, not yet looked at, a ringer who rounds.
None of them makes a value that is missing or of the wrong type, so `info()` and `describe()` pass
them all. You find them by eye, if you know what shape each one leaves in a chart.

Each kind of error is made in its own way, and the way it's made decides the chart that shows it:

- **Heaping**: someone rounds. The values pile up on round numbers and the numbers between them
  thin out. A histogram shows it, but only if each bin holds a single value.
- **A decimal slip**: a value is multiplied by 10. On a log axis that is always the same step, one
  decade, however big the value is.
- **A swap**: two columns trade places in one row. Each value can look fine in its own column. Only
  the pair is impossible.

## Your turn: heaping

The wings are whole millimetres, and ringer RS rounds every one of them to 0 or 5. Start with every
species, seaborn's default bins and RS in the bars. Then switch to 1 mm bins, and then mark RS or
leave them out. Do the same for the robins, the goldcrests and the redwings, the three species RS
caught most of. Below the histogram, the share of each last digit per ringer doesn't depend on any
bins.

<Lesson part="heaping" />

**Is the comb in the data or in the bins?** In the default bins the whole column already looks like
a comb: 239 birds in one bin, 131 in the next. Leave RS out and the comb stays. seaborn's rule makes
these bins 2.30 mm wide, so some bins hold three whole millimetres and some hold two. That comb comes
from the bins. For one species the rule picks bins narrower than 1 mm (0.71 mm for the robins), and
every few bins one is empty because no whole millimetre falls into it. Those gaps come from the
bins too. Data measured in whole units needs one bin per unit: `discrete=True`.

**In 1 mm bins the data's own comb shows.** Over all species, 65 mm holds 238 birds, its neighbours
94 and 159; 75 mm holds 261, the next one 80. Mark RS and the spikes turn out to be RS's birds. The
robins make it plainest. RS measured 125 of them: 63 at 70 mm, 61 at 75 mm, one at 80, and none in
between.

**The last digits need no bins at all.** The four other ringers spread their birds over all ten
digits, between 7 and 14 % each, and 20 to 22 % of their wings end in 0 or 5. Of RS's wings, 43 % end
in 0 and 57 % in 5. Over the whole table that is 1,569 wings ending in 0 or 5, 35 %. Such a chart
works for any column someone typed in by hand. One wing has no last digit in the chart: 8.2 mm, the
only wing that isn't a whole number. That is the swap, found again.

**What heaping does to the numbers.** Rounding to the nearest 5 hardly moves the mean: RS's robins
average 72.52 mm, the others' 72.78. But the median jumps to a round number, 70 mm against 73, and the
standard deviation grows from 1.66 to 2.59 mm. Any rule that compares a wing with a threshold (an
age or a sex by wing length) would sort RS's birds differently.

## Your turn: slips and the swap

The second chart shows mass against wing for every capture, on one scale for both axes, with the line
where mass equals wing. Diamonds mark the five masses more than three times their species' median.
Switch to the fix: an arrow runs from each to where it belongs. Then switch between log and linear
axes.

<Lesson part="pairs" />

**Every real bird lies below the line.** No bird on the island weighs as many grams as its wing has
millimetres. The closest, a thrush, still has 1.1 mm of wing per gram. All five errors lie above the
line. A line you know from the meaning of the columns is a check for free.

**On log axes a slip is one decade.** The four slips are 9.5 to 10.9 times their species' median,
and on a log axis each sits about one decade above its species' cloud. Their arrows all have the same
length and point straight down. On linear axes the robin's arrow is 172.8 g long and the
yellow-browed warbler's 56.7 g. The error is the same, ×10, but you have to work it out from the
picture. A log axis shows an error that multiplies as a fixed step.

**A swap is a mirror image.** Swapping wing and mass moves a point to its mirror image across the
line mass = wing: the willow warbler at 63 mm and 8.2 g lands at 8.2 mm and 63 g. Only with one
scale on both axes is that mirror a real one. After each fix the bird sits within its own species:
masses between 0.86 and 1.09 times their species' median, wings between 0.95 and 1.03.

## The library draws it

The notebook page runs one check for each kind of error and draws them side by side:

1. The last digits: `wing_mm % 10` gives the digit, and
   the function <DocLink lib="pandas" api="crosstab" /> with `normalize="index"` gives each ringer's share of each
   digit. seaborn's <DocLink lib="seaborn" api="heatmap" /> draws the table.
2. The robins: <DocLink lib="pandas" api="Series.where" /> keeps "RS" and turns every other ringer
   into "others". Then <DocLink lib="seaborn" api="histplot" /> with `discrete=True` draws one bin per
   mm, and `hue` with `multiple="stack"` stacks the two groups. seaborn puts the first level of the
   legend on top, so RS's birds sit at the bottom of each bar.
3. The slips and the swap: a suspect is a mass more than 3 times its species' median, which
   `transform("median")` (<DocLink lib="pandas" api="api.typing.SeriesGroupBy.transform" />) gives
   every row. A wing under 40 mm means a swap, anything else a slip.
   The method <DocLink lib="matplotlib" api="axes.Axes.annotate" /> draws an arrow from each to its fix, the
   method <DocLink lib="matplotlib" api="axes.Axes.axline" /> the line mass = wing, and
   `set(aspect="equal")` gives both axes one scale.

<PythonPanel code={examples.checks} />

<TryThis>

- Look at the heat map's columns: there are eleven, and one is called 8.2. `crosstab` made a column
  for every value that `% 10` returned, and it shows you the swapped wing without being asked.
- Change `discrete=True` to `bins="auto"` in the `histplot` call. The robins get 17 bins of 0.71 mm,
  and six of them are empty: two because no robin has a wing of 78 or 79 mm, and four because
  they hold no whole millimetre at all. Those four are gaps the bins make.
- Delete `aspect="equal"` from the last `set` call. The panel takes the shape of its space, the line
  mass = wing still runs from corner to corner, and the mirror is no longer one.

</TryThis>

**Takeaway:** before you trust a column, ask how each value was made. Rounding piles values up on
round numbers: look at the last digits, or at one bin per unit, never the default bins. A slipped
decimal point multiplies a value by 10: a log axis turns it into one decade. Two swapped columns
make a pair that can't exist: draw the columns against each other, and add a line you know from
what they mean.
