<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

The function <DocLink lib="seaborn" api="regplot" /> draws the points, fits a line through them by
least squares and shades a band around the line. The line is the mean mass the fit expects at each
wing length. The band is easy to misread: it shows how sure the line is, not where the points lie.
A line from many points is pinned down tightly even when the points themselves spread widely.

## Your turn: how sure is the line?

Longer-winged birds of one species tend to be heavier. You saw it for the 323 blackcaps in the last
module. Here they are next to two species with fewer birds: 81 redstarts and 27 wheatears. In all
three the mass rises by 0.3 to 0.45 g per mm of wing, and the birds scatter 1.1 to 1.4 g around the
line. Switch between them, take the band away, try a curve, and show what the band is made of and
where the birds are.

<Lesson />

- **The band (`ci=95`)** is ±0.14 g at the blackcaps' mean wing, ±0.25 g for the redstarts and
  ±0.56 g for the wheatears. It shrinks roughly with the square root of the number of birds, while
  the birds' spread around the line stays the same. Of the 323 blackcaps only 31 lie inside it.
- **Where the birds are** is a different, wider band: ±2.54 g at the blackcaps' mean wing. It holds
  308 of the 323. seaborn doesn't draw it; the dashed lines in the lesson do.
- **At the ends** the band widens, to ±0.41 g at the blackcaps' shortest wing: a small change in the
  slope moves the line most where it is farthest from the middle.
- **`ci=None`** removes the band, and with it the only sign of how many birds stand behind the line.
  The wheatears' line looks as sure as the blackcaps'.
- **`order=2`** fits a curve with one more number to estimate. With 27 wheatears the band at the
  shortest wing grows from ±1.48 to ±2.57 g. seaborn's own band swings wider still there, two and
  more times as wide: only one wheatear has a 92 mm wing, a resample leaves it out 36 % of the time,
  and then the curve has to reach 92 mm from the birds at 95.
- **The refits** show how seaborn gets the band: it draws as many birds as there are, with
  replacement, fits again, and does that 1,000 times. At each wing length the middle 95 % of the
  refitted lines is the band. The lesson draws the textbook formula, which those refits scatter
  around.

## The library draws it

First the numbers behind the lesson, with NumPy's `np.polyfit`: the slope, and how far the birds
scatter around the line (the standard deviation of the residuals). The spread barely depends on
how many birds there are.

<PythonPanel code={examples.spread} />

Because seaborn bootstraps the band, it comes out a little different on every run. The script draws
the wheatears' line three times on one Axes, without the points (`scatter=False`), and reads each
band's outline back with <DocLink lib="matplotlib" api="collections#Collection.get_paths" />.

<PythonPanel code={examples.runs} />

Three bands that differ in the second decimal. For a figure you publish, set `seed=` so it comes
out the same every time. The seaborn tutorial <DocLink lib="seaborn" guide="tutorial/regression" />
shows further fits: logistic, robust and lowess, all of which need statsmodels.

<TryThis>

- In the second script, add `seed=0` after `scatter=False`. All three runs print the same band.
- In the lesson, pick the wheatears and add `ci=68` to the panel's code. The band shrinks to about
  ±0.27 g at the mean: one standard error instead of two. A narrower band, the same birds.

</TryThis>

**Takeaway:** a regression band shows how sure the line is, and gets narrower with every bird you
add. It says nothing about where the next bird will fall; for that the band would have to be many
times wider. Keep the band (don't hide it with `ci=None`), say how many points the line rests on,
and expect it to widen at the ends and with every higher `order`.
