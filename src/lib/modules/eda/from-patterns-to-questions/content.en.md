<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

The loop at the start of this chapter ended with a log, and two questions in it were still open.
Was 14 October busy only because the nets were open long? And does east wind bring migrants on
other days too? Both started as patterns: a tall bar, and three easterly days before it. A pattern
is something you saw. A question you can check says what you compare with what, and how you
measure it.

A loose question gets a loose answer, and sometimes a wrong one. A precise question names four
things:

- **which cases** it is about (all days, or only those where the effect could happen at all),
- **the measure** (a count, a rate, or a value against a baseline),
- **the comparison** (what against what, and when: the same day or the day before),
- **what it leaves out** (the case the question came from proves nothing about the others).

## The first question: effort

The busiest day might be busy only because more nets were open for longer. Then the count measures
the netting, not the birds. The way to check that is to divide by the effort: birds per 100
net-hours.

On 14 October the nets were open for 54 net-hours, fewer than on the median ringing day (69). So
per 100 net-hours the day stands out even more: 530 birds, against 25.7 on the median day, and the
first of all 240 ringing days. Second is the day after, 15 October, with 283. Effort doesn't explain
the fall. Counting per unit of effort is a check you will need again: chapter 10 makes it a rule.

## Your turn: the second question, four ways

Start with the loosest version of the question: all ringing days, migrants per 100 net-hours (the
residents don't migrate, so they don't count here), the wind of that same day, and 14 and 15
October included. Each strip holds the days of one wind direction, with its median as a bar; the
three easterly directions are shaded. The table compares the easterly days with the rest. Then
make the question precise, one switch at a time, and watch the answer.

<Lesson />

**Asked loosely, the answer is "hardly".** On easterly days the median day catches 25.7 migrants
per 100 net-hours, on the others 23.6: 1.09 times as many. Leave out the fall and it drops to
1.05. If you stopped here, you would write that east wind makes no difference.

**Which days?** Easterlies blow on 20 of June's 28 ringing days, and June's median day catches no
migrant at all: there is no migration in June for any wind to bring. Restrict the question to the
months migrants pass (April, May and August to October) and the easterly days catch 55.8 against
29.5, 1.89 times as many.

**Against what?** That ratio is too large now. Most easterly days in those months fall in
September and October, the two busiest months, so they would catch more with any wind. Measure each
day against the median day of its own month and the easterly days come out at 1.29 times their
month, the rest at 0.94: a ratio of 1.38.

**When?** The migrants leave Norway and Sweden in the evening and cross the North Sea at night. A
wind that helps them blows the day before they arrive. Take the wind of the day before, and the days
after an easterly catch 1.45 times their month's median day, the rest 0.92: 1.57 times as many. NE,
E and SE days the day before all lie above 1 (1.48, 1.76 and 1.20); W and NW lie at 0.80 and 0.82.

Now write the question as a sentence that names all four parts: _in April, May and August to
October, do days after an easterly wind catch more migrants per 100 net-hours than the median day
of their month, leaving out 14 and 15 October?_ The answer: yes, about one and a half times as many.
The fall was not a one-off. It was the strongest case of something that happens with every
easterly.

## The library draws it

The notebook page answers both questions:

1. One row per ringing day: the net-hours summed from the effort table, then birds and migrants
   counted per day (<DocLink lib="pandas" api="api.typing.DataFrameGroupBy.size" />) and lined up
   with the ringing days by <DocLink lib="pandas" api="Series.reindex" />, a day without a bird
   counting as 0.
2. The first question: birds per 100 net-hours, the three highest days
   from <DocLink lib="pandas" api="DataFrame.nlargest" />, the median ringing day
   from <DocLink lib="pandas" api="DataFrame.median" />.
3. The second question, each part a line of code. The wind of the day before comes
   from <DocLink lib="pandas" api="Series.shift" /> on the weather table, which has every day of the
   year. The months come from `index.month` (<DocLink lib="pandas" api="DatetimeIndex.month" />)
   and `isin`, the fall goes with <DocLink lib="pandas" api="DataFrame.drop" />, and each day's
   month median comes from `transform("median")`. A last table compares the two groups month by
   month (<DocLink lib="pandas" api="Series.unstack" />).
4. The chart: seaborn's <DocLink lib="seaborn" api="stripplot" /> with the easterly days as `hue`,
   the median of each direction from <DocLink lib="seaborn" api="pointplot" /> with
   `estimator="median"`, and a line at 1 from <DocLink lib="matplotlib" api="axes.Axes.axhline" />.

<PythonPanel code={examples.questions} />

The table by month is a check of its own. In each month that had easterly days, the days after
them were busier: May 33.7 against 19.8 migrants per 100 net-hours, September 56.6 against 30.6,
October 94.6 against 45.7. In April and August no ringing day followed an easterly, so those cells
are empty (NaN). An effect that shows up in every group separately doesn't come from mixing the
groups.

<TryThis>

- Delete `.shift(1)`, so that each day gets its own wind. The easterly days come out at 1.29 times
  their month's median, the rest at 0.94: the effect is there, but it is weaker.
- Delete the `.drop(...)` call, so that 14 and 15 October count too. The medians stay at 1.45 and
  0.92: the answer doesn't depend on the fall.
- Change `["vs_month"]` to `["rate"]` in the line with `agg`. The easterly days catch 61.0 migrants
  per 100 net-hours, the rest 28.6: more than twice as many, because the months are mixed again.

</TryThis>

The answers raise the next questions, and they need other tools. Is 1.57 more than chance? Wind
comes in spells of several days, so shuffling single days would make chance look too small. Which
species does the east wind bring? Does a strong westerly keep birds away? And for a reader, the
finding still has to become a chart that says it, which is the work of the next chapter.

**Takeaway:** turn each pattern into a question that names the cases, the measure, the comparison
and what it leaves out. Divide by the effort before you compare counts. Compare each case with its
own baseline, so a busy month doesn't pass for an effect. Ask when a cause acts, not only whether
it does. And leave out the case that gave you the idea.
