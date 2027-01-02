<script>
	import Lesson from './Lesson.svelte';
	import Speed from './Speed.svelte';
	import examples from './examples.ts';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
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

## Wie schnell kamen sie?

Eine Zeile der Wiederfunde hat noch eine Spalte, die die Karte nicht nutzt: `days`, die Tage von der
Beringung bis zum Fund. Teilst du die Entfernung durch sie, hast du **km pro Tag**. Lies das als
Tempo über das ganze Intervall, nicht als Flug: Der Vogel kann vorher drei Wochen im Schilf gesessen
haben, und die Entfernung ist die Luftlinie von Skerryholm, der Flug war also mindestens so lang.
Eine Geschwindigkeit ist ein Quotient zweier Spalten, und einen Quotienten liest du am besten in einem
Diagramm, in dem beide noch zu sehen sind.

## Du bist dran: Entfernung gegen Tage

Jeder Punkt ist einer der 50 Funde abseits der Insel (die 10 Standvögel haben keine Reise). Die
gestrichelten Linien zeigen konstante Geschwindigkeiten: Ein Punkt auf der 50-km/Tag-Linie kam jeden
Tag 50 km weiter. Beginne mit logarithmischen Achsen und den hervorgehobenen Zilpzalpen. Schalte dann
auf lineare Achsen um und hebe danach die drei schnellsten Funde hervor.

<Speed />

- **Ein Zilpzalp kam 382 km in 5 Tagen.** Das sind 76,4 km pro Tag, der 8. schnellste der 50. Seine
  fünf Artgenossen, 10 bis 89 Tage nach der Beringung gefunden, kamen 8,4 bis 45,1 km pro Tag voran.
  Gleiche Art, und gut das Neunfache an Tempo des langsamsten: `days` sagt, wann der Vogel gefunden
  wurde, nicht, wie lange er flog.
- **Der schnellste Fund ist eine Wacholderdrossel, 842 km in 3 Tagen,** 280,7 km pro Tag, vor einem
  Bergfinken (193,9) und einem Grauschnäpper (162,7). Sechs Funde liegen bei 100 km pro Tag oder
  mehr, 15 unter 10.
- **Lineare Achsen quetschen die Antwort.** 38 der 50 Funde kamen innerhalb von 100 Tagen, auf 0 bis
  400 Tagen drängen sie sich also im linken Viertel, und die fünf, die mehr als 300 Tage brauchten
  (225 bis 513 km, etwa ein Jahr nach der Beringung gefunden), ziehen die Achse auseinander. Eine
  Log-Achse gibt jeder Verdopplung der Tage dieselbe Breite, und eine Linie konstanter Geschwindigkeit
  ist auf beiden gerade.
- **Langstreckenzieher sind pro Tag schneller, und weiter.** Ihr Median liegt bei 42,8 km pro Tag
  gegen 18,8 bei den Kurzstreckenziehern. Trotzdem brauchten die drei Funde bei etwa 5.750 km 72, 169
  und 173 Tage.

## Die Bibliothek zeichnet es: die Karte nach Tempo

Dieselbe Karte der Funde, jetzt nach km pro Tag skaliert, in jeder Bibliothek. `land.geojson` ist
eine Liste von Polygonen, und jede Bibliothek zeichnet sie anders:

- matplotlib und seaborn füllen jedes Polygon mit `fill`
  (<DocLink lib="matplotlib" api="axes.Axes.fill" />), wie im ersten Panel. seaborns `scatterplot`
  (<DocLink lib="seaborn" api="scatterplot" />) skaliert die Punkte mit `size="km_per_day"`.
- plotly zeichnet jedes Polygon als gefüllte Linie (`fill="toself"`) eines
  `add_trace` (<DocLink lib="plotly" api="graph_objects.Figure#add_trace" />). Die eigene Karte (`Scattergeo`)
  zeichnet ihre Küstenlinien aus Kartendateien, die plotly.js beim Zeichnen von einem Server lädt,
  deshalb ist die Küste hier ein gewöhnliches x-y-Diagramm ohne Download, und `scaleratio` an der y-Achse
  (<DocLink lib="plotly" api="graph_objects.Figure#update_yaxes" />) leistet, was `set_aspect` leistet.
- Altair liest die Polygone als GeoJSON: `mark_geoshape`
  (<DocLink lib="altair" guide="marks/geoshape" />) zeichnet sie, und `project` wählt die Projektion
  für das ganze geschichtete Diagramm. Hier ist es die azimutale äquidistante aus der ersten Übung, auf
  Skerryholm zentriert (`rotate`, mit `scale` für die Größe), sodass jede Entfernung von der Station stimmt. Die Kreise nehmen `longitude`
  und `latitude` als Positionskanäle und werden mit der Küste projiziert.

<LibraryPanels code={examples.speed} start="altair" />

<TryThis>

- Lösche die Zeile `flyway.set_aspect(...)`. matplotlib streckt die Karte jetzt, bis sie ihre Axes
  füllt, und die Kontinente ändern ihre Form. Jeder Punkt behält Länge und Breite, aber die Formen
  stimmen nicht.
- Ändere `np.radians(45)` zu `np.radians(57)`, der Breite von Skerryholm. Die Nordsee bekommt ihre
  richtige Form, und Afrika wird zu schmal.
- Ändere `size="per_100h"` zu `size="captures"`. Die Gartennetze wachsen, und N08 schrumpft auf die
  Größe seiner Nachbarn.
- Schalte im Diagramm oben auf lineare Achsen und hebe die Zilpzalpe hervor. Alle sechs wurden innerhalb von
  89 Tagen gefunden, drängen sich also im linken Viertel von 0 bis 400 Tagen. Schalte zurück auf
  logarithmisch, um sie auseinanderzulesen.
- Ändere in einem beliebigen Bibliotheks-Panel `"CHIFF"` im dritten `print` zu `"ROBIN"`. Die vier
  Rotkehlchen kamen 16,0 bis 32,3 km pro Tag voran, eine engere Spanne als die 8,4 bis 76,4 der
  Zilpzalpe.
- Ersetze im **Altair**-Panel die Argumente von `project` durch `type="equirectangular"`. Die Karte
  ist wieder Länge und Breite als einfaches x und y, und der Norden wird in die Breite gezogen wie in
  der ersten Übung.
- Ändere im **plotly**-Panel `scaleratio=1 / np.cos(np.radians(45))` zu `scaleratio=1`. Ein Breitengrad
  ist jetzt so lang wie ein Längengrad, und die Kontinente sind zu breit.

</TryThis>

**Fazit:** Eine Karte ist ein Streudiagramm zweier Spalten, und die Projektion ist ihr
Koordinatensystem. Länge und Breite als einfaches x und y ziehen den Norden in die Breite, eine
einzelne Stauchung stimmt nur für eine Breite, und eine Azimutalprojektion erhält jede Entfernung
von ihrer Mitte. Färbe eine Karte nach einer zweiten Spalte, hier der Jahreszeit der Beringung, um
eine Richtung zu sehen, die die Entfernungen nicht zeigen. Und frage bei einer Karte von Zählungen,
wie viel von jeder Zählung Aufwand ist. Und eine Geschwindigkeit ist ein Quotient: Zeichne beide Spalten, mit Linien
konstanter Geschwindigkeit, bevor du dem Quotienten traust, und denke daran, dass `days` die Zeit
zwischen zwei Sichtungen ist, nicht der Flug. Jede Bibliothek kann die Küste aus `land.geojson`
zeichnen; Altair kennt auch Projektionen, die anderen brauchen eine Stauchung von Hand.
