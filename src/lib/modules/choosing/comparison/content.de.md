<script>
	import Lesson from './Lesson.svelte';
	import Groups from './Groups.svelte';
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

## Zwei Gruppierungen zugleich: nebeneinander oder übereinander

Manchmal teilt sich jede Kategorie noch einmal. Die Station bestimmt bei jedem beringten Vogel das Alter:
Ein diesjähriger Vogel ist in diesem Jahr geschlüpft, ein Altvogel früher. Sechs Arten und zwei
Altersklassen ergeben zwölf Zahlen. Balken mit einer Farbe pro Alter können sie auf zwei Arten zeigen.
**Gruppierte** Balken stellen die Altersklassen innerhalb jeder Art nebeneinander, jeder Balken steht auf 0. **Gestapelte** Balken zeichnen einen Balken pro Art und türmen die Altersklassen übereinander. Eine
dritte Form kommt ohne Balken aus: Ein **Punktdiagramm** gibt jeder Art eine Linie und markiert die zwei
Zahlen darauf als Punkte.

## Du bist dran: drei Fragen, drei Diagramme

Jede Frage fragt nach einer Art: Klicke sie an. Wechsle das Diagramm zwischen den Fragen, oder
beantworte dieselbe Frage in allen dreien und achte darauf, bei welchem du länger hinschaust.

<Groups />

Die gruppierten Balken beantworten Fragen _innerhalb_ einer Art. Der Balken der Altvögel und der der
Diesjährigen stehen nebeneinander auf derselben Grundlinie, also fällt die Kohlmeise sofort auf: Sie ist
die einzige Art, deren linker Balken höher ist, 32 Altvögel, 21 Diesjährige. In den gestapelten Balken
beginnen nur die Altvögel bei 0. Die Diesjährigen schweben auf ihnen, du vergleichst also die Länge eines
Segments mit der Höhe eines Balkens, und die 65 Altvögel und 68 Diesjährigen des Zaunkönigs sind kaum
auseinanderzuhalten.

Gestapelte Balken beantworten eine andere Frage besser: die Summe. Der Balken des Rotkehlchens ist der
höchste, 538 Vögel insgesamt. Im gruppierten Diagramm müsstest du zwei Balken im Kopf addieren. Das
Punktdiagramm hält den Vergleich innerhalb einer Art mit weniger Tinte: Die Linie zwischen den zwei
Markierungen _ist_ der Unterschied, und die des Zaunkönigs ist die kürzeste. Weil die Position eines
Punkts den Wert trägt und nicht die Länge eines Balkens, muss die Achse eines Punktdiagramms nicht einmal
bei 0 beginnen.

Gruppiere also, wenn der Vergleich innerhalb jeder Kategorie zählt, staple, wenn die Summe zählt (und lies
nur das unterste Segment genau), und versuche es mit Punkten, wenn die Balken zu dicht werden.

## Die Bibliothek zeichnet es: gruppierte Balken

Hier sind die gruppierten Balken in allen vier Bibliotheken. Eine Farbe allein stapelt in plotly und
Altair, also braucht jede Bibliothek eine zusätzliche Anweisung, um die Altersklassen nebeneinander zu
stellen:

- **matplotlib** hat kein gruppiertes Balkendiagramm. <DocLink lib="matplotlib" api="axes.Axes.bar" />
  zeichnet eine Altersklasse nach der anderen an den x-Positionen, die du angibst, also setzt der Code die
  Plätze selbst: `np.arange` nummeriert die Arten von 0 bis 5, jede Altersklasse bekommt die Hälfte von 0,8
  und wird links oder rechts von dieser Zahl verschoben. Zuletzt schreibt <DocLink lib="matplotlib" api="axes.Axes.set_xticks" /> die Arten wieder unter die Zahlen.
- **seaborn**: <DocLink lib="seaborn" api="countplot" /> mit `hue="age"` stellt die Altersklassen von
  selbst nebeneinander: `dodge=True` ist sein Standard.
- **plotly**: <DocLink lib="plotly" api="express.bar" /> mit `color="age"` stapelt (sein Standard ist
  `barmode="relative"`); `barmode="group"` gruppiert (<DocLink lib="plotly" guide="bar-charts" />).
- **Altair**: Auch `color="age:N"` stapelt. `xOffset="age:N"` gibt jeder Altersklasse ihren eigenen
  Platz im Band der Art: Der Kanal ist <DocLink lib="altair" api="channels/XOffset" />, ein Versatz im
  Band von x.

<LibraryPanels code={examples.grouped} />

<TryThis>

- Beantworte in der Lektion „am nächsten beieinander“ im gestapelten Diagramm und wechsle dann zu den
  Punkten. Die Linie des Zaunkönigs zwischen 65 und 68 ist mit Abstand die kürzeste.
- Lösche im **plotly**-Panel `barmode="group", ` und führe den Code erneut aus: Die Diesjährigen stehen
  jetzt auf den Altvögeln, und der Balken des Rotkehlchens reicht bis 538.
- Lösche im **Altair**-Panel die Zeile `xOffset="age:N",`: Auch Altair stapelt dann die beiden
  Altersklassen.
- Füge im **seaborn**-Panel dem Aufruf von `countplot` das Argument `dodge=False` hinzu. seaborn stapelt
  nicht: Beide Balken stehen auf 0 in der Mitte der Art, die Diesjährigen über die Altvögel gezeichnet.
  Nur bei der Kohlmeise ragt der Balken der Altvögel über sie hinaus.

</TryThis>

**Fazit:** Sortiere die Balken nach Wert, außer die Kategorien haben eine eigene Reihenfolge, und lege
sie hin, wenn die Namen lang sind. Prüfe dann, wo deine Bibliothek den ersten Balken hinsetzt. Bei zwei
Gruppierungen gruppiere die Balken, um innerhalb einer Kategorie zu vergleichen, und staple sie, um Summen
zu vergleichen.
