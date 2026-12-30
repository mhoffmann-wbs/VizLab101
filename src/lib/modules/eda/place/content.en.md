<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Two tables of the dataset have a place in them. `nets.csv` puts each of the 12 nets on the island,
in km east (`x_km`) and north (`y_km`) of its south-west corner. `recoveries.csv` holds the 60 rings
that were found again somewhere else, each with the latitude and longitude of the find and its
distance from Skerryholm. A map of either is a scatter plot of two columns. What makes it a map is
how the two columns become x and y.

On the island a km is a km in both directions, so x and y only need the same scale. On the globe a
degree of longitude shrinks towards the poles: at Skerryholm (57° N) it is 60 km long, at the Gulf
of Guinea (5° N) 111 km. Drawing longitude and latitude as plain x and y stretches the north
sideways. A **projection** decides how the globe becomes flat, and with it which distances on the
map you can trust.

## Your turn: two maps

Start with the recoveries. Each point is a find, coloured and shaped by its species' strategy and
joined to Skerryholm by a line. The dashed rings mark every 1,000 km from the station. Switch the
projection and watch the rings. Then switch to the island and size the nets first by their
captures, then by their captures per 100 hours of netting.

<Lesson />

**Where the birds went.** The 10 residents (wrens, dunnocks, tits) were all found within 2 km of
the station: they live on the island. The migrants split by the season they were ringed in. Every
one of the 16 ringed in spring (March to May) was found between north-north-east and east-south-east
of Skerryholm, in Norway, Denmark, Sweden and Finland, on their way to breed. Every one of the 34
ringed from July on was found between south and north-west: in Britain, Belgium, France and Iberia,
and the long-distance migrants on to Morocco and West Africa. The direction of a find depends on
the season, and a table of distances alone would never show that.

**How far.** The long-distance migrants went furthest: a median of 2,295 km, and three of them
about 5,750 km, on the coast of the Gulf of Guinea. The short-distance migrants reached a median of
618 km and at most 2,310 km, in southern Spain. Over all 60 finds the distances have a long tail: a
mean of 1,177 km against a median of 559 km.

**The rings.** With longitude and latitude as plain x and y, the 1,000 km ring around Skerryholm is
an oval 1.86 times as wide as it is tall: the map stretches the north by 1 / cos 57°. Squeezing x by
cos 45°, as the Python below does, brings it down to 1.32, right for the middle of the map and still
too wide at the top. The rings from 4,000 km on reach over the North Pole, so in both views they run
off the sides of the map. The azimuthal equidistant projection, centred on Skerryholm, makes every ring a
circle: there, every distance from the station is true. Distances between two other points are not,
and the coastlines bend away from the centre. No flat map keeps every distance.

**The island.** By captures, the garden net N01 leads with 851 birds. Size the nets per 100
net-hours and the reed net N08 leads with 61.5, against 36.8 for N01. N01 is open on every ringing
day, the reed nets on only 165 days. The three dune nets on the west side catch the fewest birds
either way, 10.6 to 13.3 per 100 net-hours. A count per place is partly a count of effort. The
chapter on honest charts comes back to this.

## The library draws it

The coastline comes with the dataset as `land.geojson`: the land of Natural Earth's 1:110m map, cut
to Europe, Africa and western Asia. Skerryholm itself is too small for it and is drawn as a star.

- `value_counts` (<DocLink lib="pandas" api="Series.value_counts" />) counts the captures per net,
  and `map` (<DocLink lib="pandas" api="Series.map" />) puts the counts and the net-hours next to
  each net.
- `drop_duplicates("ring")` (<DocLink lib="pandas" api="DataFrame.drop_duplicates" />) keeps the
  first capture of each ring, its ringing, so `merge` can give each recovery its species and
  strategy.
- seaborn's <DocLink lib="seaborn" api="scatterplot" /> draws both maps: the nets with `hue` and
  `size`, the recoveries with `hue` and `style`. `annotate`
  (<DocLink lib="matplotlib" api="axes.Axes.annotate" />) writes each net's name beside it.
- Each land polygon is filled with `fill` (<DocLink lib="matplotlib" api="axes.Axes.fill" />) from
  its longitudes and latitudes. `set_aspect`
  (<DocLink lib="matplotlib" api="axes.Axes.set_aspect" />) sets how long a unit of y is against a
  unit of x: `"equal"` for the km of the island, `1 / cos 45°` for the degrees of the map.

<PythonPanel code={examples.maps} />

<TryThis>

- Delete the line `flyway.set_aspect(...)`. matplotlib now stretches the map to fill its Axes, and
  the continents change shape. Every point keeps its longitude and latitude, but the shapes are
  wrong.
- Change `np.radians(45)` to `np.radians(57)`, Skerryholm's latitude. The North Sea gets its right
  shape, and Africa gets too narrow.
- Change `size="per_100h"` to `size="captures"`. The garden nets grow, and N08 shrinks to the size
  of its neighbours.

</TryThis>

**Takeaway:** a map is a scatter plot of two columns, and the projection is its coordinate system.
Longitude and latitude as plain x and y stretch the north, a single squeeze is right for one
latitude only, and an azimuthal projection keeps every distance from its centre. Colour a map by a
second column, here the season of ringing, to see a direction the distances can't show. And on a
map of counts, ask how much of each count is effort.
