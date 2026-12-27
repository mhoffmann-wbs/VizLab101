<script>
	import Lesson from './Lesson.svelte';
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

**Takeaway:** seaborn turns a number into a range and a category into a list, in the order of your
rows. Check what each channel got: the lightest colour of a range has to stay visible on the
background, and a size range starts at its smallest value, not at 0. Put a category on `hue` or
`style`, not on `size`, where it looks like a quantity. The
tutorial <DocLink lib="seaborn" guide="tutorial/relational" /> shows the same channels on line plots.
