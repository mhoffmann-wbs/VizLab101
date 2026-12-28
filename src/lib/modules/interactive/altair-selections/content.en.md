<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Two charts of the same rows answer more together than apart, if a choice in one shows up in the
other. Drag across a few days on a timeline, and a second chart shows only the birds of those days.
That is **linked brushing**. In Altair the link is part of the chart: a **selection** is a named
parameter, one chart lets you set it (`add_params`), and any chart can use it, to colour its marks
or to filter its rows.

## Your turn: which birds make the peaks?

Above: the captures per day, 15 March to 15 November, as `mark_bar` over
`yearmonthdate(caught_at)`, with an interval selection on
x, <DocLink lib="altair" api="api/selection_interval" />. Below: all 4,499 captures, wing against
mass. You know the two clouds from the earlier modules: small birds with wings of 45 to 100 mm, and
the thrushes above 100 mm. Brush a month (drag across the days, or use the buttons) and watch which
cloud it fills. Then switch how the scatter plot follows the brush.

<Lesson />

- **No brush:** the selection is empty, and an empty selection lets every row through
  (`empty=True` is the default). All bars and all birds are blue.
- **May:** 472 birds from 30 days, and only 7 of them have a wing over 100 mm. The spring peak
  belongs to the small birds: willow warblers, garden warblers, blackcaps.
- **October:** 1,394 birds, and 456 of them (a third) are thrushes: redwings, blackbirds, song
  thrushes. In August there is one bird over 100 mm, and the willow warbler with the 8.2 mm wing
  (the swapped entry) turns blue.
- **14 October**, the busiest day by far: 286 birds, again a third of them thrushes. The fall
  brought down more birds, not other birds.

The three links show the same birds in different frames.
**Colour** (`color=alt.when(brush).then(…).otherwise(…)`) keeps every bird in its place and the axes
as they are for the season. But Vega draws the points in the order of the rows, which is the order
of time, so the grey birds of later days cover May's blue ones, and you can hardly tell which cloud
they fill. **On top** fixes that with two layers of the same chart: every bird in grey, then a
second layer with `transform_filter(brush)` in the circle's default blue, drawn after the first.
Same axes, and the brushed birds lie on top. **Filter** (`transform_filter(brush)` alone) drops the
other birds, and the axes fit the ones left: August's birds fill a chart of 0–110 mm and 0–65 g.
That shows more detail but loses the comparison with the season.

One detail decides what a brush catches. Vega stores the brush as two dates on the field the bars
are drawn from, the start of each day, and a bird is in the brush when the start of its day is.
So a bar counts when the brush covers its **left edge**. A brush from noon on 14 October to noon on
15 October selects only the 157 birds of 15 October, not the 286 of the 14th. That is why the code
of the lesson ends each brush at noon of its last day: ending at midnight would add the next day.

## The library draws it

The lesson's panel holds the code for your brush, with the brush as the selection's `value`, so the
chart opens with it. Drag across the drawn chart to brush it yourself. The colour comes
from <DocLink lib="altair" api="api/when" />: `alt.when(brush)` is the test, `then` the value for the
rows that pass, `otherwise` the value for the rest, each
an <DocLink lib="altair" api="api/value" />. The dates in `value`
are <DocLink lib="altair" api="core/DateTime" /> objects, and `days & birds` stacks the two charts into
a <DocLink lib="altair" api="toplevel/VConcatChart" />. For the layers, `base` holds what both share,
and <DocLink lib="altair" api="api/layer" /> draws them in the order you list them.

What does Python know of the brush? Nothing. Altair writes the selection into the spec as a
parameter called `brush`, and the charts name it: the colour as a condition, the filter as a
transform. The panel below prints those three entries of the spec. The brushing itself runs in the
browser: Vega, in JavaScript, keeps the brush and tests every row against it.

<PythonPanel code={examples.spec} />

The guide <DocLink lib="altair" guide="interactions/parameters" /> covers conditions, filters and the
other kind of selection.

<TryThis>

- In the lesson, choose no brush. In the panel, write `empty=False` into the selection:
  `alt.selection_interval(name="brush", encodings=["x"], empty=False)`. Now an empty selection lets
  no row through: all birds are grey until you brush, and with the filter the scatter plot is empty.
- Replace `alt.selection_interval` by `alt.selection_point` (and leave `encodings=["x"]`).
  A <DocLink lib="altair" api="api/selection_point" /> selects what you click: click the bar of
  14 October and its 286 birds turn blue. Shift-click adds more days.
- Add `.interactive()` after the scatter plot's `.properties(…)`. It adds an interval selection
  bound to the scales: dragging pans the scatter plot, the mouse wheel zooms it
  (<DocLink lib="altair" guide="interactions/bindings_widgets" />).

</TryThis>

**Takeaway:** a selection is a named parameter: `add_params` lets one chart set it, and other charts
use it with `alt.when(…)` (colour, the frame stays, but rows later in the table cover the brushed
ones), a filtered layer over a grey one (the brushed birds on top) or `transform_filter` (filter,
the axes refit).
An empty selection selects everything unless you say `empty=False`. Vega keeps the brush in the
browser; Python only writes the spec.
