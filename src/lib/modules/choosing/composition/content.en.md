<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

A composition question asks how a whole splits into parts. For one whole that is easy. Of the 4,499
birds caught at Skerryholm in 2026, 2,624 (58 %) were short-distance migrants, 1,523 (34 %)
long-distance migrants and 352 (8 %) residents. A single stacked bar, a pie or three plain bars all show
that. The harder case is many wholes, such as the months of the season, each split into the same parts.
Then there are three ways to lay out the bars, and each one answers a different question.

- **Stacked**: one bar per month, the parts on top of each other. The bar's height is the month's total.
- **100 % stacked**: every bar scaled to the same height. The parts become shares of their month.
- **Grouped**: the parts side by side, each starting at zero. Every part sits on one common scale.

## Your turn: which layout answers which question?

Pick a question, switch between the layouts, and click the month that answers it. With the keyboard,
Tab moves from month to month and Enter picks one.

<Lesson />

Only the first segment of a stacked bar, the one at the bottom, starts at zero. Every other segment
starts wherever the one below it ends. You can compare totals and bottom segments by position, but the
rest only by length, and lengths that float at different heights are hard to compare (see the encoding
ranking in chapter 2). Hence the rule of thumb:

- the **total** of each whole → stacked bars;
- the **share** of a part within each whole → 100 % stacked bars;
- the **size** of one part across the wholes → grouped bars, or that part alone.

The 100 % bars hide the totals completely. June's 94 birds and October's 1,394 get bars of the same
height. When the totals matter as well, show them next to the shares (as a label, or as a second chart).

A pie shows one whole well enough when it has two or three parts. For many wholes, a pie per month
means comparing angles across nine pies, which is harder than reading bars. Chapter 10 comes back to
pies.

## The library draws it

In seaborn, the three layouts are one parameter: <DocLink lib="seaborn" api="histplot" /> with
`multiple="stack"`, `"fill"` or `"dodge"`. Two lines of pandas come first. Each capture's `strategy`
lives in the `species` table, so <DocLink lib="pandas" api="Series.map" /> looks it up by species code,
and `.dt.month` (<DocLink lib="pandas" api="Series.dt.month" />) takes the month from the capture time.
The panel prints the counts as a table with <DocLink lib="pandas" api="crosstab" />. Two details: the
months become text, or `histplot` would bin them as numbers, and `hue_order` lists the strategies the
other way round, because `histplot` stacks the first one on top.

<PythonPanel code={examples.threeLayouts} />

## 100 % stacked, in four libraries

Here are the shares in all four libraries. Each does the scaling in its own place:

- matplotlib draws what it is given, so pandas divides each row of the table by its sum
  (<DocLink lib="pandas" api="DataFrame.div" />), and a loop stacks the parts with `bottom=`
  (<DocLink lib="matplotlib" api="axes.Axes.bar" />).
- seaborn's `histplot` scales with `multiple="fill"`.
- plotly's <DocLink lib="plotly" api="express.bar" /> stacks what it gets, so pandas computes the shares
  first. plotly would stack the strategies, and order the months, as they first appear in the data,
  which is why the code sorts both in `category_orders`.
- Altair needs only `stack="normalize"` on the y channel; Vega counts and scales in the browser. It
  stacks in the other direction: the first strategy ends up on top.

<LibraryPanels code={examples.shares} />

<TryThis>

- In the seaborn panel, change `margins=True` to `normalize="index"` in the `crosstab` call. The table
  then shows each month's shares, the numbers of the middle chart: residents are 0.66 of June's catch.
- Add a fourth layout: put `"layer"` in the list of `multiple` values and use `plt.subplots(4, 1, …)`.
  The bars overlap, each starting at zero, and the front ones hide the back ones.
- In the **Altair** panel, delete `stack="normalize", ` and run it. The bars show counts again, stacked,
  with October at 1,394 (the axis title still says "share": change it to "count").

</TryThis>

**Takeaway:** decide which number matters (the total, a share, or one part across the wholes), then
choose the layout: stacked, 100 % stacked or grouped. No single layout answers all three.
