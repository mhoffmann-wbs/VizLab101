<script>
	import Lesson from './Lesson.svelte';
	import Dates from './Dates.svelte';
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

## Dates on the axis

To an axis a date is a number: matplotlib counts the days since 1 January 1970, so 1 April 2026 is
20544.0. Give it a date column and it puts a pair on the axis that knows the calendar. An <DocLink lib="matplotlib" api="dates#AutoDateLocator" /> picks ticks from the range the view covers
(days, weeks, the first of each month), and an <DocLink lib="matplotlib" api="dates#AutoDateFormatter" /> writes as much of the date as that range
needs. Neither looks at the width of the figure. So when the figure gets narrow, the ticks stay
where they are and their labels run into each other. Every time chart of the station has this
axis: the captures per day of the 2026 season, 246 days from 15 March to 15 November, 4,499 birds,
the busiest day 14 October with 286.

## Your turn: the calendar on the axis

Change how the x labels are written, the range the view shows and the width of the figure. Labels
that run into a neighbour turn red and bold, and the line under the sketch counts them. The second
choice for the y axis draws the share of the season's captures so far, with percent labels.

<Dates />

- **The defaults, whole season:** eight ticks, the first of April to the first of November (the view
  starts on 2 March, so 1 March is outside it), written `2026-04` to `2026-11`. Each label is
  41.5 pt wide, and at 6.4 in the ticks are 39.8 to 41.1 pt apart, so the labels touch. They run into
  each other at every width up to 6.4 in and fit from 6.8 in. Nothing thins the ticks: they are the
  same eight at 2.4 in.
- **`tick_params(rotation=45)`:** the same text, turned. A label now takes about 36 pt along the axis
  instead of 41.5, and the labels fit from 6.0 in instead of 6.8. Turning them costs room below the
  axes: matplotlib's default margins leave 28.5 pt there, so the turned labels reach out of the
  figure. The sketch draws them outside its edge. `layout="constrained"` makes room for them, and the
  panel below crops its picture to the labels.
- **`MonthLocator` + `"%b"`:** the same eight ticks, written `Apr` to `Nov`, each 12 to 21 pt wide.
  They fit from 3.2 in. But the pair only knows months. Zoom to October and the locator has just two
  ticks left, the first of October and of November. Zoom to one week, 12 to 19 October, and there is no
  first of a month in the view, so `MonthLocator` falls back to the two ends of the view and both are
  written `Oct`.
- **`ConciseDateFormatter`:** the same ticks as the defaults, and for the season the same names as
  `%b`, but the year is not repeated on every tick: `2026` stands once at the right end, as the axis'
  offset text. Unlike the fixed pair it follows the range. In October the labels read `Oct`, `05`,
  `09` … `29`, `Nov`, with `2026-Nov` at the right, in the week they read `12` to `19` with
  `2026-Oct`, and in the week the labels fit at every width.
- **The defaults in October and in the week:** the formatter writes the whole day, `2026-10-01` (57.7 pt
  wide) every four days and then `2026-11-01` three days later, and in the week one for each day. In
  October they overlap at every width up to 9.6 in, turned up to 8.8 in. In the week they overlap up to
  7.2 in, turned up to 6.0 in.

## The library draws it: dates on the axis

Three Axes with the same line, each with its own pair of locator and formatter. The script prints
the classes and the text of every label, as in the first example. The offset text comes
from <DocLink lib="matplotlib" api="axis.Axis.get_offset_text" />. The captures per day come
from <DocLink lib="pandas" api="DataFrame.resample" />: `resample("D").size()` counts the rows of each
day and gives a day without a capture a 0. The <DocLink lib="matplotlib" api="dates#MonthLocator" /> and <DocLink lib="matplotlib" api="dates#DateFormatter" /> take a month's place and a `strftime` format
(`%b` is the abbreviated month name), the <DocLink lib="matplotlib" api="dates#ConciseDateFormatter" /> takes the locator it follows. The guide <DocLink lib="matplotlib" guide="gallery/ticks/date_concise_formatter" /> shows it on more ranges.

<PythonPanel code={examples.dates} />

The defaults are an `AutoDateLocator` and an `AutoDateFormatter` that write `2026-04` to `2026-11`.
`MonthLocator` with `DateFormatter("%b")` writes `Apr` to `Nov`, and `ConciseDateFormatter` writes the
same names with `'2026'` in the offset text. The first tick is the number 20544.0, and <DocLink lib="matplotlib" api="dates#num2date" /> turns it back into 2026-04-01.

The second script draws the share of the season's captures so far: the running sum of the days
(<DocLink lib="pandas" api="Series.cumsum" />) divided by their total
(<DocLink lib="pandas" api="Series.sum" />), a number from 0 to 1. A <DocLink lib="matplotlib" api="ticker#PercentFormatter" /> with `xmax=1` writes 1.0 as `100%`. With the
default margin the view reaches a little past 0 and 1, and the locator's ticks at −20% and 120% lie
outside it. The script also turns the x labels with <DocLink lib="matplotlib" api="axes.Axes.tick_params" /> and measures the first label
with <DocLink lib="matplotlib" api="artist.Artist.get_window_extent" /> before and after.

<PythonPanel code={examples.share} />

The y labels are `−20%`, `0%` … `100%`, `120%`. The x label is 41.4 pt wide flat and 36.4 pt turned. By
the 30th of September 66.4 % of the season's captures had been made, and half of them by 8
September. A third of the season's captures, 32.8 %, came after 1 October, when the share stood at 67.2 %.

<TryThis>

- In the first script, add `for ax in axs: ax.set_xlim(pd.Timestamp("2026-10-12"), pd.Timestamp("2026-10-19"))`
  on separate lines before `fig.draw_without_rendering()`
  (<DocLink lib="matplotlib" api="axes.Axes.set_xlim" />, <DocLink lib="pandas" api="Timestamp" />).
  The defaults now write a label for every day, `2026-10-12` to `2026-10-19`, `MonthLocator` writes
  `Oct` twice, and `ConciseDateFormatter` writes `12` to `19` with `'2026-Oct'` in the offset text.
- In the first script, change `MonthLocator()` to `MonthLocator(interval=2)` and `"%b"` to `"%d %b"`.
  The middle Axes has ticks on every second month, `01 Apr`, `01 Jun`, `01 Aug`, `01 Oct`.
- In the second script, change `PercentFormatter(xmax=1)` to `PercentFormatter(xmax=1, decimals=1)`. The
  labels read `20.0%`, `100.0%`.

</TryThis>

**Takeaway:** a locator decides where the ticks go, a formatter what they say. Labels given as a
list are matched by position, so give them together with their ticks,
`ax.set_xticks(ticks, labels=…)`, never `set_xticklabels` alone. When the ticks should still thin
out as the figure shrinks, leave the locator alone and give the axis a formatter instead: a format
string for numbers, a function for names. A date axis is numbers with a locator and formatter that know the calendar. They read the range of the
view, not the width of the figure, so long labels such as `2026-10-01` run into each other when the
figure is narrow. Write short ones (`MonthLocator` with `"%b"`, or `ConciseDateFormatter`, which moves
the year to the end and follows the range) or turn them with `tick_params(rotation=45)`. The fixed
pair fits one range and is wrong for another. `PercentFormatter(xmax=1)` writes fractions as percent.
