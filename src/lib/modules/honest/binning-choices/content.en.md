<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

A histogram looks like it shows the data as it is. It doesn't: it shows counts per bin, and somebody
chose the bins. Two choices decide the picture, how wide a bin is and where the first one starts. Make
the bins too narrow and every accident of measurement turns into a spike. Make them too wide and two
groups melt into one hump. Move the start by a millimetre and a dip can appear or vanish. None of
these pictures is false. Each one is a single choice, and a reader can't tell from the chart how many
others you tried.

## Your turn: one kind of bird or two?

The `captures` table holds 265 whitethroats: 112 Lesser and 153 Common Whitethroats, two species that
look alike in the hand. Forget the species column for a moment and ask only the wings: do they come
from one group of birds or from two? The wings are measured to the whole millimetre, 59 to 78 mm, so
the edges sit halfway between two millimetres and no bird lands on an edge. A bin w mm wide has w
different starts. After that the same bins come round again.

<Lesson />

At 2 and 3 mm a dip shows from every start: 61 and 55 % at 2 mm, between 31 and 54 % at 3 mm.
At 4 mm the start decides. From 58.5 the counts run 16, 82, 53, 84, 30, with a dip of 35 %. From 56.5
they run 41, 69, 76, 72, and that is one hump. At 5 mm only one start of five shows a dip (19 %), and
from 6 mm no start does. So a reader who sees a single wide hump can't tell whether the birds are one
group or whether the bins merged two.

At 1 mm you see the most, and more than the birds. The two tallest bars, 32 birds at 65 mm and 23 at
70 mm, stand next to 13 and 20, 13 and 21. Ringer RS rounds every wing to 0 or 5 and measured 13 and 15
of those birds (the heaping of `eda/quality-by-eye`). Fine bins show how the data was taken as well as
what it measures. Colour the bars by species and the dip falls where the two species overlap, at 67 to
69 mm.

Nobody chose the bins of a default histogram either, but a rule did. `plt.hist` cuts the range 59–78
into 10 bins of 1.9 mm, and `sns.histplot` picks the same with NumPy's `"auto"` rule. Neither rule
knows the wings are whole millimetres. Here each of those bins happens to hold two whole millimetres,
so the default draws the same bars as 2 mm from 58.5. Altair's `bin=True` picks 2 mm from 58, with the
edges on whole millimetres. A wing of 68 mm then counts in the bin from 68 to 70, and the dip moves one
bin to the right. Two libraries, two defaults, two slightly different pictures of the same 265 birds.

So the honest way to bin is to look at several widths and starts before you pick one. Report a
pattern only if it holds across the sensible choices. Say in the chart which bins you drew.

## The library draws it

First the counts. `np.histogram` with explicit edges counts the birds per bin. Each bin includes
its left edge, and the last one its right edge too. `np.arange(start, wings.max() + width, width)`
makes the edges from a start until the longest wing is inside. The four starts of 4 mm give four
different rows of counts:

<PythonPanel code={examples.numbers} />

The same four as histograms side by side with <DocLink lib="matplotlib" api="axes.Axes.hist" />.
Give `bins=` a list of edges instead of a number and matplotlib draws exactly those bins.
`sharey=True` puts all four on one count axis.

<PythonPanel code={examples.starts} />

The honest histogram in four libraries: 2 mm bins from 58.5 mm, a dip at every start of that width,
and the choice named on the axis. matplotlib takes the edges.
seaborn's <DocLink lib="seaborn" api="histplot" /> takes `binwidth=` and `binrange=`. plotly
sets `xbins` on the trace (<DocLink lib="plotly" api="graph_objects.Figure#update_traces" />).
Without it plotly.js picks its own bins in the browser. Altair takes the
bin parameters (<DocLink lib="altair" api="core/BinParams" />) with a `step=` and an `anchor=`, a value that must fall on
an edge. All four draw the same ten bars.

<LibraryPanels code={examples.libraries} />

<TryThis>

- In the lesson, set 4 mm and click through the four starts: dip, dip, none, dip. Then try 5 mm: only
  from 56.5 do the counts fall in the middle (91, 74, 91).
- In the seaborn panel, change `binwidth=2` to `binwidth=5`. The counts are 33, 82, 98, 52: one hump,
  and the axis label still says 2 mm. Fix the label too.
- In the seaborn panel, add `hue="species", multiple="stack"` after `binrange=(58.5, 78.5)`. The bin
  with the dip, 66.5–68.5, holds both species: the longest Lesser wings meet the shortest Common ones.
- In the Altair panel, replace `bin=alt.Bin(step=2, anchor=58.5)` with `bin=True`. The bins move
  to 58, 60, 62 …, and the lowest bar in the middle is now 68–70 with 20 birds.

</TryThis>

**Takeaway:** a histogram is one choice of bin width and start out of many. Try several widths and
starts, and trust a hump or a gap only if it survives the sensible ones. Name the bins you show. Bins
too fine show how the data was measured, and bins too wide hide groups.
