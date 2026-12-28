<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

A static chart shows you that a point is odd. An interactive one can also tell you **which row** it
is, if you put that row's details into its hover label. By default the label only repeats the
point's position, the columns you mapped to x and y. Everything else you have to ask for: in plotly
with `hover_name` and `hover_data`, in Altair with a `tooltip` encoding.

## Your turn: five entries to correct

All 4,499 captures again, wing against mass, as
one <DocLink lib="plotly" api="express.scatter" /> call without colour. Five birds can't be right:
a robin, a reed warbler and a lesser whitethroat at 126 to 192 g, a yellow-browed warbler at 63 g,
and a willow warbler with an 8.2 mm wing. Every other bird with a wing under 100 mm weighs 30.7 g
at most. To correct them in the ringing log you need more than their weight. Choose what goes into
the label, hover the points (or use the table's buttons), and find out what each entry needs.

<Lesson />

- **Neither:** the template is `wing_mm=%{x}<br>mass_g=%{y}`. plotly.js puts the point's x and y
  into the placeholders, `<br>` breaks the line, and `<extra></extra>` hides the side box that would
  show the trace's name. The label tells you nothing the axes don't.
- **`hover_name="species"`:** px puts the species into the trace's `hovertext` and opens the
  label with it, in bold, then an empty line. The 192 g bird is a robin, but 538 robins were caught
  this season.
- **`hover_data=[…]`:** px copies those columns into the trace's `customdata`, one row per point, and
  adds a line `ring=%{customdata[0]}` for each, in the order you list them. Add `"ringer"` first
  and it comes first. With the ring number the label points at one bird; with the time at one
  entry, since none of the five shares its minute with another catch.
- **`"ringer"`:** the five come from three ringers, AK twice, LT twice and EB once. A slip like
  these is not one person's habit, so the fix is a question to each of them, with the time to hand.

The label works only while the pointer is on the point. Two things follow: keep what it adds out of
the chart's message (the chart has to make its point without it), and say in the text what someone
without a pointer needs. The template sets `hovermode="closest"`, so the label belongs to the point
nearest the pointer.

## The library draws it

`hover_data` decides both what the figure carries and what the label shows. To write the label
yourself, pass the columns as `custom_data` instead: px adds them to the figure, but writes no line
for them. The first `print` shows it: the template still names only the species, wing and mass.
Then <DocLink lib="plotly" api="graph_objects.Figure#update_traces" /> sets a template of your own.
`%{y:.1f}` formats the mass with one decimal (in d3-format, the notation of plotly.js), and
`%{customdata[1]}` is the second column of `custom_data`. The second `print` shows the robin's
three values, the row behind the label. Hover the 192 g bird in the drawn figure: `ROBIN SK00491`,
then `73 mm, 192.0 g`, then the time and the ringer.

<PythonPanel code={examples.template} />

The guide <DocLink lib="plotly" guide="hover-text-and-formatting" /> lists the other placeholders and formats.

Altair works the other way round: a chart has **no** tooltip until you ask for one. You add it like
any other channel in `encode`, with the columns in the order the tooltip should list them. Here they
are all six, and <DocLink lib="altair" guide="marks/circle" /> draws filled circles. Hover the
points: the tooltip lists each field with its value.

<PythonPanel code={examples.altair} />

<TryThis>

- In the Altair script, delete the `tooltip=[…]` line and run it: hovering shows nothing. Then
  write `mark_circle(size=20, tooltip=True)`: the tooltip comes back with the fields you encoded,
  `wing_mm` and `mass_g`, and nothing else.
- In the Altair script, replace the last entry of the tooltip list with
  `alt.Tooltip("mass_g", format=".1f", title="mass (g)")`. <DocLink lib="altair" api="channels/Tooltip" /> takes
  a format and a title, so the tooltip now reads `mass (g)` with one decimal.
- In the lesson, pick `hover_name="species"` and no `hover_data`. In the panel, add
  `, hover_data={"wing_mm": False, "ring": True}` after `hover_name="species"`. A dict drops a
  column from the label (`False`) or adds one (`True`): the label reads `ROBIN`, `mass_g=192`,
  `ring=SK00491`.

</TryThis>

**Takeaway:** a hover label shows what you put into it. In plotly, `hover_name` gives the label a
title and `hover_data` adds columns, in the order you list them (`custom_data` carries them without
a line, for a `hovertemplate` of your own). Altair shows no tooltip until you encode `tooltip=`. Use
the label to find the row behind a point, not to carry the chart's message.
