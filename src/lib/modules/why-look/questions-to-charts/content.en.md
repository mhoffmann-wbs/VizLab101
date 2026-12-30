<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Every chart answers a question, whether its author thought about the question or not. The same table can
give you a dozen sound charts, and each one answers something different. So the first step is not "which
chart looks good?" but "what do I want to know?". Once the question is clear, the chart mostly follows.

Most questions you ask a dataset fall into a few kinds. You **compare** values across groups. You look at how
one variable is **distributed**. You look for a **relationship** between two variables. You ask how a whole
is **composed** of parts. Or you follow a **change over time**. Chapter 1 has a module for each kind. Here you
meet all five at once.

## Your turn: which chart answers the question?

Pick a kind of question. Below it are three charts from the Skerryholm data, drawn without titles. All three
are correct charts, but only one answers the question. Pick it. Then each chart tells you which question it
does answer.

<Lesson />

The wrong charts are not bad charts. The net-hours per net are a fine answer to "which net was open
longest?". The heat map of nets and ringers is a fine answer to "who ringed where?". They just aren't answers
to "which net caught the most birds?". A chart that answers a neighbouring question is the most common
mistake, because it looks relevant: it shows the right columns, just in the wrong arrangement.

Look at the distribution question, too. The mean wing per species answers "which species has longer wings?",
and it is close to the question. But one bar per species can't show a spread. Only the histogram shows that
the two species form two separate humps.

Below the five questions there is room for a sixth, your own. Write it down first, then build its chart
in the chart builder, which opens with your question as the title. When the chart is done, read the title
again: does the chart answer it?

## The library draws it

Here is the answer to the last question, the net-hours per day through the season, in all four libraries.
Each one needs the hours summed per day, and they do it in different places:

- **matplotlib**, **seaborn** and **plotly** draw the numbers they get, so pandas sums first:
  `groupby("date")` (<DocLink lib="pandas" api="DataFrame.groupby" />) and then `sum()` on the column
  (<DocLink lib="pandas" api="api.typing.SeriesGroupBy.sum" />). Then the line comes from
  matplotlib's <DocLink lib="matplotlib" api="axes.Axes.plot" />, seaborn's
  function <DocLink lib="seaborn" api="lineplot" /> or plotly's <DocLink lib="plotly" api="express.line" />.
  seaborn would add a confidence band if the code didn't pass `errorbar=None`.
- **Altair** sums in the encoding: `sum(net_hours)` on the y channel, with the
  mark <DocLink lib="altair" guide="marks/line" label="mark_line" /> for the line.

<LibraryPanels code={examples.libraries} />

<TryThis>

- Answer all five questions. Then go back to the comparison question: two of its charts put N01 first, the
  captures and the net-hours. N01 caught the most birds because it was open longest. Which net catches the
  most per hour it is open is another question, and chapter 10 answers it.
- In the **plotly** panel, hover over the line and find the busiest day of the season. It is 5 August,
  with 81 net-hours.
- In the lesson, the effort chart shows no line before 15 March or after 15 November. The station rings
  from mid-March to mid-November. On 6 of those 246 days, no net was open at all.

</TryThis>

**Takeaway:** write the question down before you choose the chart. Then check the finished chart against it:
does it answer this question, or a neighbouring one?
