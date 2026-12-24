<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

A sequential palette should look the way the numbers behave: equal steps in the data, equal steps in
the colour. A palette that does this is **perceptually uniform**. The surest signal of order the eye
has is lightness: when it rises steadily from one end of the map to the other, more always looks
lighter (or darker), and the order survives a greyscale print and most kinds of colour blindness.

The rainbow is the classic counter-example. matplotlib's `jet`, its default colormap until version 2.0 (2017), runs from dark
blue through cyan, green and yellow to dark red. Hue changes fast in some places and slowly in others,
so the eye sees borders where the data has none, and lightness goes up and then down again, so the
two ends look alike. matplotlib replaced it with `viridis` (added in 2015), which was designed to rise evenly in
lightness.

## Your turn: a smooth year, in jet and in viridis

The calendar shows the temperature of every day of 2026: one row per month, one cell per day. It
rises smoothly from 1 °C at the end of February to 17.8 °C on 3 August and falls again. Look at it in
jet, then switch to grey, which keeps only each colour's lightness (CIELAB L\*, from 0 for black to
100 for white). Move the temperature slider: the days at that temperature get a solid outline, and
days at least 5 °C away that look just as light in grey get a dashed one. The chart below draws the
lightness along each map.

<Lesson />

In jet, the year seems to fall into bands: dark blue in winter, a bright cyan stretch, green, a
yellow stretch, then orange and red in summer. None of the bands is in the data. They come from the
map: its lightness climbs from L\* 13 to 90 by 7.3 °C, stays high, peaks at 96 at 11.7 °C and falls to
26 at the warm end. In grey this turns into plain errors. The warmest day of the year (3 August,
17.8 °C, L\* 26) is as dark as three days in winter at 2.0 to 2.3 °C, and the lightest cells are mild
days of about 12 °C in June and autumn. At 17.2 °C, 21 days at least 5 °C colder look the same.

Viridis climbs from L\* 15 to 91, steadily. Whatever temperature you pick, no day 5 °C or more away
comes within 2 of its lightness, so in grey the calendar still reads from dark (cold) to light
(warm).

## The library draws it

matplotlib draws both calendars with <DocLink lib="matplotlib" api="axes.Axes.imshow" />, once
with `cmap="jet"` and once with `cmap="viridis"`. `pivot_table` (<DocLink lib="pandas" api="DataFrame.pivot_table" />)
turns the 365 rows into a table with one row per month and one column per day. `lightness()` computes
L\* for the 256 colours of a colormap (taken
from `plt.colormaps`, matplotlib's registry of colormaps by name): it undoes the sRGB curve, weighs red,
green and blue by how bright they look (green the most) and puts that on the L\* scale. The bottom
Axes plots it against the temperature each colour stands for. The colours are rounded to
8 bits first, as a screen shows them (and as the lesson draws them), and each curve goes into a Series
indexed by temperature, so `idxmax()` gives the temperature of the lightest colour.

<PythonPanel code={examples.two} />

matplotlib's guide <DocLink lib="matplotlib" guide="users/explain/colors/colormaps" /> draws the same
lightness curves for every colormap it ships (with a slightly different lightness measure, CAM02-UCS),
and sorts the maps by whether they rise evenly.

viridis is the default only in matplotlib. seaborn's <DocLink lib="seaborn" api="heatmap" /> defaults
to "rocket", plotly to "plasma", Altair's rect to "yellowgreenblue": all three rise or fall evenly in
lightness too, so none of the four libraries starts you off with a rainbow. The code below draws the
calendar in viridis in all four, so they match the lesson.

<LibraryPanels code={examples.libraries} />

<TryThis>

- In the lesson, set the slider to 17.2 °C with jet in grey and count the dashed days. Then switch
  to viridis.
- In the first Python panel, add `"turbo"` to the list `["jet", "viridis"]`. Turbo is a smoother
  rainbow (in matplotlib since 3.3): its lightness has a single peak, L\* 91 at 9.2 °C, and both ends
  are dark (12 and 24), so cold and warm days still look alike in grey. Try `"magma"` as well: it
  runs from L\* 0 (black) to 98.
- In the matplotlib panel, change `cmap="viridis"` to `cmap="jet"`, and in the plotly panel
  `color_continuous_scale="viridis"` to `"jet"`. Altair has no jet (Vega's schemes don't include it);
  `scheme="rainbow"` is the closest, and its lightness also rises and falls.

</TryThis>

**Takeaway:** for ordered values, pick a colormap whose lightness rises (or falls) evenly from one end
to the other: viridis, magma, plasma, cividis, or a single-hue ramp. Rainbows such as jet invent
borders, put the brightest colour in the middle of the range and make the two ends look alike, which
a greyscale view shows at once.
