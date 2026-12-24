<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

A heatmap often carries its numbers in the cells, so you can read the exact value as well as see
the pattern. A number is only readable if it stands out from its cell, and how much it stands out
can be measured. The Web Content Accessibility Guidelines (WCAG) give each colour a **relative
luminance**, from 0 for black to 1 for white, and two colours a **contrast ratio**, (lighter + 0.05)
divided by (darker + 0.05). It runs from 1:1 (the same colour) to 21:1 (black on white). Normal text
needs at least **4.5:1**; large text and the parts of a chart you have to see need 3:1.

A colormap that you can read as an order runs from dark to light (see [perceptual
uniformity](../perceptual-uniformity/)). That is exactly what makes labels hard: no single text
colour works on both ends.

## Your turn: 72 numbers on viridis

The heatmap shows how many birds each of Skerryholm's 12 nets caught per month from April to
September, in viridis, with the count in every cell. Start with black labels, then try the other
rules. A dashed frame marks every label below 4.5:1. The chart on the right puts each cell at its
luminance and its label's contrast; hover over a cell, or focus the heatmap and use the arrow keys,
to read one cell.

<Lesson />

In black, 59 of the 72 labels are below 4.5:1: most counts are small, and viridis is dark for most
of its length. The single bird in N04 in July sits on the darkest purple, at 1.38:1. In white, the
problem moves to the bright end: 12 labels fail, and the 169 birds of N01 in September, on yellow,
reach only 1.26:1. The text colour has to follow the cell.

seaborn and plotly do that for you, each by its own rule, and neither always reaches 4.5:1. seaborn
writes dark grey (`#262626`) where the cell's luminance is above 0.408 and white below. That switch
comes late: on the green cells white stays too long, and the 118 birds of N01 in April get 2.37:1.
Eight labels are below 4.5:1, four of them below 3:1. plotly.js takes white or dark grey (`#444444`),
whichever contrasts more with the cell. It never picks the wrong one, but `#444444` isn't black: on
the middle of the map neither choice reaches 4.5:1 (at best 3.12:1, at a luminance of 0.286). Nine
labels fall short, none below 3:1.

The better of **black and white** for each cell needs one number: black above a luminance of 0.179,
white below. At 0.179 both give √21 ≈ 4.58:1, and on any other colour one of them gives more. So
this rule passes 4.5:1 on every background there is, not only on viridis. Here the closest cell is
N01 in May, 74 birds in black, at 4.60:1.

## The library draws it

The code computes both measures in NumPy. `image.cmap(image.norm(...))` gives every cell's colour as
matplotlib draws it; `luminance()` turns those into luminances, `contrast()` into ratios against
black (0) and white (1). It prints how each choice does, then writes every count
with <DocLink lib="matplotlib" api="axes.Axes.text" /> in the better colour.

<PythonPanel code={examples.contrast} />

seaborn's <DocLink lib="seaborn" api="heatmap" /> writes the values with `annot=True` and picks
their colour itself. Give it `fmt="d"` for counts: its default, `".2g"`, writes 118 as `1.2e+02`.
plotly's <DocLink lib="plotly" api="express.imshow" /> writes them with `text_auto=True`, and
plotly.js picks the colour in the browser. matplotlib has no such option: the code loops over the
cells and states the rule. Altair has none either. It layers a text mark over the rects (see the
guides <DocLink lib="altair" guide="marks/text" /> and <DocLink lib="altair" guide="compound_charts" />),
aggregated once in <DocLink lib="altair" guide="transform/aggregate" /> so both layers share the
count, and colours the text with <DocLink lib="altair" api="api/condition" />. The test asks Vega
for the luminance of the cell's colour: its [expression
language](https://vega.github.io/vega/docs/expressions/#luminance) has `luminance()` and
`contrast()`, and `scale('color', …)` returns the colour a value gets.

<LibraryPanels code={examples.libraries} />

<TryThis>

- In the lesson, pick seaborn and look for its dark grey labels. There are four. Which cells still
  get white, though black would be better?
- Pick plotly and follow the two curves on the right: where do white and dark grey contrast
  equally, and how high is that point?
- In the first Python panel, change `cmap="viridis"` to `cmap="magma"`. Black and white fail on
  other cells now, but the better of the two still leaves none below 4.5:1: it can't.
- In the seaborn panel, delete `, fmt="d"`. What does seaborn write for N01 in April?
- In the seaborn panel, add `annot_kws={"color": "black"}` after `fmt="d"`. Your colour replaces
  seaborn's rule on every cell, on the dark ones too.

</TryThis>

**Takeaway:** a label on a coloured cell needs its own colour, chosen by the cell's luminance:
black above 0.179, white below reaches at least 4.5:1 on any background. seaborn and plotly choose
for you, but by rules that fall short on mid-tones; with matplotlib and Altair, write the rule.
