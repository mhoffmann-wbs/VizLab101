<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

A chart with twelve lines in twelve colours asks you to do the work: find the colour in the legend,
find the line, and keep doing it for every line you want to read. Colour only pops out when it is
rare (see [preattentive features](../../perception/preattentive/)): one red bird among grey ones is
found at once, one colour among twelve is not.

**Grey plus one** turns that around. Every line is drawn in grey, as context, and only the one your
chart is about gets a colour. The question decides which one. The title says what it does, and a
label at the line says which one it is, so the legend can go.

## Your turn: twelve nets, one story

The chart shows how many birds each of Skerryholm's 12 mist nets caught per month. The three reed
nets, N07–N09, stand in the reed bed only from April to September. Start with one colour per net,
as matplotlib draws it, and try to find N08. Then switch to grey plus one and pick other nets.

<Lesson />

In the default colours N08 is hard to find, for a reason you might not expect: it is the eighth net,
and the eighth colour of matplotlib's "tab10" palette is grey. The net with the story is the one
the default colours push into the background. And tab10 has only ten colours, so N11 gets N01's
blue and N12 gets N02's orange: the legend can't tell those lines apart at all.

In grey plus one, N08 is the top line from May to August at a glance, even though the whole chart
is dominated by October, when each of the three garden nets catches more than 200 birds. Three things make the one
line stand out, and only one of them is colour: it is wider, it is drawn last (on top of the grey
lines it crosses), and it carries its name at its end. With all three it still works in grey, and
for readers who see colours differently (see [colour vision deficiency](../colour-vision-deficiency/)).

## The library draws it

The code counts the birds per month and net and turns the result into a table, one column per
net (<DocLink lib="pandas" api="Series.unstack" />; a reed net's closed months stay empty, so its
line has gaps instead of falling to 0). The left Axes draws every net in matplotlib's default
colours. The right one draws the grey lines first, then N08 with `linewidth=2.5`, and
the method <DocLink lib="matplotlib" api="axes.Axes.annotate" /> writes its name a few points to the right
of its last month (<DocLink lib="pandas" api="Series.last_valid_index" />).

<PythonPanel code={examples.greyPlusOne} />

Each library has its own idiom for grey plus one, but the recipe is the same: draw the other lines
in grey, then the one in colour, last. matplotlib loops over the groups. seaborn draws the grey
lines in one call with `units=` and `estimator=None` (one line per net, not averaged; see the
docs of <DocLink lib="seaborn" api="lineplot" />), then N08 in a second call on the same Axes.
plotly express draws the grey lines with `line_group=` (one line per net, all in one colour), then
the method <DocLink lib="plotly" api="graph_objects.Figure#add_scatter" /> adds N08 on top. Altair
layers two filtered copies of one chart (see <DocLink lib="altair" guide="transform/filter" /> and
the guide <DocLink lib="altair" guide="compound_charts" />): `detail=` keeps one line per net
without giving each its own colour.

<LibraryPanels code={examples.libraries} />

<TryThis>

- In the lesson, keep "One per net" and pick N11, then N12. Which lines share their colours?
- Still in the lesson, switch to grey plus one and click through the nets. Which net is the top line
  in the most months, and which are never in the top five?
- In the first Python panel, set `highlight = "N01"`. The chart now highlights the garden net, but
  the title still says May to August. N01 is the top line in March, April and September to November:
  rewrite the title so it states what the chart now shows.
- In the seaborn panel, delete `units="net_id", estimator=None` from the first call. seaborn now
  averages the eleven grey nets month by month into a single line with a 95 % confidence band: a
  summary, no longer the context of eleven lines.
- In the Altair panel, delete the line `detail="net_id:N",`. Without it Altair counts all eleven grey
  nets together: one grey line of their total, far above N08.

</TryThis>

**Takeaway:** when a chart has one story, draw everything else in grey and give the one line a
colour, more width, the top layer and its name at the line. The question you ask decides which line
that is, and the title should say what it shows.
