<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Every colour, line width and font size in a matplotlib figure that you didn't pass as an argument
comes from one table: `mpl.rcParams`, a dict of matplotlib's settings (`"axes.facecolor"`,
`"lines.linewidth"`, `"font.size"` and over 300 more). A **style sheet** is a smaller dict of the
same keys. <DocLink lib="matplotlib" api="style#use" /> writes it into `rcParams`, and from then on
matplotlib draws with those values. The guide <DocLink lib="matplotlib" guide="users/explain/customizing" />
covers all three ways in: style sheets, `rcParams` set by hand and a `matplotlibrc` file.

Two rules decide what you get. **The last value set wins**: rcParams you set after a style replace
the style's. And **an artist reads `rcParams` when it is made**. `plt.subplots` makes the Figure and
the Axes, with its background, spines, grid, colour cycle, ticks and axis labels. `ax.plot` makes a
line, `ax.set_title` sets the title, `ax.legend` makes the legend. Change `rcParams` after
`plt.subplots`, and the Axes has already read what it needs.

## Your turn: one figure, four styles

The captures per month of the three strategies from the figure chapter, under four of the style
sheets matplotlib ships with. Five rcParams of your own can go on top: no top and right spine,
11 pt text, 2.5 pt lines, the title on the left. Then move both settings to after `plt.subplots`.
The table says what each part of the figure got, where the value came from and which call read it.

<Lesson />

- **Before `plt.subplots`:** the style reaches everything. fivethirtyeight sets a grey figure and
  Axes (`#f0f0f0`), a grid, its own colour cycle, 14 pt text, 4 pt lines and no tick marks, and it
  moves the Axes out to 8 % and 95 % of the figure's width. ggplot gives the grey Axes with a white
  grid; seaborn-v0_8-whitegrid, the look seaborn 0.8 had, a light grid and a legend without a frame.
- **Your rcParams on top:** they are set after the style, so where both set a key, yours win. With
  fivethirtyeight the text drops from 14 to 11 pt, the lines from 4 to 2.5 pt, and the title,
  1.44 × 11 = 15.84 pt, moves to the left. The grey background is still the style's: you didn't
  set that key.
- **After `plt.subplots`:** with fivethirtyeight, 8 of the 12 parts keep matplotlib's defaults:
  a white Axes, no grid, the default blue, orange and green, 10 pt tick labels. The lines, the
  title and the legend are made afterwards, so they do take the style: 4 pt lines in the default
  colours under a 20.16 pt title. The default style changes nothing, so its figure looks the same
  either way. One part comes out of step: how many ticks fit is worked out when the figure is
  drawn, from the 14 pt of that moment, so the 10 pt labels get only 4 ticks (4, 6, 8, 10)
  instead of 9.

## The library draws it

A style sheet is a dict you can read. `mpl.style.library` holds every style matplotlib knows, and
ggplot sets 22 of the 322 rcParams. <DocLink lib="matplotlib" api="style#context" /> sets a style for
a `with` block only and puts the old values back at its end. The figure inside is drawn in ggplot;
afterwards `axes.facecolor` is white again.

<PythonPanel code={examples.library} />

The values come back as the style file wrote them (`'#E5E5E5'`, `'white'`), not as colours
matplotlib has resolved. To see what an artist actually got, ask the artist. This script sets
fivethirtyeight after `plt.subplots`, as the lesson does, and reads the values back
with <DocLink lib="matplotlib" api="axes.Axes.get_facecolor" />, the grid lines
from <DocLink lib="matplotlib" api="axis.Axis.get_gridlines" />, the first line's colour and width
from <DocLink lib="matplotlib" api="lines.Line2D#get_color" />
and <DocLink lib="matplotlib" api="lines.Line2D#get_linewidth" />, and the font sizes
with <DocLink lib="matplotlib" api="text#Text.get_fontsize" />. The
function <DocLink lib="matplotlib" api="colors.to_hex" /> writes every colour the same way.

<PythonPanel code={examples.late} />

A white Axes without a grid, the default blue, 10 pt tick labels: all made by `plt.subplots`. But
the line is 4 pt wide and the title 20.16 pt (`x-large`, 1.44 × 14): made later, from the style.

Three ways to set the values, from the widest reach to the narrowest:

| how                                              | reaches                                           |
| ------------------------------------------------ | ------------------------------------------------- |
| `plt.style.use(…)`, `mpl.rcParams[…] = …`        | every artist made afterwards, until you change it |
| `with plt.style.context(…)`, `mpl.rc_context(…)` | the artists made inside the `with` block          |
| a keyword: `ax.plot(…, linewidth=1.5)`           | that one artist; it beats every rcParam           |

In a notebook, `plt.style.use` stays in force for every later cell until you restart the kernel or
call `plt.style.use("default")`. Here each run starts from matplotlib's defaults, as a fresh kernel
does. <DocLink lib="matplotlib" api="matplotlib_configuration#rc_context" /> does for single
rcParams what `plt.style.context` does for a style. The
gallery's <DocLink lib="matplotlib" guide="gallery/style_sheets/style_sheets_reference" /> shows
every style sheet on the same set of charts.

<TryThis>

- In the second script, move `plt.style.use("fivethirtyeight")` up to the line before
  `plt.subplots`. Now the Axes reads it too: background `#f0f0f0`, grid `True`, the first line
  in fivethirtyeight's `#008fd5`, tick labels 14 pt. The title stays at 20.16 pt.
- Then add `linewidth=1.5` to the `ax.plot` call. A keyword beats the rcParam: the first line is
  1.5 pt wide, in the style's colour.
- Replace the style name with a list, `plt.style.use(["fivethirtyeight", "tableau-colorblind10"])`.
  Styles are applied in order, and tableau-colorblind10 sets only the colour cycle: the background
  stays grey and the first line turns `#006ba4`.

</TryThis>

**Takeaway:** matplotlib's look is a table of defaults, `rcParams`, and a style sheet is a set of
them. Later settings win over earlier ones, and a keyword wins over both. Each artist reads the
table when it is made, so set a style before `plt.subplots`, or wrap the whole figure
in `with plt.style.context(…)`, and keep the keywords for the one line that should differ.
