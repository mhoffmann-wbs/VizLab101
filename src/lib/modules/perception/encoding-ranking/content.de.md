<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Ein Diagramm macht aus Zahlen etwas, das du siehst: eine **Position**, eine **Länge**, einen **Winkel**, eine
**Fläche** oder eine **Farbe**. Das sind die _Kodierungen_ des Diagramms, und sie lassen sich nicht gleich gut
lesen. 1984 zeigten William Cleveland und Robert McGill Versuchspersonen Paare markierter Werte und fragten, wie
viel Prozent der kleinere vom größeren ist. Am genauesten urteilten die Leute, wenn beide Werte auf einer
gemeinsamen Skala lagen, dann bei Längen, dann bei Winkeln, und am ungenauesten bei Flächen und Farbtönen.
Spätere Studien mit viel mehr Teilnehmenden fanden dieselbe Reihenfolge.

Die Kodierung, die du wählst, entscheidet also, wie genau dein Publikum vergleichen kann. Das kannst du an dir
selbst ausprobieren.

## Du bist dran: zwölf Netze, fünf Kodierungen

Das Diagramm unten zeigt, wie viele Vögel jedes der zwölf Japannetze auf Skerryholm 2026 gefangen hat, alle
4.499 Fänge. Es beginnt als Torte. Zwei Netze sind mit **A** und **B** markiert, B ist das kleinere. Schätze mit
dem Regler, wie viel Prozent B von A ist, und drücke **Prüfen**. Mach ein paar Paare, wechsle dann die Kodierung
und mach noch ein paar. Die Tabelle ordnet die Kodierungen nach deinem mittleren Fehler.

<Lesson />

Im **Positions**-Diagramm sitzt jeder Punkt auf derselben senkrechten Skala, du vergleichst also zwei Höhen. Das
**Längen**-Diagramm hat dieselben Balken, aber jeder beginnt auf einer anderen Höhe: Jetzt musst du zwei Längen
vergleichen, und das ist schwerer. In der **Torte** vergleichst du Winkel, im **Flächen**-Diagramm Kreise, deren
Fläche proportional zur Zahl ist. Ein Kreis mit doppelter Fläche wirkt nicht doppelt so groß, deshalb verschätzt
man sich bei Flächenverhältnissen leicht. Im **Farb**-Diagramm heißt eine dunklere Kachel mehr Fänge. Du siehst,
welche Kacheln dunkel sind, kannst aber kaum sagen, um wie viel dunkler.

## Die Bibliothek zeichnet es

Hier sind dieselben Zahlen in matplotlib, einmal als Torte mit <DocLink lib="matplotlib" api="axes.Axes.pie" />
und einmal als Balken mit <DocLink lib="matplotlib" api="axes.Axes.bar" />, nebeneinander.
Zuerst zählt die pandas-Methode <DocLink lib="pandas" api="Series.value_counts" /> die Zeilen je Netz, und
`sort_index()` bringt die Netze in Reihenfolge:

<PythonPanel code={examples.pieAndBars} />

N01 hat die meisten Vögel gefangen (851), N06 die wenigsten (121). Sieh dir jetzt N04, N05 und N06 in der Torte
an: drei schmale Stücke mit 148, 125 und 121 Fängen. Welches ist das größte? Im Balkendiagramm stehen die drei
Balken auf einer Grundlinie, und du siehst sofort, dass N04 etwas höher ist als die anderen beiden.

Das Balkendiagramm gewinnt, deshalb gibt es es hier in allen vier Bibliotheken. Wechsle zwischen ihnen. Das
Diagramm ist dasselbe, aber jede Bibliothek zählt auf ihre eigene Art:

- **matplotlib** zeichnet nur, was es bekommt, also zählt pandas vorher, mit
  `groupby` (<DocLink lib="pandas" api="DataFrame.groupby" />) und `size()`.
- **seaborn** zählt mit <DocLink lib="seaborn" api="countplot" /> selbst. Es ordnet die Balken so, wie die Netze
  in den Daten vorkommen, deshalb sortiert der Code sie.
- **plotly** zeichnet mit <DocLink lib="plotly" api="express.bar" /> die Zahlen, die es bekommt, also zählt auch
  hier pandas.
- **Altair** zählt in der Kodierung: `count()` auf dem y-Kanal
  (<DocLink lib="altair" guide="encodings/index" />), mit <DocLink lib="altair" guide="marks/bar" label="mark_bar" /> für die Balken.

<LibraryPanels code={examples.libraries} />

<TryThis>

- Stell die Lektion auf **Farbe** und finde das Netz mit den wenigsten Fängen. Wechsle dann zu **Position** und
  prüfe. Es ist N06 mit 121, knapp unter N05 mit 125: zwei Kacheln, die du nicht unterscheiden kannst.
- Welches Netz hat etwa halb so viele Vögel gefangen wie N01? Antworte zuerst in der Torte, dann im
  Positions-Diagramm. Es ist N08 mit 468 Fängen, 55 % der 851 von N01.
- Füge im ersten Python-Feld `autopct="%.0f%%"` in `left.pie(...)` ein. Jetzt steht auf jedem Stück sein
  Prozentwert: N01 hat 19 % aller Fänge. Eine Torte, die Zahlen braucht, um gelesen zu werden, ist eine Tabelle.
- Sortiere die Balken nach Größe: Schreib `per_net = per_net.sort_values(ascending=False)` vor das Zeichnen. Die
  Reihenfolge ist dann N01, N02, N03, N08, N11, N10, N12, N07, N09, N04, N05, N06. In Altair geht dasselbe mit
  `alt.X("net_id:N", sort="-y")`.

</TryThis>

**Fazit:** Wenn dein Publikum Werte vergleichen soll, setz sie auf eine gemeinsame Skala: Positionen oder Balken
auf einer gemeinsamen Grundlinie. Winkel, Flächen und Farbtöne werden ungenauer gelesen. Heb sie dir für Fälle
auf, in denen der genaue Vergleich nicht zählt, oder für eine zweite Variable zusätzlich zur Position.
