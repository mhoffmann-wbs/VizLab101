<script>
	import Lesson from './Lesson.svelte';
	import Grid from './Grid.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

A scatter plot shows each row as a dot. With a few hundred rows that works. With thousands, dots land on
top of each other, and a spot with one bird looks exactly like a spot with a hundred. The chart then
shows where there is data, but not how much: its ink follows the area the points spread over, not their
number. That is **overplotting**.

Two fixes take you a long way. Make each dot transparent, so overlapping dots add up and dense spots get
darker. Or stop drawing dots and count them: split the plane into hexagons and colour each by how many
points fall inside.

## Your turn: how many of the birds are small?

The chart shows every capture of the year, 4,499 birds, with wing length against body mass. There are
two clouds: the small birds along the bottom (warblers, chats, finches, tits) and the thrushes up to the
right. A few lone dots belong to neither. Guess first, then make the dots transparent or switch to
hexagons.

<Lesson />

82 % of the captures are small birds: 3,704 of them against 790 thrushes, 4.7 times as many. With opaque
dots it doesn't look like it. The small birds are packed into a narrow band, 57 mm of wing by 27 g; the
thrushes spread over 45 mm by 72 g, 2.1 times the area. Opaque dots fill an area and then stop counting,
so the thrush cloud gets about as much ink as a crowd almost five times its size.

Lower the opacity and the band turns dark while the thrushes fade. Transparency has a ceiling, though: at
an opacity of 0.1 it takes 29 dots on top of each other to reach 95 % ink, and any spot with more looks
the same. It also fades what you may want to see most. The five lone dots are typing errors (a robin of
192 g, a warbler whose wing and mass were swapped, …), and at 0.05 each is a faint smudge. Hexagons
count instead of stacking ink: at a gridsize of 30 the densest hexagon holds 539 small birds and the
densest thrush hexagon 117, and a hexagon with a single bird, an error among them, keeps a colour of its
own.

## The library draws it

Here is the same comparison in matplotlib: opaque dots
from <DocLink lib="matplotlib" api="axes.Axes.scatter" />, the same dots with `alpha=0.05`, and
hexagons from <DocLink lib="matplotlib" api="axes.Axes.hexbin" /> with a colour bar
from <DocLink lib="matplotlib" api="figure.Figure.colorbar" />. The counts come from two boolean masks:
`sum()` counts the `True` values, `mean()` gives their share.

<PythonPanel code={examples.three} />

`gridsize=30` means 30 hexagons across the x range; matplotlib fits int(30 / √3) = 17 rows into the y
range and offsets every other row, so the hexagons tile the plane. Each point goes to the nearest
hexagon centre. The lesson's hexagons are matplotlib's, counted the same way: every one of the 100 has
the same centre and the same count. `mincnt=1` matters: without it matplotlib returns every hexagon of
the grid, empty ones too, and paints them in the darkest colour of the colormap.

Transparent dots work in all four libraries. matplotlib and seaborn's <DocLink lib="seaborn" api="scatterplot" /> call it
`alpha`, plotly's <DocLink lib="plotly" api="express.scatter" /> `opacity`; in Altair it is a property of the mark
(<DocLink lib="altair" guide="marks/point" label="mark_point" />), and `filled=True` makes the dots
solid, because Altair's own point is an outline. plotly's code also says `render_mode="svg"`: above 1,000
points plotly express draws with WebGL, which not every browser offers.

<LibraryPanels code={examples.libraries} />

<TryThis>

- In the lesson, set the opacity to 0.05 and look for the five lone dots. Then switch to hexagons and
  find them again.
- In the first Python panel, remove `, mincnt=1`. matplotlib now draws all 1,068 hexagons of the grid,
  and the empty ones fill the frame in dark purple. Then put it back and add `bins="log"`: the counts
  stay the same, but the colour scale runs from 1 to 539 on a log scale, and the thrush hexagons get
  colours of their own. With `gridsize=15` the densest hexagon holds 1,188 birds.
- In the seaborn panel, replace the `sns.scatterplot(...)` line
  with `ax = sns.kdeplot(captures, x="wing_mm", y="mass_g")` (<DocLink lib="seaborn" api="kdeplot" />).
  Instead of dots you get a 2D density: 10 contour lines, like a map's, around both clouds.
- In the Altair panel, delete `filled=True, opacity=0.1`. Altair's own point is a hollow ring with an
  opacity of 0.7, an older remedy for overplotting: rings show their overlaps better than discs.

</TryThis>

## On a grid: when every dot hides others

Transparency and hexagons help when dots crowd each other. Some data is worse: it sits on a grid. The
fat score is a whole number from 0 to 8, and the mass is weighed to 0.1 g, so two birds with the same
score and weight land on exactly the same spot. However small or transparent the dots, the second bird
is invisible.

## Your turn: how many goldcrests do you see?

The chart shows the 421 goldcrests with their fat score against their mass. Count the dots in your head,
then jitter them or count them in cells.

<Grid />

The 421 birds sit on only 78 spots: 343 of them hide under another bird, 18 on the busiest spot (fat 1,
5.7 g). The opaque dots show you where birds are, not how many, the same trap as above with the thrushes,
only complete.

**Jitter** moves each dot sideways by a small random amount. The fat score stays readable as long as
the columns stay apart: ± 0.3 keeps a gap between them, ± 0.5 makes neighbouring columns touch, and a
bird at the edge could belong to either. Jitter only the axis whose values are whole numbers: the mass is
real and must stay where it is.

A **2D histogram** counts instead, like the hexagons, but in rectangles that fit the grid: one column per
fat score and rows of 0.2 g whose edges lie between two weighings, so no bird lands on an edge. Of the 72
cells, 45 hold birds; the fullest, fat 1 at 5.55 to 5.75 g, holds 33.

## The library draws it: jitter and hist2d

matplotlib has no jitter of its own: the script adds random numbers to the fat score, a uniform draw
between −0.3 and 0.3 from NumPy's generator, seeded so it's the same on every run. The 2D histogram
is <DocLink lib="matplotlib" api="axes.Axes.hist2d" />, with the bin edges given as two arrays and
`cmin=1`, which leaves empty cells blank. It returns the counts, the edges and the image, and the image
goes to the colour bar.

<PythonPanel code={examples.grid} />

<TryThis>

- In the lesson, set the jitter to ± 0.5. Neighbouring columns now touch: which fat score does a dot
  halfway between 1 and 2 have?
- In the Python panel, remove `, cmin=1`. The 27 empty cells now get the colour for 0, dark purple, and
  the birds' cells have to share the rest of the scale.
- Change the row height `0.2` to `0.1`. Each row now holds one weighing, and the histogram counts every
  spot: the fullest cell holds the 18 birds of fat 1 at 5.7 g.

</TryThis>

**Takeaway:** when dots pile up, a scatter plot shows the area the data covers, not how much data there
is. Make the dots transparent to see density, or count them in hexagons (or a 2D density) to measure
it, and check what happens to the lone points on the way. On a grid, opaque dots hide whole
stacks: jitter the whole-number axis, or count the birds in cells that fit the grid.
