<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

The last module ended with a column that two columns at a time can't see: the birds caught early in
the day carry more fat, and fat goes with mass. To catch that, you need to look at many columns at
once.

Five columns of the captures are numbers that might go together: the wing, the mass, the fat score,
the hour of capture (UTC) and the day of the year. Five columns make ten pairs. Two charts show all
of them. A **correlation heat map** gives each pair one cell, coloured by Pearson's r, from −1 (red)
through 0 (white) to 1 (blue). A **pair plot** draws the scatter plot behind each cell. The heat map
is quick to scan, and the pair plot shows what the number leaves out.

## Your turn: the heat map and the clouds behind it

Click a cell, or move through the cells with the arrow keys. The chart beside the heat map draws
the pair behind the number (on the diagonal, the column's histogram). Start with the columns as
measured, then switch to "each bird against its species", where `relative_wing` and `relative_mass`
divide each bird's wing and mass by the median of its species, as in the last module. Then colour
the birds by their species' migration strategy. The five errors are left out throughout.

<Lesson />

**As measured, one cell covers the rest.** Wing and mass: r = 0.95, dark blue. Every other pair with
mass or wing stays at 0.19 or less, so the heat map seems to say that mass goes with the wing and
nothing else. But the 0.95 is mostly the gap between species, thrushes against warblers, and it
says little about birds of one kind.

**Each bird against its species, the picture changes.** Wing and mass drop to 0.54: within a species,
a bird with longer wings is heavier, but far less strictly than from species to species. Fat and
mass, which looked unrelated, rise to 0.62. The hour and mass stay small (0.16), and fat and the
hour are slightly negative (−0.10). Three cells form a triangle: fat goes with mass, the hour goes
with mass, and fat and the hour go against each other a little. Keep that triangle in mind for the
Python below.

**One cell hides a curve.** The hour and the day: r = 0.38, a weak line, says the cell. Click it. The
earliest catches give the cloud an edge that bends: the first birds of the day come at dawn, before 3 h UTC in June,
after 7.5 h in November. The edge is the sunrise. The straight line rises only because the busiest
months, September and October, come late in the year, when the sun rises late. r measures how well a
straight line fits, so a strong curve can get a small number. The heat map tells you where to look,
and the cloud tells you what is there.

**The strategies split two columns.** Colour the birds by strategy and pick the diagonal cell of `fat`.
The long-distance migrants carry the most fat, a mean score of 2.77, against 1.69 for the
short-distance migrants and 1.09 for the residents: a flight to Africa needs more fuel. Then pick the
`hour` diagonal. The short-distance migrants are caught later in the day (8.67 h on average, against
6.60 h for the long-distance ones), because they pass in October and April, when dawn is late in UTC.
So the hour mixes the time of day with the season.

## The library draws it

The notebook page draws the heat map and the pair plot, then fits fat and the hour together:

- `merge` (<DocLink lib="pandas" api="DataFrame.merge" />) adds each species' strategy from
  `species.csv`. One call to `transform("median")`
  (<DocLink lib="pandas" api="api.typing.DataFrameGroupBy.transform" />) gives the median wing and
  mass of each bird's species, and `dt.dayofyear`
  (<DocLink lib="pandas" api="Series.dt.dayofyear" />) gives the day.
- The method <DocLink lib="pandas" api="DataFrame.corr" /> returns the whole matrix, and the
  function <DocLink lib="seaborn" api="heatmap" /> draws it. `vmin=-1, vmax=1` fixes the colours, so white
  always means 0. Without them, seaborn stretches the colours over the values the matrix holds.
  `annot=True` writes each r in its cell, in white on the dark cells and dark grey on the light ones.
- The function <DocLink lib="seaborn" api="pairplot" /> draws a scatter plot for each pair and a
  filled density curve for each column on the diagonal, one per strategy with `hue="strategy"`.
  `corner=True` leaves out the upper triangle, which mirrors the lower one.
- `np.linalg.lstsq` fits `relative_mass` on fat and the hour at once.

<PythonPanel code={examples.many} />

The last line is the payoff of the triangle. Alone, the hour adds 0.47 % per hour (the last module's
line). Fitted together with fat, it adds 0.66 %. The birds caught early carry more fat, and that
fat makes them heavy, so part of the rise over the day was hidden. Fat changes little, 3.83 % per
class instead of 3.70 %. The data were generated with 0.7 % per hour after sunrise. Only the fit with
both columns comes close to it.

<TryThis>

- Draw the heat map of the columns as measured: replace the five names in `corr = …` with
  `["wing_mm", "mass_g", "fat", "hour", "day"]`. The dark blue cell of wing and mass (0.95) appears,
  and fat and mass fall to −0.07.
- Delete `vmin=-1, vmax=1, ` from `heatmap`. The colours now span the values: the darkest red is
  −0.10, the smallest r in the matrix, and it looks as strong as a real negative link.
- Add `print(captures.corr(numeric_only=True).round(2))`. Every number column comes in, the
  `capture_id` and `recapture` too. The id correlates with the day at 0.94: it counts the captures in
  date order, a link built into the table, not into the birds. Choose the columns for the heat map
  yourself.

</TryThis>

**Takeaway:** a correlation heat map shows every pair's r at a glance and a pair plot shows the
clouds behind them. Use the heat map to find the pairs worth a look and the pair plot to check them,
because r sees only straight lines. A mix of groups can hide a link or make one up, so compare each
row with its own group. And when two columns both go with a third, fit them together to separate
what each one adds.
