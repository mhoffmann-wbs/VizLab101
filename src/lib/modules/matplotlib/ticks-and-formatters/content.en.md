<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';

	// Braces in prose would be Svelte expressions: the format strings go in as strings.
	const comma = 'set_major_formatter("{x:,.0f}")';
	const commaY = 'ax.yaxis.set_major_formatter("{x:,.0f}")';
</script>

Each axis in matplotlib hands its ticks to two objects. A **locator** decides where the ticks go,
and a **formatter** decides what each label says. By default both axes get an `AutoLocator`, which
picks a round step that fits the axis' length (the figure chapter showed it thinning the ticks on a
small figure), and a `ScalarFormatter`, which writes the numbers. The
guide <DocLink lib="matplotlib" guide="users/explain/axes/axes_ticks" /> walks through both.

You change what the labels say in one of two ways. You can hand matplotlib a list of labels, or
give the axis a formatter that turns each tick's value into its label. The list has a catch: it
is matched to the ticks by position, and the locator returns more ticks than you see.

## Your turn: name the months

The captures per month of the three strategies, with the months 3 to 11 on the x axis. Give them
names in three ways, or leave the numbers, and change the figure's width. Ticks drawn dashed
outside the Axes are ticks the locator returned past the ends of the view: matplotlib doesn't
draw them, but they still count.

<Lesson />

- **`set_xticklabels` alone:** at 6.4 in, the locator returns eleven ticks, 2 to 12, for a view
  from 2.6 to 11.4. The nine names go onto the first nine of them: "Mar" onto the hidden 2, "Apr"
  onto 3, and so on to "Nov" on 10. The tick at 11 gets nothing. Every month is named one month
  off. From 2.8 to 4.8 in the locator steps by two months and returns 2 to 12 in twos, so "Apr" happens
  to land on April, "May" on June, "Jun" on August, "Jul" on October. matplotlib warns
  (`set_ticklabels() should only be used with a fixed number of ticks`), but the figure looks fine
  unless you check the months.
- **`set_xticks(months.index, labels=names)`:** a tick on each month, each with its own name, at
  every width. <DocLink lib="matplotlib" api="axes.Axes.set_xticks" /> swaps the locator for a
  `FixedLocator`, so nothing thins the nine ticks out. At 2.8 and 2.4 in the names run into each
  other.
- **A formatter:** <DocLink lib="matplotlib" api="axis.Axis.set_major_formatter" /> takes a
  function of the tick's value (and its position, `pos`), and the locator stays as it was. The
  names thin out with the ticks and each one belongs to its tick. At 2.4 in the locator picks a
  step of 2.5 months, and the function has no name for the tick at 7.5, so it stays empty.

On the y axis, a format string is enough: <code>{comma}</code> makes
a <DocLink lib="matplotlib" api="ticker#StrMethodFormatter" /> that writes 1,000 instead of 1000. A
function becomes a <DocLink lib="matplotlib" api="ticker#FuncFormatter" />. And the default
`ScalarFormatter` gives every label as many decimals as the finest one needs: at 2.4 in, the x axis
reads 5.0, 7.5, 10.0.

## The library draws it

The default figure, and what its axes
hold: <DocLink lib="matplotlib" api="axis.Axis.get_major_locator" />
and <DocLink lib="matplotlib" api="axis.Axis.get_major_formatter" /> return the two objects,
and <DocLink lib="matplotlib" api="axes.Axes.get_xticks" /> the ticks the locator placed. The y labels
come from <DocLink lib="matplotlib" api="axes.Axes.get_yticklabels" />, the text of each
from <DocLink lib="matplotlib" api="text#Text.get_text" />. The ticks are only placed when the
figure is laid out, so the script calls `fig.draw_without_rendering()` first.

<PythonPanel code={examples.objects} />

Eleven x ticks for a view from 2.6 to 11.4, and ten y labels from −200 to 1,600 for a view that
starts just below 0: on both axes the locator returns a tick past each end.

Now the names by position, with <DocLink lib="matplotlib" api="axes.Axes.set_xticklabels" />. The
script prints each tick with the label it got
from <DocLink lib="matplotlib" api="axes.Axes.get_xticklabels" />, and marks the two outside the
view (<DocLink lib="matplotlib" api="axes.Axes.get_xlim" />). The warning appears above the output.

<PythonPanel code={examples.shifted} />

"Mar" on 2, outside the view. From 3 on, every month carries the next month's name.

The galleries <DocLink lib="matplotlib" guide="gallery/ticks/tick-locators" />
and <DocLink lib="matplotlib" guide="gallery/ticks/tick-formatters" /> show every locator and
formatter matplotlib has, among them <DocLink lib="matplotlib" api="ticker#MultipleLocator" />,
which puts a tick on every multiple of a step, and you set it
with <DocLink lib="matplotlib" api="axis.Axis.set_major_locator" />.

<TryThis>

- In the second script, replace `ax.set_xticklabels(names)` with
  `ax.set_xticks(months.index, labels=names)`. Now 3 is "Mar" and 11 is "Nov", there are nine ticks
  and no ticks outside the view, and the warning is gone.
- In the first script, add <code>{commaY}</code> on the line before
  `fig.draw_without_rendering()`. The y formatter turns into a `StrMethodFormatter` and the labels
  read `1,000`, `1,200`, `1,400`.
- Then add `from matplotlib.ticker import MultipleLocator` to the imports and
  `ax.yaxis.set_major_locator(MultipleLocator(500))` before the formatter line. The y ticks move to
  every 500: `−500`, `0`, `500`, `1,000`, `1,500`, one of them past each end again.

</TryThis>

**Takeaway:** a locator decides where the ticks go, a formatter what they say. Labels given as a
list are matched by position, so give them together with their ticks,
`ax.set_xticks(ticks, labels=…)`, never `set_xticklabels` alone. When the ticks should still thin
out as the figure shrinks, leave the locator alone and give the axis a formatter instead: a format
string for numbers, a function for names.
