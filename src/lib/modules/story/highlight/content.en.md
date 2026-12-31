<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

A chart with all its bars in one colour holds the answers to many questions and shows none of them. A
highlight picks one: the bars your chart is about get a colour, the rest go grey. In
[grey plus one](../../colour/grey-plus-one/) you met the recipe for one line among twelve. This module
is about the step before it: **which** bars to light up. The chart doesn't decide that. Your question
does, and the same chart takes a different highlight for each question.

A highlight can be one bar, a group of bars that share a property, or every bar that meets a
condition on its number. In code it is always the same thing: a True/False column, computed from
the question.

## Your turn: one chart, three questions

The chart shows how often each of the 25 species was caught at Skerryholm in 2026, most-caught first.
Pick a question and see which bars light up. Then click any bar to ask about that species.

<Lesson />

The three questions light up three different sets of bars in the same chart. For the first, the
highlight hardly matters: the robin is on top already, because the bars are sorted by count. Sorting
answers "which is largest?" by itself. The second question is where a highlight earns its place. The
eleven long-distance migrants sit at places 3 to 25, mixed in with the others, and no sort by count
can put them together. Colour groups them without moving a bar, so you can see at once that only one
of them, the willow warbler, is in the top six, and that the two least-caught species are long-distance
migrants too. The third question picks bars by their number, not by their name: change the threshold
and the set changes.

In each case the lit bars also carry their numbers and the title states the answer. The colour points,
the numbers and the title say what it points at. Colour is never the only signal, and a reader who
can't tell your blue from your grey still gets the finding.

## The library draws it

First the three answers, from one table of counts: one row per species with its name, its strategy
and its captures (<DocLink lib="pandas" api="DataFrame.join" /> puts the counts
of <DocLink lib="pandas" api="Series.value_counts" /> next to the species table, matched on the species
code).

<PythonPanel code={examples.numbers} />

Now the chart with the second question. The highlight is one line of pandas,
`counts["highlight"] = counts["strategy"] == "long-distance"`, and the title is computed from the same
column, so the two can't disagree. A second column, `label`, holds the number of each lit bar and an
empty text for the others. Each library turns the True/False column into two colours its own way:

- **matplotlib**: <DocLink lib="pandas" api="Series.map" /> turns True and False into a colour per bar,
  and <DocLink lib="matplotlib" api="axes.Axes.barh" /> takes the list as `color=`. barh draws the first
  bar at the bottom, so <DocLink lib="matplotlib" api="axes.Axes.invert_yaxis" /> puts the robin on top.
  The method <DocLink lib="matplotlib" api="axes.Axes.bar_label" /> writes the `label` column next to
  the bars.
- **seaborn**: `hue="highlight"` with a `palette` that names a colour for True and for False. The
  function <DocLink lib="seaborn" api="barplot" /> desaturates its colours by default (`saturation=0.75`), which
  turns `#1f77b4` into a duller `#3274a1`; `saturation=1` keeps the colour you asked for. The grey has no
  saturation to lose. `legend=False`, since the title says what the colour means. seaborn draws one
  group of bars per hue value, False first, so `ax.containers[1]` holds the lit bars to label.
- **plotly**: <DocLink lib="plotly" api="express.bar" /> with `color="highlight"` and a
  `color_discrete_map` splits the bars into two traces, one per value. Each trace adds its categories in
  its own order, so `category_orders` keeps the sort by count; plotly express turns that list around on
  a y axis, so the first species ends up on top. `showlegend=False` hides the legend
  ("highlight: False, True"), which would only repeat the title. `text="label"` with
  `textposition="outside"` writes the numbers past the ends of the bars.
- **Altair**: no colour scale at all. <DocLink lib="altair" api="api/when" /> sets the colour of each bar
  from a condition on its row, `alt.datum.highlight`, with fixed colours
  from <DocLink lib="altair" api="api/value" />. `sort=None` on y keeps the order of the rows, which pandas
  has sorted already. The numbers are a text layer on the same data, with the `label` column as text.

<LibraryPanels code={examples.libraries} />

<TryThis>

- In the matplotlib panel, ask the third question: `counts["highlight"] = counts["count"] < 60`. The four
  bars at the bottom light up, but the title still talks about long-distance migrants. Rewrite it from
  `lit`: `title = f"{len(lit)} species with fewer than 60 captures each"`.
- Ask about one species: `counts["highlight"] = counts["name"] == "Robin"`. The robin is already the top
  bar: here the sort did the work, and the highlight only confirms it.
- In the seaborn panel, delete `saturation=1,`. The blue turns duller (`#3274a1`); the grey stays as it
  is.
- In the plotly panel, delete the `category_orders` line. Each trace now brings its own categories, grey
  first: the robin drops to the bottom and the eleven blue bars stack up in a block above the grey ones,
  the wheatear on top.
- In the Altair panel, delete `sort=None, `. Altair sorts the names A–Z, and the highlighted bars are
  scattered in a new way that means nothing.

</TryThis>

**Takeaway:** decide what your chart answers before you decide what to colour. Write the highlight as a
condition on the data (one bar, a group, a threshold), compute the title from the same condition, and
give the lit bars their numbers, so colour is never the only signal.
