<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Eine Frage nach der Verteilung fragt, wie sich die Werte einer Spalte verteilen. Wo liegt die Mitte? Wie
breit ist die Streuung? Gibt es einen Gipfel oder zwei, einen langen Ausläufer, einen Wert weit weg vom
Rest? Welcher Anteil liegt unter einer Schwelle? Kein einzelnes Diagramm beantwortet all das. Jedes der
üblichen fünf beantwortet eine dieser Fragen am besten.

Die Spalte hier stellt eine echte Frage beim Beringen. Dorngrasmücke (Common Whitethroat) und
Klappergrasmücke (Lesser Whitethroat) sehen sich in der Hand ähnlich, und die Flügellänge ist eines der
Maße, die sie unterscheiden. Skerryholm hat 2026 zusammen 265 der beiden Arten gefangen. Unten stehen ihre
Flügel, alle 265 gemeinsam und ohne Artangabe, so wie die Messwerte aussähen, bevor jemand die Vögel
sortiert hat.

## Du bist dran: Welches Diagramm beantwortet welche Frage?

Die fünf Diagramme teilen sich eine x-Achse, die Flügellänge. Wähle eine Frage, dann das Diagramm, das
sie beantwortet. Danach sagt dir jedes Diagramm, was es zu dieser Frage zeigt.

<Lesson />

Die erste Frage hat eine Falle. Der Boxplot beantwortet sie am schnellsten: Der Median ist 70 mm, und die
Hälfte der Vögel liegt zwischen 65 und 73 mm. Diese Zusammenfassung stimmt, und sie führt in die Irre.
Histogramm und Dichtekurve zeigen zwei Gipfel, um 65 und 73 mm, mit einer Senke bei 68 mm, wo nur 7 Vögel
liegen. Das sind die beiden Arten: 112 Klappergrasmücken mit einem Median von 65 mm und 153
Dorngrasmücken mit einem Median von 72 mm. Für eine Mischung aus zwei Gruppen gibt es keinen typischen
Flügel, und der Median von 70 mm fällt zwischen die Gipfel.

Schau dir also die Form an, bevor du sie zusammenfasst. Kurz gesagt leisten die fünf Diagramme Folgendes:

- **Streifendiagramm**: jeder Wert als Punkt. Es funktioniert bis zu einigen Hundert Werten und zeigt
  Details, etwa dass die Flügel in ganzen Millimetern gemessen sind.
- **Histogramm**: die Form, in Klassen gezählt. Die Klassen ändern, was du siehst (siehe den ersten
  Blick in Kapitel 0).
- **Dichtekurve**: die Form, geglättet. Die Glättung (die Bandbreite) ändert, was du siehst, und die
  Kurve reicht über die Daten hinaus: Sie beginnt bei 54,7 mm, obwohl kein Vogel einen Flügel unter
  59 mm hat.
- **Boxplot**: fünf Zahlen und die Ausreißer. Viele Boxen passen nebeneinander, um Gruppen zu
  vergleichen, aber eine Box verbirgt Gipfel.
- **ECDF**: der Anteil der Werte bis zu jedem Punkt, ohne Klassen und ohne Glättung. Anteile und
  Perzentile liest du direkt an der Kurve ab.

## Die Bibliothek zeichnet es

seaborn hat für jedes der fünf eine Funktion, und hier teilen sie sich eine Abbildung: fünf Axes
aus <DocLink lib="matplotlib" api="pyplot.subplots" /> mit `sharex=True`. Die Funktionen
sind <DocLink lib="seaborn" api="stripplot" />, <DocLink lib="seaborn" api="histplot" /> (mit
`discrete=True`: ein Balken pro ganzem Millimeter), <DocLink lib="seaborn" api="kdeplot" />, die
Funktion <DocLink lib="seaborn" api="boxplot" /> und <DocLink lib="seaborn" api="ecdfplot" />. Das Panel
gibt außerdem `describe()` aus (<DocLink lib="pandas" api="Series.describe" />): Seine Werte für 25 %,
50 % und 75 % sind die Box. Das seaborn-Tutorial zu Verteilungen behandelt sie alle
(<DocLink lib="seaborn" guide="tutorial/distributions" />).

<PythonPanel code={examples.fiveViews} />

## Eine Box pro Gruppe, in vier Bibliotheken

Boxplots sind dafür gemacht, Gruppen zu vergleichen. Hier ist eine Box pro Art, in allen vier
Bibliotheken:

- matplotlibs <DocLink lib="matplotlib" api="axes.Axes.boxplot" /> nimmt eine Liste von Werten pro Box,
  also teilt pandas die Flügel zuerst nach Art auf. `orientation="horizontal"` legt die Boxen hin, und wie
  bei liegenden Balken landet die erste Box unten, also dreht der Code die Achse um.
- seaborns <DocLink lib="seaborn" api="boxplot" /> und plotlys <DocLink lib="plotly" api="express.box" />
  teilen selbst nach `y="species"` auf. In plotly listet `category_orders` die Gruppen von oben nach unten.
- In Altair ist die Box eine eigene Markierung, `mark_boxplot` (<DocLink lib="altair" guide="marks/boxplot" label="mark_boxplot" />),
  und Vega berechnet ihre Zahlen im Browser.

Alle vier zeichnen dieselben zwei Boxen: die Klappergrasmücken von 63 bis 66 mm um einen Median von 65,
die Dorngrasmücken von 70 bis 74 mm um 72. Ein Unterschied steckt im Code: plotly.js berechnet die
Quartile nach einer eigenen Regel, an Position p·n − 0,5 der sortierten Werte, wo NumPy (und damit
matplotlib, seaborn und Vega) (n − 1)·p nimmt. Bei ganzen Millimetern macht das hier keinen Unterschied,
aber bei anderen Daten kann plotlys Box etwas breiter oder schmaler sein.

<LibraryPanels code={examples.boxes} />

<TryThis>

- Ergänze im Aufruf von `histplot` das Argument `hue="species"` und führe den Code aus. Die Balken teilen
  sich nach Art: Die Klappergrasmücken (LESWH) bilden den linken Gipfel, die Dorngrasmücken (WHITE) den
  rechten. Ihre Flügel überlappen von 67 bis 69 mm.
- Gib `kdeplot` eine größere Bandbreite: `bw_adjust=2`. Die beiden Gipfel verschmelzen zu einem, bei etwa
  71 mm. Eine zu stark geglättete Dichtekurve verbirgt genau das, was das Histogramm zeigt.
- Ändere den Boxplot in `sns.boxplot(wings, x="wing_mm", y="species", ax=axes[3])`. Jetzt gibt es zwei
  Boxen, mit Medianen von 65 und 72 mm. Eine Box pro Gruppe ist der Zweck von Boxplots.
- Fahre im **plotly**-Panel der Boxen mit der Maus über die Box der Klappergrasmücken. plotly zeigt, was
  es berechnet hat: die Zäune (fences) bei 59 und 69 mm (die Enden der Whisker), q1 63, Median 65, q3 66.

</TryThis>

**Fazit:** Beginne bei einer Spalte mit einem Diagramm, das die Form zeigt (Histogramm oder Dichtekurve).
Nimm einen Boxplot, um Gruppen zu vergleichen, eine ECDF, um Anteile abzulesen, und ein Streifendiagramm,
um jeden Wert zu sehen.
