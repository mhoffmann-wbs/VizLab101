<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

matplotlib gives you two ways to write the same figure. **pyplot** (`plt.plot`, `plt.title`,
`plt.ylabel`) is a set of functions with a memory: it keeps track of a current Figure and a current
Axes, and every function acts on those. The **object-oriented** way asks for the Figure and the Axes
once (`fig, ax = plt.subplots()`) and then calls methods on them (`ax.plot`, `ax.set_title`). Both end
up in the same objects: a pyplot function looks up the current Axes and calls the method for you.
matplotlib's guide <DocLink lib="matplotlib" guide="users/explain/figure/api_interfaces" /> calls
them the implicit and the explicit interface: pyplot is convenient for interactive work and simple
scripts, and complicated plots often end up simpler with the objects.

With one Axes the two read alike. With two or more, pyplot's memory decides where each line lands,
and that is the Axes made last, not the one you have in mind.

## Your turn: two panels, two scripts

Two panels side by side, the captures per month of the long-distance migrants on the left and of
the short-distance migrants on the right. The pyplot script draws both lines first and then sets
the titles and the y label, as you might write it. The second script does the same on Axes objects.
Run each line by line.

<Lesson />

- **pyplot:** `plt.subplot(1, 2, 1)` makes the left Axes current, `plt.subplot(1, 2, 2)` the right
  one, and from then on every function acts on the right one. Both `plt.title` calls land there,
  the second replaces the first, and `plt.ylabel` puts the y label between the two panels. The
  left panel ends with no title and no label. Nothing warns you: each call did what it says, on
  the current Axes.
- **Axes objects:** <DocLink lib="matplotlib" api="pyplot.subplots" /> makes the Figure and both
  Axes at once and hands them to you as `left` and `right`. Each line names its Axes, so it lands
  there, in whatever order you write the lines. The script is even two lines shorter.

pyplot's functions are mostly the methods with `set_` dropped. `plt.title` calls `ax.set_title` on
the current Axes, and returns what it returns:

| pyplot                     | on an Axes                           |
| -------------------------- | ------------------------------------ |
| `plt.plot`                 | `ax.plot`                            |
| `plt.title`                | `ax.set_title`                       |
| `plt.xlabel`, `plt.ylabel` | `ax.set_xlabel`, `ax.set_ylabel`     |
| `plt.xlim`                 | `ax.set_xlim`                        |
| `plt.xticks`               | `ax.set_xticks`                      |
| `plt.legend`               | `ax.legend`                          |
| `plt.gca()`, `plt.gcf()`   | the current Axes, the current Figure |

## The library draws it

The pyplot script, run, with a printout of what each Axes ended up with. The functions it uses
are <DocLink lib="matplotlib" api="pyplot.figure" />, <DocLink lib="matplotlib" api="pyplot.subplot" />,
as well as <DocLink lib="matplotlib" api="pyplot.plot" />, <DocLink lib="matplotlib" api="pyplot.title" />
and <DocLink lib="matplotlib" api="pyplot.ylabel" />. At the end the call
to <DocLink lib="matplotlib" api="pyplot.gcf" /> fetches the current Figure, and its list
of Axes, <DocLink lib="matplotlib" api="figure.Figure.axes" />, holds both in the order they were made.

<PythonPanel code={examples.pyplot} />

The left Axes: no title, no y label, one line. The right one: the short-distance title and the y
label. And the current Axes, the one <DocLink lib="matplotlib" api="pyplot.gca" /> returns, is the
right one.

The same lines on Axes objects, with <DocLink lib="matplotlib" api="axes.Axes.set_title" />
and <DocLink lib="matplotlib" api="axes.Axes.set_ylabel" />:

<PythonPanel code={examples.object} />

Each title on its panel, the y label on the left. The checks read the same objects back
with <DocLink lib="matplotlib" api="axes.Axes.get_title" />
and <DocLink lib="matplotlib" api="axes.Axes.get_ylabel" />.

To see that a pyplot function only hands its work to the current Axes, call a few on a figure you
also hold as `ax`. `plt.title` returns the Axes' own title, `ax.title`; `plt.xlim`
and <DocLink lib="matplotlib" api="pyplot.xticks" /> change what the Axes reports
through <DocLink lib="matplotlib" api="axes.Axes.get_xlim" /> and <DocLink lib="matplotlib" api="axes.Axes.get_xticks" />. The last line confirms that
`plt.gca()` is `ax` and `plt.gcf()` is `fig`.

<PythonPanel code={examples.wrappers} />

<TryThis>

- In the pyplot script, move `plt.title("Long-distance migrants")` up to the line right after the
  first `plt.plot`. Now the left Axes is current when it runs, and the printout gives each panel
  its title. The y label still lands on the right.
- Then add `plt.subplot(1, 2, 1)` on the line before `plt.ylabel`. With the same arguments
  `plt.subplot` doesn't make a third Axes: it makes the left one current again, and the y label
  goes there. The printout's last line turns `False`. (`plt.sca(ax)` does the same for an Axes you
  hold, see <DocLink lib="matplotlib" api="pyplot.sca" />.)
- In the object script, change `left.set_title(` to `plt.title(`. pyplot doesn't know about
  `left`: it takes the current Axes, which after `plt.subplots` is the last one made, the right.
  The long-distance title lands there and the next line replaces it. Mixing the two styles brings
  pyplot's memory back.

</TryThis>

**Takeaway:** pyplot functions act on the current Axes, the one made or chosen last, so where a
line lands depends on the lines before it. Methods on an Axes object say where they act. The
objects are the same in both styles. For a quick single chart pyplot is fine; once a figure has
more than one Axes, ask `plt.subplots` for them and call their methods. Every module from here on
does.
