<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

When colour stands for data, the palette makes a claim about that data before anyone reads a number.
There are three kinds of claim, and so three kinds of palette:

- **Categorical** (also called qualitative): the values are different things with no order. Each gets a
  hue of its own, ideally of similar lightness, so none looks like "more".
- **Sequential**: the values run from low to high. The colour runs from light to dark (or dark to light),
  so lightness carries the order.
- **Diverging**: the values run away from a middle that means something, such as 0, an average or a
  target. Two hues meet in a pale centre and darken towards both ends.

The data decides which kind fits, not taste. Put a palette of the wrong kind on a column and the chart
shows an order that isn't there, hides one that is, or invents a middle.

## Your turn: three calendars, three palettes

The chart is the ringing season as a calendar: one row per month, one cell per day, from 15 March to
15 November. Switch between three things the colour can show: the captures per day, the east–west part
of the wind (negative from the west, positive from the east), and the group of migrants that made up
most of the day's birds. For each one, find the palette type that fits. Hover over a cell for its
value.

<Lesson />

The captures are counts, so they need a sequential palette: lighter means more. The wind has a middle
that matters, calm, and two directions away from it, so it needs a diverging palette with its pale
centre on 0. The groups are three names, so they need three hues of equal standing. Every wrong pairing
says something false: tab10 on the counts turns 286 birds into a hue that looks no larger than any
other, viridis on the groups ranks them by the alphabet, and a diverging palette on the counts puts its
white at 143.5 birds, a "middle" no question asks about.

Note the sequential case. It is the right type and still shows little: the fall on 14 October (286
birds, 157 the day after) takes the top of the scale, and 199 of the 238 days end up in its darkest
tenth. The palette type was right; the scale is another matter (see the first task below).

## The library draws it

Here are the three calendars in matplotlib, drawn with <DocLink lib="matplotlib" api="axes.Axes.imshow" />.
`calendar()` turns a series indexed by date into a table with one row per month and one column per day,
and imshow paints each value with the colormap it is given. A day without a value (no capture, or a 31
April) stays empty. The three palettes are matplotlib's: `"viridis"` (sequential), `"RdBu"` (diverging)
and three colours of `"tab10"`, the default colour cycle, as
a <DocLink lib="matplotlib" api="colors.ListedColormap" /> (categorical). matplotlib's
guide <DocLink lib="matplotlib" guide="users/explain/colors/colormaps" /> lists them by these kinds.

<PythonPanel code={examples.three} />

Two details matter. A diverging map needs its centre where the data's middle is.
By default imshow stretches any colormap from the lowest value to the highest;
the norm <DocLink lib="matplotlib" api="colors.CenteredNorm" /> makes the limits ±19 kn, the largest
distance from 0, so calm days get the white in the middle. And a categorical colormap needs one colour
per category: `vmin=-0.5, vmax=2.5` gives the codes 0, 1 and 2 one colour each, and the colour bar
gets the group names as tick labels on its own Axes (`.ax`, with <DocLink lib="matplotlib" api="axes.Axes.set_yticks" />).
`idxmax(axis=1)` picks the group with the most birds per day; on a tie it takes the first column, and
crosstab sorts the columns, so long-distance wins over resident and resident over short-distance. That
gives 103 days led by short-distance migrants, 95 by long-distance migrants and 40 by residents.

Each library has a sequential default of its own, and they don't agree. matplotlib's is viridis.
seaborn's <DocLink lib="seaborn" api="heatmap" /> uses its own "rocket", plotly's <DocLink lib="plotly" api="express.imshow" /> uses
"plasma", and Altair's rect mark uses Vega's "yellowgreenblue", which runs the other way: light for few,
dark for many. So the code below names viridis in all four (`cmap=`, `color_continuous_scale=`,
`alt.Scale(scheme=)`), and the four heatmaps match the one on this page. They show captures per net and
month from April to September, when all twelve nets were open; the brightest cell, 169 birds, is the
garden net N01 in September. plotly's imshow would put the month numbers on a number line, so
its code adds `type="category"` with <DocLink lib="plotly" api="graph_objects.Figure#update_xaxes" />.

<LibraryPanels code={examples.libraries} />

<TryThis>

- In the lesson, put the diverging palette on the captures and find the two cells above the white
  middle. Then put the sequential palette on the wind and look for the calm days.
- In the first Python panel, add `norm="log"` to the top `imshow`. The scale becomes logarithmic, from 1
  to 286 birds: the darkest tenth now holds only the 11 days with a single bird, and the season's shape
  appears, with the fall still on top.
- In the middle calendar, delete `, norm=CenteredNorm()`. imshow now stretches RdBu from −19 to 18 kn,
  so white moves to −0.5 kn and the 45 calm days turn a faint blue. Here the wind is almost symmetric,
  so the shift is small; on values from 0 to 60 the white would land on 30.
- In the seaborn panel, delete `cmap="viridis", `: you get "rocket", from near-black to cream. In the
  plotly panel, delete `color_continuous_scale="viridis", ` for "plasma". In the Altair panel, delete
  `scale=alt.Scale(scheme="viridis"), ` and the busy cells turn dark blue instead of yellow.

</TryThis>

**Takeaway:** pick the palette type from the data. Names with no order get distinct hues
(categorical), amounts get a ramp in lightness (sequential), and values around a meaningful middle get
two hues that meet at a pale centre placed on that middle (diverging). Then name the palette in the code:
the libraries' defaults differ.
