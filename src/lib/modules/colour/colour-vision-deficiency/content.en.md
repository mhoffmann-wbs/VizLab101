<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

The eye sees colour with three kinds of cones, sensitive to long, medium and short wavelengths
(roughly red, green and blue). About one man in twelve and one woman in two hundred (in populations
of Northern European ancestry) have long- or medium-wave cones that respond differently from
everyone else's, or lack one kind altogether. For them, reds, oranges, yellows and greens move
closer together. Most have a milder form; in the strongest, a whole kind of cone is missing:
**protanopia** (no long-wave, "red" cones) and **deuteranopia** (no medium-wave, "green" cones).

A chart that tells groups apart by colour alone then loses its key: the legend says green is one
group and orange another, but the two lines look the same.

## Your turn: three strategies, three colours

The chart shows captures per day through the season, one line per migration strategy (the 7-day
means from [change over time](../../choosing/change-over-time/)). The colours are the first three of
a library's default palette, given to the strategies in sorted order, as every library does. Switch
the vision to see them as with protanopia or deuteranopia. The simulation is Machado, Oliveira &
Fernandes's (2009) model at full strength. Below the chart, every pair of colours gets a number:
ΔE, the CIEDE2000 colour difference, where about 1 is the smallest difference you notice in two
patches side by side.

<Lesson />

With normal vision every palette is fine: the closest pair is 25 apart or more. With protanopia,
matplotlib's orange (resident) and green (short-distance) turn into the same olive, both at
lightness L\* 60: ΔE 1.4. The legend can no longer tell you whether the October peak belongs to the
short-distance migrants or the residents. seaborn's "deep" fails in both forms (4.8 and 9.6). It is
always the same pair, orange and green (in Altair, orange and red), because red, orange and green
differ mainly along the red–green axis, the one these deficiencies remove. The blue line stays far
from both.

seaborn's "colorblind" palette (blue, orange, bluish green, close to Okabe & Ito's palette) keeps
every pair at least 16 apart in all three visions. plotly's default happens to hold up as well for
these three. But the sure fix doesn't depend on the palette: switch the labels to "At the lines". A name next to each line works for
everyone, in every palette, and in grey.

## The library draws it

The code computes the 7-day means as [change over time](../../choosing/change-over-time/) does and
draws the three lines three times. `simulate()` applies Machado's matrix to each colour: it undoes
the sRGB curve (as `lightness()` did in [perceptual uniformity](../perceptual-uniformity/)),
multiplies red, green and blue by the matrix and puts the curve back.
The functions <DocLink lib="matplotlib" api="colors.to_rgb" /> and <DocLink lib="matplotlib" api="colors.to_hex" />
turn colours into numbers and back. The colours are stated in the code, not taken from the default
cycle, so the top Axes matches the lesson.

<PythonPanel code={examples.seen} />

Each library has its own default palette: matplotlib's "tab10" (which seaborn uses too until
`sns.set_theme()` switches it to "deep"), plotly's own, Vega's "tableau10" in Altair. All of them
start with a blue and follow it with two of orange, red and green. The code below states seaborn's
"colorblind" colours for the strategies, as a dict in matplotlib, seaborn and plotly
(`color_discrete_map`, see <DocLink lib="plotly" guide="discrete-color" />) and as a scale with
`domain` and `range` in Altair (<DocLink lib="altair" api="core/Scale" />).

<LibraryPanels code={examples.libraries} />

<TryThis>

- In the lesson, pick seaborn "deep" with deuteranopia, then click through the table: which palettes
  hold up under both deficiencies?
- In the first Python panel, replace the `palette` list with seaborn's "colorblind" colours,
  `["#0173b2", "#de8f05", "#029e73"]`. The protanopia view now prints a darker orange (`#aa9500`)
  and a grey-green (`#9a9271`), ΔE 16.3.
- Still in the first panel, replace `ax.legend(title="strategy")` with labels at each line's peak:
  `for name in smooth.columns: ax.annotate(name, (smooth[name].idxmax(), smooth[name].max()))` (on
  two lines). <DocLink lib="matplotlib" api="axes.Axes.annotate" /> puts the text at a data
  position, dates included.
- In the seaborn panel, replace the `palette={…}` dict with `palette="colorblind"`. The residents
  turn blue and the long-distance migrants green: seaborn hands out a named palette's colours in the
  order the groups first appear in the data, and March has no long-distance migrant. A dict (or
  `hue_order=`) pins each colour to its group
  (<DocLink lib="seaborn" api="color_palette" /> lists the named palettes).

</TryThis>

**Takeaway:** never let colour be the only way to tell groups apart. Label the lines directly (or
add shapes or line styles), and when you pick colours, take a palette made for colour vision
deficiency, such as seaborn's "colorblind", and check it in a simulation. Two colours of the same
lightness are the first to merge.
