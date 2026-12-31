<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

"Always start the axis at zero" sounds like an honesty rule. It is half of one. A bar or a filled area
shows its value as a height measured from the bottom of the axis, so that bottom has to be a zero, and
it has to be a zero that means _none_: no birds, no grams. A line or a dot is read by its position.
Nothing on it is measured from the bottom, so its axis can start wherever the data starts. A cut axis
lies under a bar. Under a line it is often the only honest choice.

Temperature puts the rule to the test, because its zero depends on the unit. 0 °C is where water
freezes, 0 °F was set with a mix of ice, water and salt, and only 0 K means no temperature at all. If
a picture changes when you change the unit, it is showing you the unit, not the weather.

## Your turn: is July twice as warm as April?

The chart shows the mean temperature per month on Skerryholm in 2026, from all 365 days of the weather
table. It starts as bars in °C on an axis from zero. Answer the question first. Then switch the unit,
the mark and the axis, and watch which pictures change.

<Lesson />

April averages 7.6 °C and July 15.3 °C, so in °C July's bar is twice as tall. In °F the same
two months are 45.7 and 59.5 °F, and July's bar is 1.3 times as tall. In K they are 280.8 and 288.4 K,
1.03 times. The weather is the same in all three cases. Only where the unit puts its zero has changed.
In °C and °F the ratio means nothing, because their zero is not "none". In K the ratio is real, and it
tells you nothing about the weather: twelve bars of almost the same height. The number every unit agrees
on is the difference. July is 7.6 degrees warmer than April (13.7 °F).

The line doesn't care. On an axis that fits the data it has the same shape in °C, °F and K, from
February's low to July's high, and only the tick labels change. Put it on an axis from zero and it gets
squeezed: in °C it fills three quarters of the height, in °F about a third, in K 4 %. The zero added
nothing, because nobody measures a line from the bottom of its axis. Bars on an axis that fits the data
go wrong the other way. July's bar is then 2.51 times as tall as April's in every unit, a number set by
where the axis margin happened to put the bottom. For counts and masses, where zero does mean none,
bars from zero are right: that is the module _Why bars start at zero_ in chapter 2.

## The library draws it

First the numbers. The monthly means come from a `groupby` on the month
of `date` (<DocLink lib="pandas" api="Series.dt.month" />), and three columns convert them
to °F and K. The two last lines divide and subtract July and April in each unit.

<PythonPanel code={examples.numbers} />

The ratio changes with the unit: 2.0, 1.3, 1.03. The difference is the same 7.6 in °C and K (a kelvin
is a degree Celsius) and 1.8 times that in °F.

Now the same twelve means three times, each with the y axis matplotlib picks for it: a line
from <DocLink lib="matplotlib" api="axes.Axes.plot" />, an area
from <DocLink lib="matplotlib" api="axes.Axes.fill_between" />, and bars
from <DocLink lib="matplotlib" api="axes.Axes.bar" />.

<PythonPanel code={examples.marks} />

matplotlib fits the line's axis to the data, from 2.59 to 15.88 °C (its 5 % margin above and below).
It starts the bars at exactly 0, because a bar "sticks" to its base. `fill_between` fills down to 0 too,
but it doesn't stick, so its axis gets the margin below 0 as well and runs from −0.76 to 16.03 °C.

Here is the honest chart in four libraries: the means as a line, on an axis that fits the data.
matplotlib, seaborn's <DocLink lib="seaborn" api="lineplot" /> and
plotly's <DocLink lib="plotly" api="express.line" /> fit the axis by themselves. Altair needs to be
told. Vega-Lite includes zero in every quantitative x or y scale, lines too,
so `scale=alt.Scale(zero=False)` (<DocLink lib="altair" api="core/Scale" />) lets the axis run from 3 to
16 °C. `sort=None` keeps the months in the order of the data (Altair would sort them A–Z).

<LibraryPanels code={examples.libraries} />

<TryThis>

- In the lesson, choose the line and "fits the data", then click through °C, °F and K. Only the tick
  labels change. Do the same with the bars from zero: 2.00, 1.30, 1.03.
- In the second Python panel, add `temps = temps + 273.15` before `fig, ...`. The line looks just as it
  did, on an axis from 275.74 to 289.03. The bars now run from 0 to 302.84 K, and all twelve months
  look alike.
- In the Altair panel, remove `, scale=alt.Scale(zero=False)`. The axis now runs from 0 to 16 °C, and
  the line sits in the top four fifths of the chart.

</TryThis>

**Takeaway:** a height needs a zero that means none. Bars and areas get an axis from that zero, or they
are the wrong mark. Lines and dots are read by position, so their axis fits the data, with labels that
say where it starts. When "twice as much" has no meaning, as with temperature, show the difference.
