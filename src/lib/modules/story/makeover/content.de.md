<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Das Standarddiagramm einer Bibliothek ist ein erster Blick: Es zeigt deine Daten, und mit ihm findest du
heraus, was in ihnen steckt. Ein Diagramm für jemand anderen ist es noch nicht. Das hat eine Aussage, und
alles darauf stützt sie. Der Weg dorthin ist selten eine große Änderung. Es sind ein paar kleine, jede mit
einem Grund, und die meisten kennst du aus diesem Kapitel: [ein Titel, der die Aussage nennt](../title-states-finding/),
[Entrümpeln](../declutter/), [Annotation](../annotate/) und [Hervorheben](../highlight/). Hier kommen sie
an einem Diagramm zusammen.

Bevor du anfängst, schreib die Aussage in einem Satz auf. Jeder Schritt unten wird an diesem Satz
gemessen: Hilft diese Änderung deinem Leser, ihn zu sehen?

## Du bist dran: sechs Schritte

Jeder auf Skerryholm beringte Vogel wird nach Alter bestimmt: `first-year` (diesjährig, in diesem Jahr
geschlüpft) oder `adult`. Hier ist das Standarddiagramm, das pandas für Fänge pro Monat nach Alter zeichnet.
Geh die sechs Schritte durch, vor und zurück, und lies, was jeder ändert und warum.

<Lesson />

Die Aussage steckte die ganze Zeit in den Daten: Im Frühjahr ist weniger als die Hälfte der gefangenen
Vögel jung, ab August sind es etwa vier von fünf. Das Standarddiagramm zeigte das nur einem Leser, der
bereit war, neun Balkenpaare zu vergleichen. Der größte Schritt war der erste, und er hat nichts mit dem
Aussehen zu tun: Die Aussage handelt von einem **Anteil**, also muss das Diagramm den Anteil zeigen. Die
übrigen Schritte helfen deinem Leser, diesen Anteil zu lesen: Namen, die er kennt, eine Skala mit ihren
natürlichen Enden, nichts, was ablenkt, eine Linie, die sagt, was 50 % bedeutet, der wichtige Teil in Farbe
mit seinen Zahlen und der Satz obendrüber.

Unterwegs ging etwas verloren, und zwar mit Absicht: die Anzahlen. Das Standarddiagramm zeigt auch, dass
im Herbst mehr los ist als im Frühjahr. Das ist eine andere Aussage, und sie braucht ihr eigenes Diagramm.

## Die Bibliothek zeichnet es

Der Standard. <DocLink lib="pandas" api="crosstab" /> zählt die Fänge pro Monat und Alter, und
dann zeichnet <DocLink lib="pandas" api="DataFrame.plot.bar" /> einen Balken pro Spalte nebeneinander, in
den ersten zwei Farben von matplotlibs Farbzyklus. pandas legt die Beschriftungen eines Balkendiagramms auf
die Seite (`rot=90`), benennt die x-Achse nach dem Index (`caught_at`, der Spalte, aus der der Monat
stammt) und die Legende nach den Spalten (`age`):

<PythonPanel code={examples.before} />

Die Zahlen hinter dem überarbeiteten Diagramm. `normalize="index"` macht aus den Anzahlen jedes Monats
Anteile an diesem Monat, und `["first-year"]` behält den Anteil, um den es in der Aussage geht. Die
Monatsnummern werden mit `rename(index=…)` (<DocLink lib="pandas" api="Series.rename" />) und Pythons
`calendar.month_abbr` zu Namen; der Index behält seine Reihenfolge, also bleibt März vorn. Die zwei Notizen
im Diagramm werden aus den Daten berechnet, nicht getippt:

<PythonPanel code={examples.numbers} />

Und das überarbeitete Diagramm in allen vier Bibliotheken. Die Schritte sind in jeder dieselben; die
Aufrufe unterscheiden sich:

- **matplotlib**: die ganze Linie in Grau, dann der Herbst obendrauf in Blau und dicker
  (<DocLink lib="matplotlib" api="axes.Axes.plot" />, zweimal). Dann der Bezug bei der Hälfte mit
  `axhline` (<DocLink lib="matplotlib" api="axes.Axes.axhline" />) und die Notizen mit `text`
  (<DocLink lib="matplotlib" api="axes.Axes.text" />), mit einem Monatsnamen als x: Auf einer Achse
  mit Kategorien ist ein Name eine Position. `set_ylim(0, 1)` und ein `PercentFormatter`
  (<DocLink lib="matplotlib" api="ticker#PercentFormatter" />) geben die Skala. Der Titel wie im
  [Titel-Modul](../title-states-finding/): `fig.suptitle` für die Aussage, `ax.set_title(loc="left")`
  für die Beschriftung.
- **seaborn**: <DocLink lib="seaborn" api="lineplot" /> zweimal auf derselben Axes, das zweite Mal nur mit
  den Herbstzeilen. seaborn benennt die Achsen nach den Spalten (`month`, `share`), also nimmt
  `ax.set(xlabel=None, ylabel=None)` diese Namen weg. Der Rest sind dieselben matplotlib-Aufrufe.
- **plotly**: <DocLink lib="plotly" api="express.line" /> mit `template="simple_white"` (kein Gitter,
  kein Hintergrund) und der Herbst als zweite Spur mit `add_scatter`
  (<DocLink lib="plotly" api="graph_objects.Figure#add_scatter" />). `add_hline` zeichnet den Bezug mit
  seiner Beschriftung, `add_annotation` jede Notiz. `tickformat=".0%"` schreibt die Anteile als Prozent.
- **Altair**: ein Layer aus vier Diagrammen (<DocLink lib="altair" api="api/layer" />): die graue Linie,
  die Herbstlinie (dieselben Daten, gefiltert mit `transform_filter`), die Linie bei der Hälfte und die
  Notizen aus einem eigenen kleinen DataFrame. `sort=None` auf x behält die Monate in der Reihenfolge der
  Daten. Ohne sortiert Altair sie von A bis Z. `grid=False` und `configure_view(stroke=None)` entrümpeln
  wie im [Entrümpeln-Modul](../declutter/).

<LibraryPanels code={examples.libraries} />

<TryThis>

- Schreib im Standard `counts.plot.bar(rot=0)`: Die Monatsnummern stehen aufrecht. Dann probier
  `counts.plot.bar(stacked=True)`: ein Balken pro Monat, und jetzt ist die Summe leicht abzulesen, der
  Anteil aber immer noch nicht.
- Lösch im Altair-Code `sort=None`: Die Monate kommen von A bis Z (Apr, Aug, Jul, Jun, Mar, …), und die
  Linie springt im Zickzack durch die Saison.
- Lösch im seaborn-Code `ax.set(xlabel=None, ylabel=None)`: `month` und `share` kommen als Achsentitel
  zurück. Würde dein Leser sie vermissen?
- Schreib eine eigene Aussage für die Anzahlen (das Standarddiagramm) statt für die Anteile, und
  überarbeite dieses Diagramm. Welche Schritte bleiben gleich, welche ändern sich?

</TryThis>

**Fazit:** Ein Makeover beginnt mit der Aussage in einem Satz. Dann zeig die Zahl, um die es in der Aussage
geht, gib ihr Namen und eine Skala, die dein Leser kennt, entferne, was ablenkt, setz einen Bezug und eine
Hervorhebung, die auf sie zeigen, und stell den Satz obendrüber. Jeder Schritt hat einen Grund, den du
laut sagen kannst.
