<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Zwei Tabellen des Datensatzes enthalten einen Ort. `nets.csv` setzt jedes der 12 Netze auf die
Insel, in km östlich (`x_km`) und nördlich (`y_km`) ihrer Südwestecke. `recoveries.csv` enthält die
60 Ringe, die anderswo wiedergefunden wurden, jeden mit Breite und Länge des Fundorts und seiner
Entfernung von Skerryholm. Eine Karte von beidem ist ein Streudiagramm zweier Spalten. Zur Karte
wird sie dadurch, wie die beiden Spalten zu x und y werden.

Auf der Insel ist ein km in beide Richtungen ein km, also brauchen x und y nur denselben Maßstab.
Auf dem Globus schrumpft ein Längengrad zu den Polen hin: Bei Skerryholm (57° N) ist er 60 km lang,
am Golf von Guinea (5° N) 111 km. Zeichnest du Länge und Breite einfach als x und y, wird der Norden
in die Breite gezogen. Eine **Projektion** entscheidet, wie der Globus flach wird, und damit, welchen
Entfernungen auf der Karte du trauen kannst.

## Du bist dran: zwei Karten

Beginne mit den Wiederfunden. Jeder Punkt ist ein Fund, gefärbt und geformt nach der Zugstrategie
seiner Art und durch eine Linie mit Skerryholm verbunden. Die gestrichelten Ringe markieren alle
1.000 km um die Station. Wechsle die Projektion und achte auf die Ringe. Wechsle dann zur Insel und
skaliere die Netze erst nach ihren Fängen, dann nach ihren Fängen pro 100 Netzstunden.

<Lesson />

**Wohin die Vögel zogen.** Die 10 Standvögel (Zaunkönige, Heckenbraunellen, Meisen) wurden alle
innerhalb von 2 km um die Station gefunden: Sie leben auf der Insel. Die Zugvögel teilen sich nach
der Jahreszeit, in der sie beringt wurden. Jeder der 16 im Frühjahr (März bis Mai) beringten wurde
zwischen Nordnordost und Ostsüdost von Skerryholm gefunden, in Norwegen, Dänemark, Schweden und
Finnland, auf dem Weg zum Brüten. Jeder der 34 ab Juli beringten wurde zwischen Süd und Nordwest
gefunden: in Großbritannien, Belgien, Frankreich und auf der Iberischen Halbinsel, die
Langstreckenzieher weiter bis Marokko und Westafrika. Die Richtung eines Fundes hängt von der
Jahreszeit ab, und eine Tabelle der Entfernungen allein würde das nie zeigen.

**Wie weit.** Die Langstreckenzieher kamen am weitesten: im Median 2.295 km, und drei von ihnen etwa
5.750 km, an der Küste des Golfs von Guinea. Die Kurzstreckenzieher erreichten im Median 618 km und
höchstens 2.310 km, in Südspanien. Über alle 60 Funde haben die Entfernungen einen langen Ausläufer:
ein Mittel von 1.177 km gegen einen Median von 559 km.

**Die Ringe.** Mit Länge und Breite als einfachem x und y ist der 1.000-km-Ring um Skerryholm ein
Oval, 1,86-mal so breit wie hoch: Die Karte zieht den Norden um 1 / cos 57° in die Breite. Staucht
man x um cos 45°, wie das Python unten, sinkt das auf 1,32, richtig für die Mitte der Karte und oben
noch zu breit. Die Ringe ab 4.000 km reichen über den Nordpol, also laufen sie in beiden Ansichten
seitlich aus der Karte. Die mittabstandstreue Azimutalprojektion mit Skerryholm in der Mitte macht jeden Ring
zum Kreis: Dort ist jede Entfernung von der Station wahr. Entfernungen zwischen zwei anderen Punkten
sind es nicht, und die Küsten biegen sich von der Mitte weg. Keine flache Karte erhält jede
Entfernung.

**Die Insel.** Nach Fängen liegt das Gartennetz N01 mit 851 Vögeln vorn. Skaliere die Netze pro
100 Netzstunden, und das Schilfnetz N08 führt mit 61,5, gegen 36,8 bei N01. N01 ist an jedem Fangtag
offen, die Schilfnetze nur an 165 Tagen. Die drei Dünennetze auf der Westseite fangen so oder so die
wenigsten Vögel, 10,6 bis 13,3 pro 100 Netzstunden. Eine Zählung pro Ort ist zum Teil eine Zählung
des Aufwands. Das Kapitel über ehrliche Diagramme kommt darauf zurück.

## Die Bibliothek zeichnet es

Die Küstenlinie kommt mit dem Datensatz als `land.geojson`: das Land der Natural-Earth-Karte im
Maßstab 1:110 Mio., zugeschnitten auf Europa, Afrika und Westasien. Skerryholm selbst ist dafür zu klein und
wird als Stern gezeichnet.

- `value_counts` (<DocLink lib="pandas" api="Series.value_counts" />) zählt die Fänge pro Netz, und
  `map` (<DocLink lib="pandas" api="Series.map" />) setzt die Zählungen und die Netzstunden neben
  jedes Netz.
- `drop_duplicates("ring")` (<DocLink lib="pandas" api="DataFrame.drop_duplicates" />) behält den
  ersten Fang jedes Rings, seine Beringung, sodass `merge` jedem Wiederfund Art und Zugstrategie geben
  kann.
- seaborns <DocLink lib="seaborn" api="scatterplot" /> zeichnet beide Karten: die Netze mit `hue` und
  `size`, die Wiederfunde mit `hue` und `style`. `annotate`
  (<DocLink lib="matplotlib" api="axes.Axes.annotate" />) schreibt den Namen jedes Netzes daneben.
- Jedes Landpolygon wird mit `fill` (<DocLink lib="matplotlib" api="axes.Axes.fill" />) aus seinen
  Längen und Breiten gefüllt. `set_aspect`
  (<DocLink lib="matplotlib" api="axes.Axes.set_aspect" />) legt fest, wie lang eine Einheit von y
  gegen eine Einheit von x ist: `"equal"` für die km der Insel, `1 / cos 45°` für die Grade der
  Karte.

<PythonPanel code={examples.maps} />

<TryThis>

- Lösche die Zeile `flyway.set_aspect(...)`. matplotlib streckt die Karte jetzt, bis sie ihre Axes
  füllt, und die Kontinente ändern ihre Form. Jeder Punkt behält Länge und Breite, aber die Formen
  stimmen nicht.
- Ändere `np.radians(45)` zu `np.radians(57)`, der Breite von Skerryholm. Die Nordsee bekommt ihre
  richtige Form, und Afrika wird zu schmal.
- Ändere `size="per_100h"` zu `size="captures"`. Die Gartennetze wachsen, und N08 schrumpft auf die
  Größe seiner Nachbarn.

</TryThis>

**Fazit:** Eine Karte ist ein Streudiagramm zweier Spalten, und die Projektion ist ihr
Koordinatensystem. Länge und Breite als einfaches x und y ziehen den Norden in die Breite, eine
einzelne Stauchung stimmt nur für eine Breite, und eine Azimutalprojektion erhält jede Entfernung
von ihrer Mitte. Färbe eine Karte nach einer zweiten Spalte, hier der Jahreszeit der Beringung, um
eine Richtung zu sehen, die die Entfernungen nicht zeigen. Und frage bei einer Karte von Zählungen,
wie viel von jeder Zählung Aufwand ist.
