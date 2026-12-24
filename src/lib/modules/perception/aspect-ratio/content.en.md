<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

A line chart shows change as slope, and you read slope as an angle. The angle isn't in the data,
though. It comes from the shape of the frame. Stretch the same chart wide and every rise flattens; squeeze
it narrow and every rise turns into a cliff. Neither shape is "the truth". But one of them lets you
compare slopes, and the others don't: two lines at 85° and 88° look the same, and so do two at 2° and 5°.

William Cleveland measured how well people judge the difference between two slopes. They do it best
when the lines sit near 45°. That gives a rule for the frame, called **banking to 45°**: choose the
aspect ratio (the width of the plotting area divided by its height) so that the typical segment of the
line, the median of their absolute slopes, runs at 45°.

## Your turn: which part of autumn goes faster?

The chart shows how many birds Skerryholm's ringers caught per day, as a 29-day mean: each day is the
mean of the 29 days around it, so the line shows the course of the season and not the day-to-day noise.
Autumn passage builds up from late June to early October, then ends. The frame starts tall and narrow,
twice as high as wide, the way a chart looks when it is squeezed into a narrow column. Judge first, then
change the frame.

<Lesson />

The end is faster. From the summer low on 29 June (2.0 birds a day) the mean climbs for 95 days to 56.1
on 2 October: +0.57 birds a day, every day. Then it drops to 13.8 by 1 November, in 30 days: −1.41 a day,
2.5 times as steep. In the tall frame the two stretches stand at 78° and 85°, only 7° apart: in a frame
that tall every change looks steep.

Banked to 45°, at 1.52 : 1, the median segment runs at 45° and the two stretches at 56° and 75°: now
the steeper end is plain to see. Stretch the frame to 8 : 1 and they flatten to 16° and 35°. That is
still 19° apart, but everything looks calm, the spring hump included. The rule is a rule of
thumb, not an optimum: these two stretches are furthest apart at about 3.6 : 1, where they sit
symmetrically around 45°.

Banking depends on what the line shows. Switch to the counts per day: their day-to-day zigzags are
much steeper than the course of the season, so the same rule asks for a frame 4.3 times as wide as high.
Cleveland's advice for a line with both is two charts: one banked for the course, one for the detail.

## The library draws it

Banking is a few lines of pandas. A daily count
from <DocLink lib="pandas" api="DataFrame.resample" /> (days without a capture count 0),
the 29-day mean from <DocLink lib="pandas" api="Series.rolling" /> with `center=True`. Then each
segment's slope in frame units: its rise over the y range, against its run over the x range, so birds
and days drop out. The median of the absolute slopes is the aspect ratio. matplotlib sets the frame's
shape with <DocLink lib="matplotlib" api="axes.Axes.set_box_aspect" />, which takes height over width.

<PythonPanel code={examples.bank} />

pandas gets the same 1.52 as the lesson, and the three figures show the three frames with their median
angles: 72°, 45° and 11°. matplotlib adds its 5 % margin at both ends of both axes, which changes no
slope in frame units: the margins stretch x and y by the same factor. Two methods are easy to mix up.
`set_box_aspect` fixes the shape of the frame, whatever the data. The other
one, <DocLink lib="matplotlib" api="axes.Axes.set_aspect" />, fixes how long one unit of y is compared with
one unit of x. That makes sense when both axes measure the same thing (metres on a map). For birds
against days it doesn't. And `figsize` alone doesn't fix the frame either: the labels and margins take
their share of the figure.

Here are the daily counts in all four libraries, banked: a frame 4.3 times as wide as high. Each library
sizes it differently. matplotlib and seaborn need `set_box_aspect`;
plotly's `width` and `height` (<DocLink lib="plotly" api="graph_objects.Figure#update_layout" />) are
the whole figure, margins included, so the code sets the margins and adds them to the frame; Altair's
`width` and `height` in `properties` (<DocLink lib="altair" guide="customization" label="properties" />)
are the frame itself.

<LibraryPanels code={examples.libraries} />

<TryThis>

- In the lesson, press "Bank to 45°", then drag the frame to about 3.6 : 1. The build-up and the end
  now sit at 32° and 58°, 25° apart: as far apart as they get.
- Switch the lesson to "Per day" at 1.52 : 1. The median segment stands at 70°, and the line is a
  scribble. Press "Bank to 45°" again: 4.28 : 1.
- In the first Python panel, replace `.rolling(29, center=True).mean().dropna()` with `.astype(float)`
  (the daily counts themselves): they bank at 4.28 : 1. With `rolling(7` instead of `rolling(29` a
  7-day mean banks at 2.13 : 1. The smoother the line, the closer to square.
- In the Altair panel, change `height=140` to `height=600`: a square frame. Each day-to-day segment now
  stands at 77° on the median, and the season's course is lost in the zigzag.

</TryThis>

**Takeaway:** the shape of the frame sets the angles you read, so choose it on purpose. Bank the line
to 45° (the median segment at 45°) for the changes you want to compare; a smooth trend gets a frame
closer to square, day-to-day detail a wide one.
