<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

matplotlib and seaborn hand you a picture. plotly hands you a **figure**: a description of the
chart that plotly.js draws in the browser, with a label when you hover a point, zoom when you drag a
box and a legend you can click. The figure is data, a list of **traces** (each one a set of marks
with its own name, colour and points) and a **layout** (axes, legend, title). The guide <DocLink lib="plotly" guide="figure-structure" /> describes both.

Plotly Express (`px`) writes that figure for you in one call. You hand it a DataFrame and say which
column goes on which channel, as you would in seaborn; px then splits the rows into traces. How it
splits them decides what you can do with the figure later, because the legend works on traces:
whatever ended up in one trace is shown and hidden together.

## Your turn: what weighs 192 g?

All 4,499 captures of the season, wing against mass, with
one <DocLink lib="plotly" api="express.scatter" /> call. Four in five weigh under 32 g, the thrushes up
to 125 g, and one bird sits alone at 192 g. Put a column on `color`, hover the points and click the
legend: find out which species that bird is.

<Lesson />

- **No colour:** one trace with no name, and no legend. The hover label says `wing_mm=73` and
  `mass_g=192`, all that the trace holds. With more than 1,000 rows px draws with WebGL, so the
  trace is a `scattergl`, not a `scatter`.
- **`color="age"`:** two traces, `first-year` and `adult`, in the order the file lists them (the
  first capture is a first-year robin). Each trace gets the next colour of the template's
  _colorway_: blue `#636efa`, then red `#EF553B`. Click one in the legend and its birds go; click
  again and they come back.
- **`color="species"`:** 25 traces, one per species, in order of first appearance. The colorway has
  only 10 colours, so species 11 and 21 start it again: every colour stands for two or three
  species. ROBIN, CHIFF (chiffchaff) and LESWH (lesser whitethroat) are all the same blue, and the
  bird at 192 g is one of them. Hover it (`species=ROBIN`), or click ROBIN away. The axes then fit
  what's left, and the top is a 131 g reed warbler. Neither weight is possible: the robins'
  median is 18.2 g, the reed warblers' 12.0 g. Both look like a slipped decimal point, and the chapter on a
  guided EDA comes back to them.
- **Double-click** an entry and that species is shown alone; double-click again and all 25 come
  back. Show WILWA alone and the axes shrink to the willow warblers, and one of them sits at an
  8.2 mm wing and 63 g: wing and mass typed into each other's column.
- **`color="fat"`:** fat is a number, so px makes **one** trace again. Its `marker.color` holds
  every bird's score, and a colour axis maps 0 to 7 onto plasma, the template's sequential scale.
  A colour bar replaces the legend, and there is nothing to click.

## The library draws it

`fig.data` is the list of traces. The script prints one line per trace: its name, its type, how
many birds it holds and its colour. Then it ends with `fig`, so the panel draws the figure with
plotly.js: click the legend, drag a box to zoom, double-click the plot to zoom back out.

<PythonPanel code={examples.traces} />

25 traces, all `scattergl`. The same ten colours come round two or three times: `#636efa` for
ROBIN, CHIFF and LESWH.

px saves you a loop. Without it you build the figure yourself
from <DocLink lib="plotly" api="graph_objects.Figure" />: group the rows by species in the order
they appear, add one <DocLink lib="plotly" api="graph_objects.Scattergl" /> per group
with <DocLink lib="plotly" api="graph_objects.Figure#add_trace" />, and take the colours from the
template, starting over after ten. The last line compares the result with px's traces.

<PythonPanel code={examples.byHand} />

`True`: the 25 traces are the same, down to the name, the colour and the hover text. That's all
px does with a column on `color`: one group, one trace. The guide <DocLink lib="plotly" guide="discrete-color" /> lists the other colour sequences, and <DocLink lib="plotly" guide="legend" /> shows what else the legend can do.

<TryThis>

- In the first script, add `color_discrete_sequence=px.colors.qualitative.Alphabet` to the
  `px.scatter` call. That sequence has 26 colours, so all 25 species get one of their own. Can you
  still tell 25 colours apart?
- In the first script, add `render_mode="svg"`. Every trace is now a `scatter`, drawn as SVG
  rather than WebGL. For 4,499 points it still works; the guide <DocLink lib="plotly" guide="performance" /> says when WebGL pays off.
- In the lesson's panel, pick `color="species"` and add
  `fig.update_traces(visible="legendonly", selector=dict(name="ROBIN"))` before the last line. The
  figure opens with ROBIN already clicked away: greyed in the legend, missing from the plot, and the y axis ending at about 140 g instead of 205.

</TryThis>

**Takeaway:** a plotly figure is a list of traces plus a layout, and px makes one trace per level of
a text column on `color` (one trace for a number, with a colour bar). The legend hides and isolates
traces, and the axes fit whatever is still visible. With more levels than the colorway has colours,
colours repeat: hover or click the legend before you trust a colour. The overview <DocLink lib="plotly" guide="plotly-express" /> lists every px function.
