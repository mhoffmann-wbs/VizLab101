<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Eine Figure mit mehreren Axes braucht zwei Entscheidungen. Die erste ist das **Raster**: wie viele
Zeilen und Spalten, und welches Panel wohin kommt. <DocLink lib="matplotlib" api="pyplot.subplots" />
liefert dir ein gleichmäßiges Raster, <DocLink lib="matplotlib" api="pyplot.subplot_mosaic" /> ein
Raster benannter Panels, in dem ein Panel mehrere Zellen überspannen kann. Die zweite ist das
**Layout**: wie der Platz der Figure zwischen den Axes und dem Text um sie herum aufgeteilt wird.

Dieser Text ist der Haken. Ohne Layout-Engine setzt matplotlib das Raster auf feste Anteile der
Figure: Die Axes beginnen 12,5 % vom linken Rand und 11 % über dem unteren, und sie enden bei 90 %
der Breite und 88 % der Höhe. Zwischen Nachbarn liegen 0,2 der Breite oder Höhe einer
durchschnittlichen Axes (`wspace` und `hspace`). Der Text um jede Axes hat seine Größe in Punkten
(Tick-Labels, Achsenbeschriftungen, Titel). Die Anteile wissen nichts von ihm. Eine Layout-Engine
misst zuerst den Text und setzt dann die Axes.

## Du bist dran: vier Panels auf einer Figure

Ein Dashboard der Saison auf Skerryholm: Fänge pro Monat, die Flügellängen aller 4.499 Vögel, Fänge
pro Netz und Fänge pro Tagesstunde. Jedes Panel hat einen Titel und zwei Achsenbeschriftungen. Die
Skizze ist maßstabsgetreu in Punkten gezeichnet, der Text behält also seine Größe, wenn du die
Breite der Figure änderst. Schattiert: der Platz, den der Text jeder Axes braucht. Schraffiert: wo
Text in anderen Text oder über den Rand der Figure läuft.

<Lesson />

- **Keine Engine, 8 × 6 Zoll:** Die Zeilen liegen 30,2 pt auseinander. Die x-Achse der oberen
  Panels (Tick-Labels und Beschriftung) braucht 31,2 pt unter der Axes, der Titel der unteren
  Panels 16,1 pt darüber. Also 17 pt Überlappung: Jeder untere Titel liegt auf der x-Beschriftung
  darüber. Die Spalten passen gerade: 40,6 pt Platz, und die y-Achse der rechten Panels braucht
  40,1 pt.
- **Schieb den Regler:** Die Anteile wachsen mit der Figure, der Text nicht. Die Spalten passen ab
  8 Zoll Breite, oder ab 8,5 Zoll mit der Saison über die ganze Breite: Dort braucht die y-Achse des
  Netz-Panels mit Labels wie „N01“ 41,3 pt. Die Zeilen überlappen bei jeder Breite des Reglers; bei
  0,07 der Höhe bräuchten sie eine Figure von 9,4 Zoll Höhe. Bei 5 Zoll verlässt die y-Beschriftung
  des Saison-Panels die Figure links und die unteren x-Beschriftungen verlassen sie unten.
- **Constrained:** Jede Spalte bekommt die breiteste y-Achse in ihr plus einen Abstand von 3 pt,
  jede Zeile den höchsten Titel und die höchste x-Achse plus die Abstände, und die Axes teilen sich
  den Rest. Bei keiner Breite überlappt etwas. Bei 8 Zoll bedecken die Axes 62 % der Figure statt
  49 %, weil die festen Anteile an den Rändern Platz ungenutzt lassen. Bei 5 Zoll ist es umgekehrt
  (44 %): Die Axes geben Platz für den Text ab.
- **Saison über die ganze Breite:** Im Mosaik füllt der Name `"season"` beide Zellen der ersten
  Zeile, also überspannt diese Axes zwei Spalten. Constrained Layout richtet ihren linken Rand am
  Flügel-Panel aus und ihren rechten am Netz-Panel.

Ab 8,5 Zoll mit constrained Layout und ab 9,5 Zoll ohne bekommt die Flügelachse einen Tick bei 160,
nahe an ihrem rechten Ende, und das Label „160“ ragt 9 pt über die Axes hinaus. Auch dafür schafft
constrained Layout Platz: Der rechte Rand wächst um genau so viel.

## Die Bibliothek zeichnet es

Das Dashboard ohne Layout-Engine. `plt.subplot_mosaic` nimmt das Raster als Liste von Zeilen aus
Namen und gibt die Figure und ein Dict von Axes zurück: `axd["season"]` ist das Panel namens
`"season"`. Das Saison-Panel wird mit <DocLink lib="matplotlib" api="axes.Axes.plot" /> gezeichnet,
das Flügel-Panel mit <DocLink lib="matplotlib" api="axes.Axes.hist" />, das Netz-Panel
mit <DocLink lib="matplotlib" api="axes.Axes.barh" /> und das Stunden-Panel
mit <DocLink lib="matplotlib" api="axes.Axes.bar" />. Jedes Mal setzt <DocLink lib="matplotlib" api="axes.Axes.set" />
den Titel und beide Beschriftungen in einem Aufruf. Nach dem Layout,
das <DocLink lib="matplotlib" api="figure.Figure.draw_without_rendering" /> ausführt, ohne etwas zu
zeichnen, gibt der Code aus, wo jede Axes gelandet ist
(<DocLink lib="matplotlib" api="axes.Axes.get_position" />, als Anteile der Figure). Dann prüft
er, ob der Titel des Netz-Panels in die x-Beschriftung des Saison-Panels hineinreicht, und
vergleicht dazu die Rahmen, die <DocLink lib="matplotlib" api="artist.Artist.get_window_extent" /> für
beide liefert.

<PythonPanel code={examples.none} />

Die Axes auf den Standardanteilen: 0,125 bis 0,477 in der Breite und 0,53 bis 0,88 in der Höhe für
das Saison-Panel. Und der Titel läuft in die x-Beschriftung: `True`. In der Skizze sind das 17 pt
Überlappung.

Dieselbe Figure mit einem Argument mehr, `layout="constrained"`
(<DocLink lib="matplotlib" guide="users/explain/axes/constrainedlayout_guide" />):

<PythonPanel code={examples.constrained} />

Die Axes rücken an die Ränder der Figure, 0,086 bis 0,500 in der Breite für das Saison-Panel, und
die Prüfung sagt `False`. Titel und x-Beschriftung liegen jetzt 6 pt auseinander: ein Abstand von
3 pt unter dem Text des oberen Panels und einer über dem des unteren. (matplotlib im Browser misst
Text ein wenig anders als ein installiertes matplotlib, deshalb kann eine Position mit
constrained Layout in der dritten Nachkommastelle abweichen, 0,959 statt 0,956.) Auch `fig.tight_layout()`, das frühere Module
aufrufen (<DocLink lib="matplotlib" api="figure.Figure.tight_layout" />), schafft Platz für den
Text, aber nur einmal, wenn du es aufrufst. Constrained Layout läuft jedes Mal, wenn die Figure
gezeichnet wird, und kommt auch mit überspannten Zellen und Farbleisten zurecht.

`plt.subplots(2, 2)` und `plt.subplot_mosaic` erzeugen dieselbe Art Raster. Das erste gibt die Axes
als NumPy-Array von 2 × 2 zurück, du erreichst ein Panel also über Zeile und Spalte. Das zweite gibt
ein Dict zurück, du erreichst es über seinen Namen. Jede Axes kennt die Zellen, die sie bedeckt
(<DocLink lib="matplotlib" api="axes.Axes.get_subplotspec" />). Das Saison-Panel des Mosaiks bedeckt
Zeile 0 und die Spalten 0 und 1:

<PythonPanel code={examples.grid} />

Die Anleitungen <DocLink lib="matplotlib" guide="users/explain/axes/arranging_axes" />
und <DocLink lib="matplotlib" guide="users/explain/axes/mosaic" /> zeigen weitere Raster: ungleiche
Zeilen und Spalten, Panels in Panels, leere Zellen.

<TryThis>

- Füg im ersten Snippet `fig.subplots_adjust(hspace=0.5)` in der Zeile nach dem Aufruf von
  `subplot_mosaic` ein (<DocLink lib="matplotlib" api="figure.Figure.subplots_adjust" />). Die Zeilen
  rücken auseinander, das Saison-Panel beginnt jetzt bei 0,572 der Höhe, und die Prüfung wird
  `False`. Das ist die Lösung von Hand: Du wählst den Anteil selbst, und er passt nur für diese Größe und diesen Text.
- Ändere in beiden Snippets `figsize=(8, 6)` zu `figsize=(5, 3.75)`. Ohne Engine ändern sich
  die ausgegebenen Positionen nicht: Das Raster behält seine Anteile, der Text seine Größe, und die
  Überlappung wächst (28 pt in der Skizze bei 5 Zoll). Mit constrained Layout bleibt die Prüfung
  bei `False`, und dafür werden die Axes kleiner.
- Füg im zweiten Snippet `width_ratios=[2, 1],` unter `layout="constrained",` ein. Die Axes der
  linken Spalte sind jetzt doppelt so breit wie die der rechten: Das Saison-Panel reicht von 0,086
  bis 0,638.

</TryThis>

**Fazit:** Ein Raster von Axes kommt aus `plt.subplots` (nach Position) oder `plt.subplot_mosaic`
(nach Namen, mit überspannten Zellen). Ohne Layout-Engine sitzt das Raster auf festen Anteilen der
Figure, und der Text um die Axes, in Punkten bemessen, kann in seine Nachbarn oder über den Rand
laufen, umso mehr, je kleiner die Figure ist. Gib `layout="constrained"` an, und matplotlib schafft
Platz für den Text, bevor es die Axes setzt.
