<script>
	import Lesson from './Lesson.svelte';
	import Groups from './Groups.svelte';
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

## Two groupings at once: side by side or on top

Sometimes each category splits again. The station ages every bird it rings: a first-year hatched this
year, an adult before. Six species and two ages make twelve numbers. Bars with a colour per age can show
them in two ways. **Grouped** bars put the ages side by side within each species, each bar standing on 0.
**Stacked** bars draw one bar per species with the ages piled on top of each other. A third form does
without bars: a **dot plot** gives each species a line and marks the two counts on it as points.

## Your turn: three questions, three charts

Each question asks for a species: click it. Switch the chart between the questions, or answer the same
question in all three and notice which one makes you look longer.

<Groups />

The grouped bars answer questions _within_ a species. The adults' bar and the first-years' bar stand
next to each other on the same baseline, so the great tit stands out as the only species whose left bar
is taller: 32 adults, 21 first-years. In the stacked bars only the adults start at 0. The first-years
float on top of them, so you compare a segment's length with a bar's height, and the wren's 65 adults
and 68 first-years are hard to tell apart.

Stacked bars answer a different question better: the total. The robin's bar is the tallest, 538 birds
in all. In the grouped chart you would have to add two bars in your head. The dot plot keeps the
comparison within a species with less ink: the line between the two marks _is_ the difference, so the
wren's is the shortest. Since a dot's position carries the value, not a bar's length, a dot plot's axis
doesn't even have to start at 0.

So group when the comparison inside each category matters, stack when the total matters (and read only
the bottom segment exactly), and try dots when the bars get crowded.

## The library draws it: grouped bars

Here are the grouped bars in all four libraries. Colour alone stacks in plotly and Altair, so each
library needs one extra instruction to put the ages side by side:

- **matplotlib** has no grouped bar chart. <DocLink lib="matplotlib" api="axes.Axes.bar" /> draws one
  age at a time at the x positions you give it, so the code places the slots itself: `np.arange` numbers
  the species 0 to 5, each age gets half of 0.8 and is shifted left or right of that number, and the
  call <DocLink lib="matplotlib" api="axes.Axes.set_xticks" /> writes the species back under the numbers.
- **seaborn**: <DocLink lib="seaborn" api="countplot" /> with `hue="age"` puts the ages side by side by
  itself: `dodge=True` is its default.
- **plotly**: <DocLink lib="plotly" api="express.bar" /> with `color="age"` stacks (its default is
  `barmode="relative"`); `barmode="group"` groups (<DocLink lib="plotly" guide="bar-charts" />).
- **Altair**: `color="age:N"` stacks too. `xOffset="age:N"` gives each age its own slot in the species'
  band: the channel is <DocLink lib="altair" api="channels/XOffset" />, an offset within the x band.

<LibraryPanels code={examples.grouped} />

<TryThis>

- In the lesson, answer "closest in number" in the stacked chart, then switch to the dots. The wren's
  line between 65 and 68 is the shortest by far.
- In the **plotly** panel, delete `barmode="group", ` and run it again: the first-years now stand on top
  of the adults, and the robin's bar reaches 538.
- In the **Altair** panel, delete the line `xOffset="age:N",`: Altair stacks the two ages as well.
- In the **seaborn** panel, add `dodge=False` to the `countplot` call. seaborn doesn't stack: both bars
  stand on 0 in the middle of the species, the first-years drawn over the adults. Only at the great tit
  does the adults' bar show above them.

</TryThis>

**Takeaway:** sort the bars by value unless the categories have their own order, and lay them down when
the names are long. Then check where your library puts the first bar. With two groupings, group the
bars to compare within a category and stack them to compare totals.
