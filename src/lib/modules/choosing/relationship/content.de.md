<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Eine Frage nach einem Zusammenhang will wissen, ob sich zwei Spalten gemeinsam bewegen. Wenn die eine
steigt, steigt dann die andere auch, fällt sie, oder passiert nichts? Für zwei numerische Spalten ist
das Streudiagramm das Diagramm der Wahl: ein Punkt pro Zeile, eine Spalte auf x und die andere auf y.
Lege die Spalte, von der du glaubst, dass sie die andere antreibt, auf x und die, die darauf reagiert,
auf y. Eine Trendlinie fasst die Punktwolke zusammen, und eine dritte Spalte, etwa eine Gruppe, kommt
auf die Farbe.

Die Frage hier: Wiegen Vögel mit längeren Flügeln mehr? Skerryholm hat 2026 537 Rotkehlchen und 81
Gartenrotschwänze gefangen, zwei kleine Vögel aus derselben Familie (Fliegenschnäpper), und jeder Vogel wurde
vermessen und gewogen. Ein Rotkehlchen fehlt: der 192-g-Vogel aus dem ersten Blick in Kapitel 0, eine
Masse, die ohne Dezimalpunkt eingetippt wurde.

## Du bist dran: eine Linie oder zwei?

Beginne mit den Rotkehlchen und ihrer Trendlinie. Nimm dann die Gartenrotschwänze dazu, und färbe zum
Schluss die Arten ein und gib jeder ihre eigene Linie. Die Tabelle unter dem Diagramm zeigt für jede
Linie r (wie eng die Punkte einer Geraden folgen, von −1 bis +1) und die Steigung (wie viele Gramm ein
Vogel pro Millimeter Flügel mehr wiegt).

<Lesson />

Innerhalb jeder Art lautet die Antwort Ja. Ein Rotkehlchen mit längerem Flügel ist schwerer, um 0,34 g
pro Millimeter (r = +0,47), ein Gartenrotschwanz um 0,32 g (r = +0,50). Eine Linie durch alle 618 Vögel
sagt das Gegenteil: Sie fällt um 0,08 g pro Millimeter (r = −0,15). Beide Linien sind richtig
berechnet. Die eine Linie beantwortet eine andere Frage, weil sie zwei Arten mischt, die sich
unterscheiden. Gartenrotschwänze ziehen zum Überwintern nach Westafrika und haben lange Flügel (Median
80 mm gegenüber 73 mm bei den Rotkehlchen), aber einen leichten Körper (Median 15,7 g gegenüber 18,2 g).
Ihre Wolke liegt rechts unterhalb der Wolke der Rotkehlchen, und eine Linie durch beide Wolken kippt
nach unten.

Ein Trend, der sich umkehrt, wenn du die Daten in Gruppen aufteilst, heißt Simpson-Paradoxon. Im
Streudiagramm kündigt es sich an: zwei Wolken, wo du eine erwartet hast. Färbe deshalb die Gruppen ein,
bevor du eine Linie durch alles ziehst, und gib jeder Gruppe ihre eigene Linie, wenn sie sich
unterscheiden.

Das Streudiagramm ist der Standard für zwei numerische Spalten, und ein paar Fälle verlangen etwas
anderes:

- **Viele Punkte**, die sich gegenseitig verdecken: Transparenz, Sechseck-Bins oder eine 2D-Dichte
  (Kapitel 2, Overplotting).
- **x hat nur wenige geordnete Werte**, etwa der Fettwert von 0 bis 8: Die Punkte stapeln sich in
  Spalten, also passt eine Box oder ein Streifen pro Wert besser.
- **x ist die Zeit**: eine Linie, die die Werte der Reihe nach verbindet (Veränderung über die Zeit,
  weiter hinten in diesem Kapitel).
- **Viele Spalten auf einmal**: ein Pairplot oder eine Korrelations-Heatmap (Kapitel 8).

Und r misst nur, wie nah die Punkte an einer Geraden liegen. Vier ganz verschiedene Bilder können
dasselbe r haben, wie die vier Netze in Kapitel 0 gezeigt haben. Sieh dir also die Punkte an, bevor du
der Zahl traust.

## Die Bibliothek zeichnet es

seaborns <DocLink lib="seaborn" api="regplot" /> zeichnet ein Streudiagramm und seine
Kleinste-Quadrate-Gerade in einem Aufruf (`ci=None` lässt das Konfidenzband um die Linie weg). Hier
zeichnet es beide Diagramme nebeneinander: links eine Linie für alle Vögel, rechts eine pro Art, wofür
pandas die Vögel zuerst mit <DocLink lib="pandas" api="DataFrame.groupby" /> aufteilt. Das Panel gibt
außerdem für jede Linie r aus, berechnet mit <DocLink lib="pandas" api="Series.corr" />. Das
seaborn-Tutorial zur Regression erklärt die Linie und ihr Band
(<DocLink lib="seaborn" guide="tutorial/regression" />).

<PythonPanel code={examples.lines} />

## Nach Gruppe einfärben, in vier Bibliotheken

Hier ist das Streudiagramm mit der Art auf der Farbe, in allen vier Bibliotheken. Es ist jedes Mal
dasselbe Diagramm: matplotlibs <DocLink lib="matplotlib" api="axes.Axes.scatter" /> einmal pro Art (ein
Aufruf pro Farbe), seaborns <DocLink lib="seaborn" api="scatterplot" /> mit `hue`,
plotlys <DocLink lib="plotly" api="express.scatter" /> mit `color` und Altairs `mark_point`
(<DocLink lib="altair" guide="marks/point" label="mark_point" />) mit einer `color`-Kodierung. Alle vier
filtern zuerst auf dieselbe Weise: die zwei Arten, dann die Massen unter 100 g.

<LibraryPanels code={examples.scatter} />

<TryThis>

- Lösche im regplot-Panel die Zeile `birds = birds[birds["mass_g"] < 100]` und führe es aus. Das
  192-g-Rotkehlchen ist zurück, die y-Achse reicht bis 200 g, und r fällt für alle Vögel auf −0,04 und
  für die Rotkehlchen auf 0,09. Ein Tippfehler verdeckt den Zusammenhang.
- Tausche die Achsen: `x="mass_g", y="wing_mm"` in den regplot-Aufrufen. r bleibt gleich (es ist
  symmetrisch), aber die Steigung ist jetzt Millimeter pro Gramm: 0,64 mm pro Gramm bei den
  Rotkehlchen.
- Ersetze die ganze Abbildung durch einen Aufruf: `sns.lmplot(birds, x="wing_mm", y="mass_g", hue="species", markers=["o", "^"], ci=None)`. Er zeichnet beide Arten mit eigener Farbe, eigenem Marker und eigener
  Linie, dazu eine Legende (<DocLink lib="seaborn" api="lmplot" />).

</TryThis>

**Fazit:** Zeichne für zwei numerische Spalten ein Streudiagramm, den Antrieb auf x und die Reaktion auf
y. Suche nach Gruppen, bevor du einer Trendlinie traust, und wenn es Gruppen gibt, färbe sie ein und
zeichne eine Linie pro Gruppe.
