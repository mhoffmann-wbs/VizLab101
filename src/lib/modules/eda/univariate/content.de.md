<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Der erste Blick in Kapitel 0 hat `describe()` neben ein Histogramm gestellt. Er fand zwei Buckel in
den Flügeln und ein Rotkehlchen mit 192 g in den Massen. Oft endet der Blick auf eine Spalte dort,
mit Wörtern wie „bimodal“, „schief“ oder „ein Ausreißer“. In einer EDA fangen dort die Fragen an.
Woher kommen die zwei Buckel? Was steckt im Ausläufer? Und ist das Rotkehlchen der einzige Wert, der
nicht stimmen kann?

Eine Spalte der ganzen Tabelle ist eine Mischung aus Gruppen: hier 25 Arten, vom Wintergoldhähnchen
mit 6 g bis zur Wacholderdrossel mit 104 g. Viele Formen, die du in so einer Spalte siehst, sind die
Form dieser Mischung. Das nächste Diagramm teilt die Spalte deshalb nach der Gruppe, aus der sie
besteht.

## Du bist dran: die ganze Spalte, dann eine Zeile pro Art

Fang mit `wing_mm` und der ganzen Spalte an: seaborns Histogramm mit seinen voreingestellten
Klassen. Wechsle dann zu einer Zeile pro Art. Jeder Vogel ist ein Punkt in der Zeile seiner Art, die
Zeilen gehen vom kleinsten Median zum größten, und ein kurzer Strich markiert jeden Median. Mach
dann dasselbe mit `mass_g`, auf einer linearen und auf einer logarithmischen Achse.

Der Schieberegler markiert jeden Wert, der weit vom Median seiner eigenen Art liegt: mehr als k-mal
darüber oder unter 1/k davon. Markierte Werte sind in beiden Ansichten Rauten, und die Tabelle
listet die, die am weitesten von ihrem Median liegen.

<Lesson />

**Die Flügel.** Die ganze Spalte hat zwei Buckel. Eine Zeile pro Art erklärt sie. Jede Art ist ein
schmales Band, keins breiter als 20 mm (die Amsel, 120 bis 140 mm), und die Bänder steigen vom
Zaunkönig (Median 48 mm) bis zur Wacholderdrossel (145 mm). Die vier Drosseln stehen abseits: Kein
Vogel hat einen Flügel zwischen 102 mm (ein Steinschmätzer) und 108 mm (eine Rotdrossel). Die zwei
Buckel sind also Kleinvögel und Drosseln, und innerhalb jeder Art gibt es einen Buckel.

**Die Massen.** Auf einer linearen Achse ist die ganze Spalte ein hoher Haufen mit einem langen
Ausläufer nach rechts. Der Mittelwert, 25,5 g, liegt weit über dem Median, 16,9 g. Stell die Achse
jetzt auf log. Der Ausläufer wird zu einem zweiten Buckel, wieder die Drosseln, und zwischen den
Buckeln liegen fünf leere Klassen: Kein echter Vogel wiegt zwischen 31,8 und 53,1 g. Eine
logarithmische Achse passt zu einer Spalte, deren Gruppen sich um einen Faktor unterscheiden. Eine
Wacholderdrossel ist etwa 18-mal so schwer wie ein Wintergoldhähnchen, ihr Flügel aber nicht einmal
dreimal so lang.

**Was sich im Ausläufer versteckt.** Stell den Regler auf 2. Fünf Massen werden markiert, jede sechs-
bis elfmal so groß wie der Median ihrer Art: ein Rotkehlchen mit 192 g, ein Teichrohrsänger mit
131 g, eine Klappergrasmücke mit 126 g, ein Gelbbrauen-Laubsänger mit 63 g und ein Fitis mit 63 g.
Vier davon sind Kommafehler (ein Rotkehlchen mit 19,2 g, als 192 eingetippt). Der Fitis ist der
Vogel mit dem 8,2-mm-Flügel aus dem ersten Blick: Flügel und Masse wurden vertauscht, und in
`wing_mm` markiert der Regler denselben Vogel.

Geh jetzt zurück zur ganzen Spalte. Dort fällt nur das Rotkehlchen auf. Die zwei Vögel mit 63 g
liegen zwischen den Rotdrosseln (53,1 bis 80,4 g), und 126 und 131 g liegen knapp über der
schwersten Wacholderdrossel (125,4 g). In der ganzen Spalte haben sie die Masse einer Drossel, also
sehen sie unauffällig aus. Erst neben ihrer eigenen Art sind sie unmöglich.

Bewege den Regler und achte auf die Anzahl. Echte Massen liegen zwischen dem 0,77- und dem 1,29-Fachen
des Medians ihrer Art, also markiert jedes k von 1,3 bis 6,6 dieselben fünf Werte. Unter 1,3 tauchen
echte Vögel auf (97 bei 1,2). Weil die Lücke so breit ist, kommt es auf das genaue k kaum an. Bei den
Flügeln ist die Lücke noch breiter: Echte Flügel liegen zwischen dem 0,90- und dem 1,11-Fachen ihres
Medians, der vertauschte beim 0,12-Fachen.

## Die Bibliothek zeichnet es

Die Notebook-Seite zeichnet beide Ansichten für eine Spalte und gibt die Zeilen aus, die sie
markiert. Sie arbeitet in drei Schritten:

1. Die ganze Spalte in drei Zahlen: `agg(["mean", "median", "skew"])`
   (<DocLink lib="pandas" api="Series.agg" />). Eine Schiefe von 1,88 heißt: ein langer rechter
   Ausläufer, und dasselbe sagt ein Mittelwert weit über dem Median.
2. Jeder Vogel gegen seine Art: `groupby("species")[col].transform("median")`
   (<DocLink lib="pandas" api="api.typing.SeriesGroupBy.transform" />) gibt jeder Zeile den Median
   ihrer eigenen Art, also liefert eine Division jedes Verhältnis. Die Zeilen außerhalb von `k` sind
   die Verdächtigen.
3. Die zwei Ansichten: seaborns <DocLink lib="seaborn" api="histplot" /> mit `log_scale=True` für
   die ganze Spalte und die Funktion <DocLink lib="seaborn" api="stripplot" /> für eine Zeile pro Art.
   Die Zeilen folgen den Medianen der Arten (<DocLink lib="pandas" api="api.typing.SeriesGroupBy.median" />,
   dann <DocLink lib="pandas" api="Series.sort_values" /> mit `kind="stable"`, damit Gleichstände
   ihre A–Z-Reihenfolge behalten). Ein zweites `stripplot` der Verdächtigen, ohne Streuung, zeichnet
   sie als Rauten darüber.

<PythonPanel code={examples.column} />

<TryThis>

- Ändere `col = "mass_g"` in `col = "wing_mm"`. Ein Verdächtiger bleibt: Fang 1706, der Fitis mit
  einem Flügel von 8,2 mm, das 0,12-Fache des Medians seiner Art. Es ist derselbe Vogel wie der mit
  63 g in der Liste der Massen. Die Flügel haben einen Mittelwert von 77,87 mm, einen Median von
  72 mm und eine Schiefe von 1,17.
- Setz `k = 1.2`. Jetzt kommen 97 Zeilen heraus, fast alle echte Vögel, die etwas schwer oder
  leicht sind. Die Schwelle gehört zur Frage: Leg sie dorthin, wo die Verhältnisse eine Lücke lassen.
- Lösch `log_scale=True` aus dem Aufruf von `histplot`. Der Ausläufer kehrt zurück, und die Achse
  reicht bis 192 g, für einen Balken, der einen Vogel hoch ist: das Rotkehlchen.

</TryThis>

**Fazit:** Die Form einer Spalte ist oft die Form einer Mischung. Teile die Spalte nach der Gruppe,
aus der sie besteht, bevor du sie bimodal oder schief nennst. Probier eine logarithmische Achse,
wenn sich die Gruppen um einen Faktor unterscheiden. Und beurteile jeden Wert gegen seine eigene
Gruppe: Ein unmöglicher Wert kann in der ganzen Spalte normal aussehen.
