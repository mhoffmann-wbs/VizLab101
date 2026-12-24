<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Manche Unterschiede siehst du, bevor du anfängst zu suchen. Ein oranger Punkt unter blauen fällt dir
sofort ins Auge, egal wo er liegt und wie viele blaue Punkte ihn umgeben. Dein Sehsystem findet ihn
parallel, im ganzen Bild auf einmal, in einem Bruchteil einer Sekunde. Solche Unterschiede heißen
**präattentiv**. Der Farbton ist einer, ebenso Größe, Ausrichtung, Bewegung und, etwas schwächer,
einfache Formen.

Das klappt nicht mehr, wenn das Gesuchte erst durch **zwei Merkmale zusammen** bestimmt ist. 1980
zeigten Anne Treisman und Garry Gelade Versuchspersonen Bilder, in denen das Ziel zum Beispiel das
einzige orange Dreieck unter orangen Kreisen und blauen Dreiecken war. Jedes andere Element teilt dann
ein Merkmal mit dem Ziel, nichts springt heraus, und die Personen mussten die Elemente mehr oder weniger
einzeln prüfen. Jedes weitere Element kostete Zeit. Bei Zielen, die sich in einem einzigen Merkmal
unterschieden, änderte sich die Zeit mit der Zahl der Elemente kaum.

Für ein Diagramm heißt das: Was sofort auffallen soll, braucht ein eigenes Merkmal, das sonst nichts im
Diagramm hat.

## Du bist dran: Finde den Gartenrotschwanz

Jeder Punkt ist ein Vogel im Netz, und einer davon ist ein Gartenrotschwanz unter Rotkehlchen. Wähle,
wodurch er sich unterscheidet, drück auf **Start** und klick auf das Viertel des Diagramms, in dem du
ihn siehst (oder geh mit Tab zum Viertel und drück Enter). Beantworte ein paar Suchbilder mit 10 Vögeln
und ein paar mit 60, erst für Farbe, dann für Farbe + Form. Die Tabelle hält deine mittlere Zeit je
Antwort fest und wie viel jeder weitere Vogel dazu kostet.

<Lesson />

Mit Farbe allein dauern 60 Vögel etwa so lange wie 10: Der orange Punkt springt heraus, und die Zeit je
weiterem Vogel bleibt nahe null. Bei Farbe + Form ist der Gartenrotschwanz das einzige orange
_Dreieck_, und sowohl die orangen Kreise als auch die blauen Dreiecke sehen halb richtig aus. Du musst
sie dir ansehen, und mit 60 Vögeln brauchst du merklich länger als mit 10. Form allein liegt meist
dazwischen: Ein Dreieck unter Kreisen findest du schnell, aber weniger zuverlässig als eine Farbe.

Eine Einschränkung: Im Farbversuch ist die Farbe absichtlich das einzige Signal. Wenn Blau und Orange
für dich ähnlich aussehen, ist dieser Versuch für dich schwer, und genau darum geht es in Kapitel 3.

## Die Bibliothek zeichnet es

Hier sind die 618 Rotkehlchen und Gartenrotschwänze aus Kapitel 1, Flügel gegen Masse, dreimal,
gezeichnet mit matplotlibs <DocLink lib="matplotlib" api="axes.Axes.scatter" /> in drei Axes
aus <DocLink lib="matplotlib" api="pyplot.subplots" />. Die Rotkehlchen sind immer blaue Kreise
(`"tab:blue"`, matplotlibs Standardblau). Die Gartenrotschwänze liegen darüber und unterscheiden
sich durch die Farbe (`"tab:orange"`), durch die Form (Marker `"^"`, ein Dreieck) oder durch beides.
Die Namen aller Marker stehen in der <DocLink lib="matplotlib" guide="gallery/lines_bars_and_markers/marker_reference" label="Marker-Übersicht" />.

<PythonPanel code={examples.search} />

Im linken Panel siehst du sofort, wo die Gartenrotschwänze sind: eine Wolke rechts von den Rotkehlchen
(längere Flügel) und weiter unten (leichter). Im mittleren Panel musst du genauer hinsehen. Die 81
Dreiecke haben dasselbe Blau wie die 537 Kreise, und wo sich die beiden Wolken überlappen, gehen sie
unter. Im rechten Panel sorgt die Farbe dafür, dass sie herausspringen, und die Form dafür, dass das
Diagramm auch ohne Farbe funktioniert: schwarz-weiß gedruckt oder für jemanden, der die beiden Farben
nicht unterscheiden kann. Zwei Merkmale für dieselbe Spalte nennt man eine **redundante Kodierung**.

## Farbe und Form in vier Bibliotheken

Hier ist diese redundante Kodierung, Farbe und Form für die Art, in allen vier Bibliotheken: matplotlib
mit einem `scatter`-Aufruf je Art und jeweils einem `marker`,
seaborns <DocLink lib="seaborn" api="scatterplot" /> mit `hue` und `style` auf derselben Spalte,
plotlys <DocLink lib="plotly" api="express.scatter" /> mit `color` und `symbol`
(<DocLink lib="plotly" guide="marker-style" />) und Altair mit einem `color`- und
einem <DocLink lib="altair" api="channels/Shape" label="shape" />-Kanal. Jede Bibliothek hat ihre
eigene Reihenfolge von Standardformen, deshalb nennt der Code sie, so wie du Farben nennen würdest:
REDST bekommt den Kreis und ROBIN das Dreieck, die Arten in alphabetischer Reihenfolge. seaborn, plotly
und Altair zeigen dann eine Legende für beide Merkmale, weil sie dieselbe Spalte kodieren.

<LibraryPanels code={examples.redundant} />

<TryThis>

- Spiel in der Übung Farbe + Form mit 10 Vögeln und mit 60 durch, jeweils ein paar Suchbilder. Dann
  dasselbe für Farbe allein. Vergleiche die Spalte „Je Vogel mehr“: nahe null für Farbe, deutlich über
  null für Farbe + Form.
- Mach im ersten Python-Panel die Gartenrotschwänze größer: Ergänze `s=80` im zweiten
  `scatter`-Aufruf. Die Standardgröße ist `s=36` (in Punkt², das Quadrat der Standard-Markergröße 6).
  Auch Größe springt heraus, und das mittlere Panel funktioniert jetzt viel besser.
- Lösch im seaborn-Panel das Argument `markers`. seaborn wählt eigene Marker: ROBIN wird ein Kreis und
  REDST ein X, in der Reihenfolge, in der die Arten zuerst in den Daten vorkommen. Ohne `symbol_map`
  gibt plotly ROBIN einen Kreis und REDST eine Raute. Schreib in Altair `shape="species:N"` ohne die
  Skala: REDST bekommt einen Kreis und ROBIN ein Quadrat, in alphabetischer Reihenfolge.
- Lösch im matplotlib-Panel `, marker=markers[name]`: Jeder Vogel ist wieder ein Kreis (der Standard
  `"o"`), und nur die Farbe unterscheidet die Arten.

</TryThis>

**Fazit:** Gib dem, was sofort auffallen soll, ein eigenes Merkmal, meist eine Farbe, das sonst nichts
im Diagramm hat. Ein Ziel, das sich nur durch eine Kombination von Merkmalen
unterscheidet, springt nicht heraus, und man muss danach suchen. Wenn Farbe eine Gruppe trägt, füge ein
zweites Merkmal wie die Form hinzu, damit das Diagramm auch ohne Farbe lesbar bleibt.
