<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Every seaborn function so far drew into one Axes: `histplot`, `boxplot`, `scatterplot`, `regplot`.
seaborn calls them **axes-level**. Each has a **figure-level** partner that makes the whole figure
itself, with one panel per level of a column (`col=`, `row=`), and draws the axes-level function in
every panel through its `kind=`:

| figure-level | draws with `kind=`                                   |
| ------------ | ---------------------------------------------------- |
| `relplot`    | `"scatter"`, `"line"`                                |
| `displot`    | `"hist"`, `"kde"`, `"ecdf"`                          |
| `catplot`    | `"strip"`, `"swarm"`, `"box"`, `"violin"`, `"bar"` … |
| `lmplot`     | always `regplot`                                     |

The overview <DocLink lib="seaborn" guide="tutorial/function_overview" /> lists them all. Because the
function owns the figure, you no longer give it a `figsize`. You give it the size of **one panel**,
`height` in inches and `aspect` (width ÷ height), and seaborn multiplies.

## Your turn: one figure, how many panels?

The 323 blackcaps of the last two modules, wing against mass,
with <DocLink lib="seaborn" api="relplot" />. Split them by sex, by month or by age, fold the
months into rows with `col_wrap`, and change the panel size. The drawing keeps the figure to scale:
fonts and markers shrink with it, as the PNG does when a page fits it to its width.

<Lesson />

- **One panel** at the defaults is 5 × 5 in: `height=5`, `aspect=1`.
- **`col="sex"`:** two panels, 10 × 5 in. The males come first because the first blackcap in the
  file is a male. Facets follow the order of the rows for text and sort numbers. `col_order=` sets
  your own.
- **`col="month"`:** 8 panels, not 9. No blackcap was caught in July, and seaborn makes panels only
  for the values it finds. At the default size the figure is 40 × 5 in, and with `aspect=1.5` it is
  60 in wide: 6,000 pixels at matplotlib's 100 dpi. Four months hold a single bird.
- **`col_wrap=4`:** the 8 months in 2 rows of 4, 20 × 10 in. `col_wrap` fixes the number of
  columns, whatever the number of panels: two sexes with `col_wrap=3` still get a 15 in wide figure
  with an empty third slot. With `col_wrap`, `g.axes` is a flat array, shape `(8,)`, not a grid.
- **`row="age"`:** adults above first-years. With `col="month"` that is 16 panels, and 4 of them are
  empty: no adult in November, no first-year in March, June or August.
- **Shared axes:** every panel gets the same limits, so tick labels and axis labels sit only on the
  outer panels: y on the first column, x on every panel with nothing below it.
- **Two refusals:** `col_wrap` with `row` raises ``Cannot use `row` and `col_wrap` together``, and
  `col_wrap` without `col` raises `Number of rows must be a positive integer, not 0`, which doesn't
  say what went wrong.

## The library draws it

A figure-level function returns a <DocLink lib="seaborn" api="FacetGrid" />, not an Axes. You label
it through its own methods: <DocLink lib="seaborn" api="FacetGrid.set_titles" /> takes a template
with the facet's value, <DocLink lib="seaborn" api="FacetGrid.set_axis_labels" /> labels the outer
axes once for all panels. With `hue`, the legend goes outside on the right and the figure grows by
its width: <DocLink lib="matplotlib" api="figure.Figure.get_size_inches" /> reports it.

<PythonPanel code={examples.facetgrid} />

`FacetGrid (1, 2)` and 10.59 × 5 in: two panels of 5 in, plus 0.59 in for the legend. Pass a
figure-level function an `ax=` and it warns that it does not accept one and draws its own figure
anyway, leaving your Axes empty.

The function <DocLink lib="seaborn" api="pairplot" /> builds a grid of a different kind: one row and one column
per numeric column, a scatter plot for each pair and a histogram on the diagonal. Which columns? It
takes every numeric one it finds in the frame.

<PythonPanel code={examples.pairplot} />

Five columns, so 25 panels on a 12.5 in square (2.5 in each, pairplot's default `height`). Two of
them aren't measurements: `capture_id` is a row number, and `recapture` is True/False, which seaborn
counts as a number and draws as two stripes. The tutorial <DocLink lib="seaborn" guide="tutorial/axis_grids" />
shows the grids behind both functions.

<TryThis>

- In the lesson, pick `col="sex"` and add `col_order=["F", "M"]` in its panel: the females come
  first.
- In the first script, delete `, hue="fat"`. The legend goes, and the figure is 10 × 5 in. Then
  change `relplot` to <DocLink lib="seaborn" api="lmplot" />: the same FacetGrid, with the regression
  line of the last module in each panel.
- In the second script, write `sns.pairplot(blackcaps, vars=["wing_mm", "mass_g", "fat"], corner=True)`.
  Three columns of your choice, and `corner=True` drops the upper triangle, which only mirrors the
  lower one: 6 panels on 7.5 × 7.5 in.

</TryThis>

**Takeaway:** a figure-level function is a figure, not a chart in one. Size it per panel with
`height` and `aspect`, and check what the panels multiply to before a column with many values goes on
`col`; `col_wrap` folds it. The panels follow the order of your rows, a missing value gets no panel,
and `pairplot` plots every number in the frame, so pick its `vars`.
