<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Most charts go out with a title that names what they are: "Captures per month by migration strategy". That
is a label. It tells your reader what the axes hold, but not what you saw in them, so they have to find the
point alone, and they may find another one or none.

A chart made to be read by others can do better: its title **states the finding**, in a sentence, the way a
newspaper headline does. The label doesn't disappear. It moves to the subtitle, where it still says what,
where and when.

A finding title makes a promise, though: the chart has to show it. A title that names a cause the chart has no
data for, or one the lines contradict, is worse than a label, because the reader trusts the title first.

## Your turn: one chart, six titles

The chart below is the same every time: all 4,499 captures of 2026, counted per month, one line per migration
strategy. Pick a title. With anything but the label, the label moves under it as the subtitle. Read the
verdict, then try the next title.

<Lesson />

Three of the titles are findings, and all three are true. The chart holds more than one story, and the title
picks the one your reader sees: the October rush, the two passages of the long-distance migrants, or the
quiet summer in which residents outnumber migrants. The wind title states a cause the chart has no data for,
and "Captures rise through the year" is what a quick look at the October peak suggests, but May falls to June
and October falls to November.

## The library draws it

First the numbers a title should rest on. The function <DocLink lib="pandas" api="crosstab" /> counts
the captures per month and strategy, months without a bird of a strategy included as 0:

<PythonPanel code={examples.numbers} />

October has 1,394 of the 4,499 captures, 31 % of the year, and 96 % of them are short-distance migrants. So
the title can say so.

Here is the chart with that finding as its title and the label as its subtitle, in all four libraries. Every
library has a slot for the title, but only two have one for the subtitle:

- **matplotlib** has no subtitle. The usual way round is two titles:
  the figure's, with <DocLink lib="matplotlib" api="figure.Figure.suptitle" />, for the finding, and the Axes',
  with <DocLink lib="matplotlib" api="axes.Axes.set_title" />, for the label. By default matplotlib centres a
  title (`axes.titlelocation` is `"center"`) and sets it at 12 pt in normal weight; the code puts both on the
  left and the finding in bold.
- **seaborn** draws on a matplotlib Axes, so it is the same two calls. <DocLink lib="seaborn" api="lineplot" />
  returns the Axes, and `ax.figure` is its figure.
- **plotly**: <DocLink lib="plotly" api="express.line" /> takes `title` and `subtitle`. Its default template
  already puts the title near the left edge (`x = 0.05`).
- **Altair**: the chart's `title` takes an <DocLink lib="altair" api="core/TitleParams" /> with a
  `subtitle`. Vega-Lite centres both by default, the title in bold at 13 px and the subtitle at 12 px;
  `anchor="start"` moves them to the left.

<LibraryPanels code={examples.libraries} />

Why left? Your reader starts reading at the top left. A title there is read before the chart, and a centred
one over a wide chart is easy to skip.

<TryThis>

- Take `fontweight="bold"` out of the matplotlib code and set the subtitle's `color` to `"black"`. Now title
  and subtitle look alike, and the eye no longer knows which line to read first.
- Remove `anchor="start"` from the Altair code: title and subtitle move to the middle of the chart.
- Write the title for the long-distance migrants: in the first panel, print `counts["long-distance"]`. May has
  356 and August 601, with 31 in June between them, so "Long-distance migrants pass twice: in May and in
  August" holds.
- Check the summer title in the same table: June has 62 residents against 31 + 1 = 32 migrants, July 82
  against 44 + 0 = 44.

</TryThis>

**Takeaway:** write the finding in the title, as a sentence, and move the label into the subtitle. Then check
the title against the chart: it may only say what the chart shows. A cause needs a chart with the cause in it.
