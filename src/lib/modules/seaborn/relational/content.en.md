<script>
	import Lesson from './Lesson.svelte';
	import Band from './Band.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

A scatter plot shows two columns, one on x and one on y. The
function <DocLink lib="seaborn" api="scatterplot" /> takes up to three more: `hue` (colour), `size` (marker
area) and `style` (marker shape). Each one needs a rule for turning a column into colours, areas or
shapes, and seaborn picks the rule from the column's type. A **number** becomes a range: sorted, its
smallest value at one end and its largest at the other. A **category** becomes a list: one colour,
area or marker per level, in the order the levels first appear in the data.

## Your turn: are heavy blackcaps bigger, or fatter?

The ringers weigh every blackcap, measure its wing (a fair guide to body size) and score its fat
from 0 to 8. Over the season 323 blackcaps were caught on Skerryholm, with wings of 69 to 80 mm and
masses of 15.8 to 23.8 g. Mass rises with wing length (r = 0.54), but at each wing length the birds
still spread over several grams. Put `fat`, `sex` or `age` on the three channels and see what else
goes with mass, and what seaborn does to each column.

<Lesson />

- **`hue="fat"`:** `fat` is a number (int64), so seaborn colours it on a range, its own cubehelix
  colormap from light (fat 0) to dark (fat 5). At every wing length the dark birds sit on top: fat
  goes with mass (r = 0.70) and has nothing to do with wing length (r = 0.01). Heavy blackcaps are
  bigger _and_ fatter. But the 54 lean birds at fat 0 get `#edd1cb`, at a contrast of 1.44:1
  against the white Axes, and they nearly disappear.
- **`hue="sex"` or `"age"`:** a category gets one colour per level from matplotlib's colour cycle,
  blue then orange, in the order the file lists them. The first blackcap in the file is an adult
  male, so males and adults get blue.
- **`size="fat"`:** areas from 18 pt² (fat 0) to 72 pt² (fat 5), on a straight line from the
  smallest value to the largest. The line doesn't start at 0, so a fat-0 bird still gets a marker,
  and a fat-5 bird gets four times its area, whatever the numbers were.
- **`size="sex"` or `"age"`:** a category gets areas too: the first level in the file the largest
  (72 pt²), the last the smallest (18 pt²). The males look four times as big as the females, and the
  adults as the first-years. Nothing in the data says so; it's the order of the rows.
- **`style`:** one marker per level, a circle and then a cross. Put the same column on `hue` and
  `style`, and the groups differ in shape as well as colour, so the chart still reads in greyscale
  or for anyone who can't tell blue from orange.
- **All three on different columns:** 6 × 2 × 2 = 24 combinations of colour, area and shape, and a
  legend of 13 entries to look them up in.

## The library draws it

seaborn stores the mapping in the points themselves. The script draws `fat` on both `hue` and `size`,
then reads every point's colour
with <DocLink lib="matplotlib" api="collections#Collection.get_facecolor" /> and its area
with <DocLink lib="matplotlib" api="collections#PathCollection.get_sizes" /> and prints one row per
fat score.

<PythonPanel code={examples.mapping} />

Six colours from `#edd1cb` to `#2d1e3e` and six areas from 18 to 72 pt², each 10.8 pt² apart.

The fix for both problems keeps each column on a channel that suits it. `fat` stays on `hue`, with
the cubehelix colormap's light end made darker: `palette="ch:light=.55"` gives fat 0 `#b77495`, at
3.53:1, above the 3:1 that graphics need. `sex` moves from `size` to `style`, where a category gets
shapes, not a ranking. The seaborn tutorial <DocLink lib="seaborn" guide="tutorial/color_palettes" />
lists the other ways to write a palette.

<PythonPanel code={examples.better} />

<TryThis>

- In the first script, add `sizes=(20, 200)` after `size="fat"`. The areas now run from 20 to
  200 pt²: fat 5 is ten times fat 0 instead of four. The ratio is whatever the range says.
- In the lesson's panel, pick `size="sex"` and add `size_order=["F", "M"]`. Now the females are the
  large ones (72 pt²) and the males the small ones.
- In the second script, change the palette to `"viridis"`. Fat 0 turns a dark purple (`#440154`),
  and the light end moves to the fattest birds: fat 5 is yellow `#fde725`, at 1.26:1 on white.

</TryThis>

## A line with a band: mean of what?

The function <DocLink lib="seaborn" api="lineplot" /> draws one point per x value, not one per row. Where
several rows share an x, it aggregates them: by default the mean (`estimator="mean"`), and around it a
band, `errorbar=("ci", 95)`: the middle 95 % of the means of 1,000 bootstrap resamples of those rows,
the same interval that the module on categories in seaborn compares with the other error bars. A band
only exists where rows share an x, so the framing matters. Here there is one row per day and strategy
(long-distance migrants, short-distance migrants, residents) with that day's captures, and x is the
month. Each point is the mean captures per day of a month, and the band says how sure that mean is. A day
without a bird of that strategy is a row with 0.

## Your turn: where is the band wide, and why?

The station was open 240 days, from 15 March to 15 November, so the 3 strategies give 720 rows and the
4,499 captures are split 1,523, 352 and 2,624. Turn the band off and on, then pick a strategy and a
month: the bars show the days behind that point, the shaded strip the band.

<Band />

- **Widest: short-distance migrants in October.** The mean is 43.2 captures a day and the band runs
  from 28.8 to 62.1, 33.3 wide, 2.6 times the next widest (short-distance in September, 12.6). Pick it:
  1,338 captures in 31 days, and one of them, 14 October, has 278. The three busiest days (14, 15 and
  13 October) hold 37 % of the month, and the standard deviation of the days, 51.1, is larger than
  their mean. Whether a resample draws those days two or three times or not at all moves its mean a lot,
  so the band is wide, and it reaches further up (18.9) than down (14.4).
- **Narrow: the same birds in April.** Mean 14.8, band 12.6 to 16.9, 4.3 wide. The 30 days are alike
  (standard deviation 6.4, busiest day 29), so every resample lands close to the mean.
- **Fewer days are not the whole story.** November has 15 days, half of September's 30, and its band
  (5.7) is half as wide. What widens a band is days that differ from each other.
- **The band is not the spread of the days.** In October the bars reach from 0 to 278 while the band
  stays between 28.8 and 62.1. It tells you where the mean is, not where a day is likely to fall.
- **`errorbar=None`** removes the band and leaves the mean. **`style="strategy"`** gives each line its own
  dash pattern (solid, dashed, dotted) as well as its colour, so the three still read in greyscale.

## The library draws it

The script builds the table (the strategy comes from `species.csv`, and the days from `effort.csv`),
lets <DocLink lib="seaborn" api="lineplot" /> average and draw it, and reads each band back
with <DocLink lib="matplotlib" api="collections#Collection.get_paths" />: seaborn draws it as one filled
polygon per strategy. The bootstrap is random, so `seed=0` makes it draw the same resamples on every
run. The seaborn tutorial <DocLink lib="seaborn" guide="tutorial/error_bars" /> explains each kind of
error bar.

<PythonPanel code={examples.lineband} />

<TryThis>

- Change `seed=0` to `errorbar=None`. The three bands disappear, the lines stay, and the table of
  bands under the chart is empty.
- Change `seed=0` to `seed=1`. The bootstrap draws other resamples: the band for October moves from 28.81
  to 62.07 to 28.97 to 63.33. Without a seed it moves on every run.
- Change `seed=0` to `errorbar="sd"`. The band is now the mean ± one standard deviation of the days,
  and October runs from −7.95 to 94.28, 102 wide and below 0, which no day can be. It shows where the
  days lie, not how sure the mean is.
- Delete `style="strategy",`. The lines keep their colours and are all solid.

</TryThis>

**Takeaway:** seaborn turns a number into a range and a category into a list, in the order of your
rows. Check what each channel got: the lightest colour of a range has to stay visible on the
background, and a size range starts at its smallest value, not at 0. Put a category on `hue` or
`style`, not on `size`, where it looks like a quantity. A line chart with a band needs several rows per x: lineplot averages them and draws how sure that
mean is (a 95 % bootstrap interval), not how far the rows spread. It is widest where a few days dominate
(short-distance migrants in October, 28.8 to 62.1 around a mean of 43.2); put the group on `style` as
well as `hue`, and pass `seed=` to get the same band on every run. The
tutorial <DocLink lib="seaborn" guide="tutorial/relational" /> shows the same channels on line plots.
