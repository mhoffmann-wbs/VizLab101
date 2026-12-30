<script>
	import Lesson from './Lesson.svelte';
	import Jobs from './Jobs.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Every interactive feature asks the reader to do something: point, click, drag, press play. That
pays off when the reader brings a question you can't foresee: which bird is this, which days were
they, where is my ring. It fails when the message is yours and fixed, and wherever nothing answers
a pointer: a printed report, a slide, a PDF, a screenshot in a chat. Ben Shneiderman's rule for
interactive displays puts it in order: overview first, zoom and filter, then details on demand.
Interaction serves the last two steps. The overview, and the finding, have to be on the page.

## Your turn: the paper test

The five impossible birds from the hover module, in the same `px.scatter` of all 4,499 captures.
Read the chart on a screen, then on paper, and switch on what should carry the five: the hover
label, a title, a highlight, an annotation per bird. Below the chart, three questions say what a
reader gets from each version.

<Lesson />

- **Hover label alone:** on a screen it names species, ring and time, but only for the point under
  the pointer, so the reader has to find the right five among 4,499 first. On paper it is gone.
  The label can tell the reader what a point is, never where to look.
- **Title:** the first thing anyone reads. `title="Five of the 4,499 captures can't be right"` in
  `px.scatter` states the finding instead of naming the axes, and it prints.
- **Highlight:** with <DocLink lib="plotly" api="graph_objects.Figure#update_traces" /> the marker
  colour becomes a Series, crimson for the five and darkgrey for the rest, mapped from an `error`
  column. The figure keeps its one `scattergl` trace, and the eye goes to the five first. Colour
  should never be the only signal, which is one more reason for the labels (see grey plus one in
  the colour chapter).
- **Annotations:** one <DocLink lib="plotly" api="graph_objects.Figure#add_annotation" /> per bird.
  `ax` and `ay` put the text that many pixels away from the point (y counts down), `xanchor="left"`
  starts it there, and the template draws the link as a plain line (`arrowhead=0`). plotly places
  nothing for you: the reed warbler (131 g) and the lesser whitethroat (126 g) lie 5 g apart, so
  their offsets go up and down by hand, and the willow warbler's text would run into the
  yellow-browed warbler on the same 63 g, so it goes below. That is what paper costs: a hover label appears where the
  pointer is, a printed label wherever you put it.

With title, highlight and annotations the chart makes its point on a screen and on paper. The hover
label still adds the time of capture for whoever has a pointer: interaction as an extra, not as the
carrier of the message. The guide <DocLink lib="plotly" guide="text-and-annotations" /> shows more ways to place text.

## Six jobs at the observatory

Static or interactive is not a matter of taste but of the job. For each one, pick the form that
serves it. Sometimes the answer is no chart at all.

<Jobs />

Interaction wins where the question comes from the reader: exploring a season you don't know yet,
looking up one's own bird, many readers with many questions. A static chart wins where the question
is yours and the answer known, where the medium has no pointer, and where the reader has to compare
states: side by side the eye compares, an animation leaves it to memory.

## The library draws it

Interaction also has a price in bytes. <DocLink lib="plotly" api="graph_objects.Figure#write_html" />
writes the figure into one HTML file that works without Python, and by default it puts all of
plotly.js inside: 5,009 kB for one scatter. `include_plotlyjs="cdn"` leaves the library out and
loads it from `cdn.plot.ly` instead: 293 kB, but the chart stays blank without a network. Those
293 kB are the data: every one of the 4,499 points with its species, ring and time, so whoever gets
the file gets the rows. Altair's `chart.save` (see <DocLink lib="altair" guide="saving_charts" />)
writes a page that loads Vega from `cdn.jsdelivr.net`, and it puts the whole DataFrame into the
spec, all 12 columns, though the chart uses five: 1,010 kB.

<PythonPanel code={examples.weight} />

The guide <DocLink lib="plotly" guide="interactive-html-export" /> lists the other options of `include_plotlyjs`.

The paper copy in matplotlib: the same highlight, the labels with the method <DocLink lib="matplotlib" api="axes.Axes.annotate" />,
placed by hand in points from each bird (`textcoords="offset points"`), and the finding as the
title. Then <DocLink lib="matplotlib" api="figure.Figure.savefig" /> writes it as a PNG of well
under 100 kB that goes into any report, email or slide. Under "Saved files" the panel shows it as it is on disk, at
200 dpi.

<PythonPanel code={examples.paper} />

<TryThis>

- In the first script, add `fig.write_image("captures.png")` after the second `write_html`. plotly
  answers with a `RuntimeError`: a static image of a plotly figure needs the Kaleido package
  (<DocLink lib="plotly" guide="static-image-export" />), which isn't installed here. Altair's
  `chart.save("captures.png")` asks for `vl-convert-python` the same way.
- In the first script, write `alt.Chart(captures[["species", "ring", "caught_at", "wing_mm", "mass_g"]])`:
  with the five columns the chart uses, Altair's file shrinks from 1,010 to 496 kB.
- In the matplotlib script, save `fig.savefig("captures.svg")` instead. The SVG is about half a
  megabyte: in a vector file every one of the 4,499 dots is an element of its
  own.

</TryThis>

**Takeaway:** interaction helps when the reader brings the question: details on demand, filters,
a brush, one's own row. The message itself goes on the page, in the title, a highlight and labels,
because a printed page, a slide or a screenshot keeps only what is drawn. An interactive file
carries its library (or needs the network) and every row you gave it.
