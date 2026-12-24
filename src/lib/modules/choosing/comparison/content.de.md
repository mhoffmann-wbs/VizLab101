<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Ein Vergleich fragt, welche Gruppe mehr hat, wie viel mehr, und wo jede Gruppe unter den anderen steht.
Welche Art fängt die Station am häufigsten? Ist es der Zilpzalp oder die Mönchsgrasmücke? Balken
beantworten solche Fragen gut, weil du sie als Position auf einer gemeinsamen Skala liest, der Kodierung,
die du am genauesten liest (siehe das Modul zu Kodierungen in Kapitel 2).

Trotzdem kann ein Balkendiagramm den Vergleich schwer machen. Bei 25 Arten zählen zwei Entscheidungen so
viel wie die Balken selbst: die **Reihenfolge** der Balken und ihre **Richtung**.

## Du bist dran: Finde eine Art über ihren Platz

Das Diagramm zeigt, wie oft jede der 25 Arten 2026 gefangen wurde. Die Aufgabe fragt nach einem Platz,
zum Beispiel nach der Art auf Platz 5 der Fangzahlen. Klicke ihren Balken an. Probiere es in allen drei
Reihenfolgen:

- **Wie in der Tabelle**: die Reihenfolge der Artenliste. Sie ist systematisch, so wie Bestimmungsbücher
  die Vögel ordnen.
- **A–Z**: nach dem englischen Namen sortiert.
- **Nach Anzahl**: die am häufigsten gefangene Art zuerst.

Lege die Balken danach hin und vergleiche.

<Lesson />

In der Reihenfolge der Tabelle musst du jeden Balken mit jedem anderen vergleichen, um einen Platz zu
finden. A–Z hilft auch nicht: Diese Reihenfolge ist richtig, um eine Art nachzuschlagen, deren Namen du
schon kennst, aber über die Größe sagt sie nichts. Sie gruppiert Arten sogar nach einem Zufall der
Benennung: Fünf „Common …“-Arten stehen beieinander. Nach Anzahl sortiert ist der Platz einfach die
Position: Zähle fünf Balken von links oder von oben.

Stehende Balken zwingen die langen Namen in eine Schräge. Liegende Balken geben jedem Namen eine eigene
Zeile, die du wie Text liest, und 25 davon passen untereinander. Nimm liegende Balken, wenn die
Beschriftungen lang sind oder es viele gibt.

Das Sortieren hat eine Ausnahme. Wenn die Kategorien eine eigene Reihenfolge haben, behalte sie: Monate,
Fettklassen 0 bis 8, Altersgruppen. März, April und Mai nach Anzahl zu sortieren, würde die Frage „Wie
ändert es sich von Monat zu Monat?“ zerstören.

## Die Bibliothek zeichnet es

Hier ist das sortierte Diagramm in allen vier Bibliotheken, mit den Artkürzeln aus `captures.csv` als
Beschriftung. Zwei Dinge unterscheiden sich: wo sortiert wird und an welchem Ende der erste Balken steht.

- **Sortieren**: matplotlib, seaborn und plotly zeichnen die Kategorien in der Reihenfolge, in der sie sie
  bekommen. Also zählt pandas mit `groupby("species").size()`
  (<DocLink lib="pandas" api="api.typing.DataFrameGroupBy.size" />) und sortiert
  mit <DocLink lib="pandas" api="Series.sort_values" />. `value_counts()` liefert dieselben sortierten
  Zahlen in einem Schritt (<DocLink lib="pandas" api="Series.value_counts" />). seaborn bekommt die
  sortierten Arten als `order=`. **Altair** sortiert in der Kodierung: `sort="-x"` auf dem y-Kanal heißt
  „nach dem Wert auf x, der größte zuerst“ (<DocLink lib="altair" guide="encodings/channel_options" label="sort" />).
- **Richtung**: matplotlibs <DocLink lib="matplotlib" api="axes.Axes.barh" /> und plotlys
  Balken (<DocLink lib="plotly" api="express.bar" /> mit `orientation="h"`) setzen die erste Kategorie
  nach unten, weil eine y-Achse nach oben zählt. Deshalb dreht der Code ihre Achsen um: matplotlib
  mit <DocLink lib="matplotlib" api="axes.Axes.invert_yaxis" />, plotly mit
  `update_yaxes(autorange="reversed")` (<DocLink lib="plotly" api="graph_objects.Figure#update_yaxes" />).
  seaborns <DocLink lib="seaborn" api="countplot" /> und Altair setzen die erste Kategorie nach oben,
  wie in einer Liste.

<LibraryPanels code={examples.libraries} />

<TryThis>

- Bleib in der Lektion bei der Reihenfolge der Tabelle und entscheide: Wird der Zilpzalp oder die
  Mönchsgrasmücke häufiger gefangen? Sortiere dann nach Anzahl. Der Zilpzalp liegt vorn, 334 zu 323,
  Platz 5 und 6. In der Reihenfolge der Tabelle stehen zwei andere Arten zwischen ihnen.
- Lösche im **matplotlib**-Panel die Zeile `ax.invert_yaxis()` und führe den Code erneut aus. ROBIN, die
  am häufigsten gefangene Art, steht jetzt unten. Lösche im **plotly**-Panel die Zeile mit
  `update_yaxes`: dasselbe.
- Ändere im **Altair**-Panel `sort="-x"` in `sort="x"`. Jetzt steht WHEAT (der Steinschmätzer,
  27 Fänge) oben. Lösche `sort="-x"` ganz, und die Arten stehen von A bis Z nach Kürzel: BLABI, die
  Amsel, kommt zuerst.
- Schau im **plotly**-Panel auf die Namen: plotly beschriftet nur jede zweite Art, weil 25 Namen nicht in
  seine Standardhöhe von 450 px passen. Füge vor `fig.show()` die Zeile `fig.update_layout(height=650)`
  ein (<DocLink lib="plotly" api="graph_objects.Figure#update_layout" />), und alle 25 erscheinen.

</TryThis>

**Fazit:** Sortiere die Balken nach Wert, außer die Kategorien haben eine eigene Reihenfolge, und lege
sie hin, wenn die Namen lang sind. Prüfe dann, wo deine Bibliothek den ersten Balken hinsetzt.
