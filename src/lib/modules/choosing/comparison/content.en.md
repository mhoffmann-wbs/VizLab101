<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

A comparison asks which group has more, how much more, and where each group stands among the others.
Which species does the station catch most often? Is it the chiffchaff or the blackcap? Bars answer this
kind of question well, because you read them by position along one common scale, the encoding you read
most accurately (see the module on encodings in chapter 2).

But a bar chart can still make the comparison hard. With 25 species, two decisions matter as much as the
bars themselves: the **order** of the bars and their **direction**.

## Your turn: find a species by its place

The chart shows how often each of the 25 species was caught in 2026. The task asks for a place: the 5th
most caught species, for example. Click its bar. Try it in all three orders:

- **As in the table**: the order of the species list, which is taxonomic, the way bird books list them.
- **A–Z**: sorted by the English name.
- **By count**: the most-caught species first.

Then lay the bars down and compare.

<Lesson />

In the table's order you have to compare every bar with every other one to find a place. A–Z doesn't help
either: it is the right order for looking up a species you already know by name, but it says nothing about
size. It even groups species by an accident of naming: five "Common …" species stand together. Sorted by
count, the place is just the position: count five bars from the left, or from the top.

Standing bars force the long names into a slant. Lying bars give every name a line of its own that you read
like text, and 25 of them fit down the page. Use horizontal bars when the labels are long or there are many
of them.

Sorting has one exception. When the categories have an order of their own, keep it: months, fat classes
0 to 8, age groups. Sorting March, April and May by count would destroy the question "how does it change
from month to month?".

## The library draws it

Here is the sorted chart in all four libraries, with the species codes from `captures.csv` as labels. Two
things differ between them: where the sorting happens and which end the first bar goes to.

- **Sorting**: matplotlib, seaborn and plotly draw the categories in the order they get them, so pandas
  counts with `groupby("species").size()` (<DocLink lib="pandas" api="api.typing.DataFrameGroupBy.size" />)
  and sorts with <DocLink lib="pandas" api="Series.sort_values" />. `value_counts()` gives you the same
  sorted counts in one step (<DocLink lib="pandas" api="Series.value_counts" />). seaborn takes the
  sorted species as its `order=`. **Altair** sorts in the encoding: `sort="-x"` on the y channel means "by
  the value on x, largest first" (<DocLink lib="altair" guide="encodings/channel_options" label="sort" />).
- **Direction**: matplotlib's <DocLink lib="matplotlib" api="axes.Axes.barh" /> and plotly's
  bars (<DocLink lib="plotly" api="express.bar" /> with `orientation="h"`) put the first category at the
  bottom, as a y axis counts upwards. So the code turns their axes round: matplotlib
  with <DocLink lib="matplotlib" api="axes.Axes.invert_yaxis" />, plotly with
  `update_yaxes(autorange="reversed")` (<DocLink lib="plotly" api="graph_objects.Figure#update_yaxes" />).
  seaborn's <DocLink lib="seaborn" api="countplot" /> and Altair put the first category on top, like a list.

<LibraryPanels code={examples.libraries} />

<TryThis>

- In the lesson, keep the table's order and decide: which is caught more often, the chiffchaff or the
  blackcap? Then sort by count. The chiffchaff wins, 334 to 323, places 5 and 6. In the table's order two
  other species stand between them.
- In the **matplotlib** panel, delete the `ax.invert_yaxis()` line and run it again. ROBIN, the most-caught
  species, is now at the bottom. In the **plotly** panel, delete the `update_yaxes` line: the same.
- In the **Altair** panel, change `sort="-x"` to `sort="x"`. Now WHEAT (the wheatear, 27 captures) is
  on top. Delete `sort="-x"` altogether and the species go A–Z by code: BLABI, the blackbird, comes
  first.
- In the **plotly** panel, look at the names: plotly labels only every second species, because 25 names
  don't fit its default height of 450 px. Add `fig.update_layout(height=650)` before `fig.show()`
  (<DocLink lib="plotly" api="graph_objects.Figure#update_layout" />) and all 25 appear.

</TryThis>

**Takeaway:** sort the bars by value unless the categories have their own order, and lay them down when
the names are long. Then check where your library puts the first bar.
