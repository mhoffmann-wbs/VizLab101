<script>
	import Lesson from './Lesson.svelte';
	import Lines from './Lines.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	const libs = { plotly: examples.lines, altair: examples.linesAltair };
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

## Three lines, one date: which box?

A label on a scatter plot belongs to one point. On a line chart a reader asks a different question:
what was every line doing on this date? The station's captures per day, split by the migration
strategy of the species, make three lines: 1,523 long-distance birds, 352
residents and 2,624 short-distance birds. On 14 October the short-distance line jumps to 278
captures while the other two stay at 8 and 0. The spike hides the small lines, so one label for one
line is not enough to read the day.

plotly has a setting for exactly this: `layout.hovermode`. The template's default, `"closest"`,
shows the box of the one point nearest the pointer. `"x"` shows one box per line at the date under
the pointer, and `"x unified"` puts all lines in one box under the date.

## Your turn: one box or three

Pick a hovermode, then move along the season: point at the chart, or use the slider, which you can
move with the arrow keys. In `"closest"` the box belongs to one line, which you choose with the last
switch or by pointing at it. The second switch changes the label: px's default one, or a date
format. The text below the chart says what the box says, and the last lines are the Python that
makes it.

<Lines />

- **`"closest"`:** one box, for the line nearest the pointer. On 14 October it says 278 for
  short-distance and nothing about the other two lines, which barely rise above the
  floor.
- **`"x"`:** plotly.js draws one box per line, and one for the date. With px's default label each
  box repeats `strategy=…`, `day=…` and `captures=…`: nine lines of text for three numbers.
- **`"x unified"`:** one box, the date on top and a line per strategy. The box is narrow only if
  you shorten the label: with `hovertemplate="%{y}"` each line reads `name : value`.
- **The date:** a date axis shows `Oct 14, 2026` by default, in English whatever the page's
  language. A d3 time format changes it: `%{x|%d %b}` inside a `hovertemplate` gives `14 Oct`, and
  `hoverformat="%d %b"` on the x axis changes the date in the heading (and in the `%{x}` of px's
  default label).

## The library draws it: hovermode and date formats

The script counts the captures per day and strategy with <DocLink lib="pandas" api="crosstab" />
(`strategy` is looked up in the species table), so a strategy that caught nothing on a day gets a 0,
not a gap in its line. It draws them with <DocLink lib="plotly" api="express.line" />, whose
`line_dash` gives the three lines three dashes so colour is not the only signal. The first two
`print`s show that the figure has no `hovermode` of its own (the template's `"closest"` applies) and
the default label. <DocLink lib="plotly" api="graph_objects.Figure#update_layout" /> sets the mode,
and <DocLink lib="plotly" api="graph_objects.Figure#update_traces" /> and <DocLink lib="plotly" api="graph_objects.Figure#update_xaxes" /> set the label and the date format
of the heading. Hover the chart: the box is headed with the date you point at, `14 Oct` for example, and has one line per strategy.

Altair has no hovermode. A tooltip belongs to the one mark under the pointer, which is closer to
`"closest"`, so `mark_line(point=True)` puts a point on every day and each point carries the tooltip
of its own line. Showing all three strategies at once takes a selection and a layer of rules, as
in the <DocLink lib="altair" guide="interactions/index" /> guide. The date is a field of type `:T`; <DocLink lib="altair" api="channels/Tooltip" /> takes the same d3 time format `"%d %b"`.

<LibraryPanels code={{ plotly: examples.lines, altair: examples.linesAltair }} start="plotly" />

### The time-zone question

`caught_at` has no time zone: the file says `2026-03-15 08:32:00`, and `floor("D")` keeps a plain
datetime. plotly.js shows the text it is given. Vega-Lite (Altair) first parses it, and a date that
comes without a zone could shift by the viewer's UTC offset. What happens depends on how the date
arrives:

- Altair writes `"2026-03-15T00:00:00"` into the spec. A browser reads that form as local time and
  Vega-Lite formats it as local time, so the tooltip says `15 Mar` wherever the viewer is.
- A date-only string such as `"2026-03-15"` (a `day` column you have turned into text with
  `strftime`) is read as **UTC** midnight and shown in the viewer's zone: `15 Mar`
  in Berlin or Tokyo, but `14 Mar` in Los Angeles.
- A `utc` time unit (`timeUnit="utcyearmonthdate"`) reads the local midnight as if it were UTC: in
  Tokyo or Berlin the first day comes out as `14 Mar`. Leave it out for zone-less data.

So: keep the column a zone-less datetime (`parse_dates`), and use `utc` only when the timestamps
really are UTC. The two label formats are the same string in both libraries. We ran Vega-Lite's
runtime, the one vega-embed uses, with the clock set to four zones; plotly.js we checked in Chrome
with its clock set to Los Angeles and to Tokyo.

<TryThis>

- In the plotly script, change `"x unified"` to `"closest"` and hover the spike: one box, 278. Change
  it to `"x"`: three boxes with px's long default label, and a fourth for the date.
- With `"closest"`, replace `hovertemplate="%{y}"` with
  `hovertemplate="%{x|%d %b}: %{y}<extra>%{fullData.name}</extra>"`. The box reads `14 Oct: 278`, and
  the line's name sits beside it (that is what `<extra>` is for).
- Delete the `fig.update_xaxes(hoverformat="%d %b")` line. The heading of the unified box goes back
  to `Oct 14, 2026`.
- In the Altair script, change the format to `"%d %b %H:%M"`: every tooltip ends in `00:00`, since
  the data has no time of day. Then add `daily["day"] = daily["day"].dt.strftime("%Y-%m-%d")` above
  `chart =`: the same chart, but a browser on Central European time now reads `15 Mar 01:00` and one on US
  Pacific time `14 Mar 17:00`.

</TryThis>

**Takeaway:** a hover label shows what you put into it. In plotly, `hover_name` gives the label a
title and `hover_data` adds columns, in the order you list them (`custom_data` carries them without
a line, for a `hovertemplate` of your own). Altair shows no tooltip until you encode `tooltip=`. Use
the label to find the row behind a point, not to carry the chart's message. On a line chart,
`hovermode="x unified"` answers "what was everything doing on this date?" in one box, if you shorten
the label; set its date with a d3 time format (`%{x|%d %b}` in a `hovertemplate`, `hoverformat` on
the axis, `alt.Tooltip(..., format=…)` in Altair). Keep dates zone-less datetimes: a date-only string or
a `utc` option can move the day in another zone.
