<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Die Module dieses Kapitels gingen jeweils von einer Art Frage aus: vergleichen, eine Verteilung ansehen,
einen Zusammenhang, eine Zusammensetzung, einen Verlauf über die Zeit. In der Praxis fängst du oft am
anderen Ende an. Du hast eine Tabelle, zwei Spalten fallen dir auf, und du fragst dich, wie du sie
zeichnest. Die Spalten engen die Wahl auf wenige Diagramme ein, und deine Frage wählt unter diesen aus.

Entscheidend an einer Spalte ist ihre Art, und davon gibt es drei:

- eine **Zahl**, gemessen oder gezählt, mit vielen verschiedenen Werten (`wing_mm`, `mass_g`);
- eine **Kategorie**, eine Handvoll Namen oder Bezeichnungen (`net_id`, `strategy`);
- ein **Datum** oder eine Zeit (`caught_at`).

Eine Spalte oder zwei verschiedener Art ergeben eine kurze Liste von Kandidaten. Jeder beantwortet eine
andere Art von Frage.

## Du bist dran: von Spalten zu Diagrammen

Wähle eine oder zwei Spalten der Fangtabelle. Der Wegweiser zeichnet jeden Kandidaten aus den echten
Daten und sagt, was er beantwortet und worauf du achten musst. Wähle dann die Art deiner Frage. Die
Kandidaten, die eine andere Frage beantworten, bekommen einen gestrichelten Rahmen. Passt keiner, sagt
dir der Wegweiser, welche Spalten deine Frage braucht. Jeder Kandidat öffnet sich im Diagramm-Baukasten,
wo du Spalten, Mark und Klassen selbst änderst und seinen Code in allen vier Bibliotheken bekommst.

<Lesson />

Probiere die Paare nacheinander aus, und ein Muster zeigt sich. Welche Diagramme du zeichnen kannst,
hängt von der Art der Spalten ab. Welches du zeichnen solltest, hängt von der Frage ab:

- ein **Vergleich** braucht eine Kategorie, über die du vergleichst: Balken, sortiert, oder ein Balken
  des Mittelwerts pro Gruppe (mit einem Datum neben der Kategorie werden die Gruppen zu Linien über
  die Zeit);
- eine **Verteilung** braucht eine Zahl: ein Histogramm, eine Dichtekurve oder eine ECDF, und Boxplots
  oder kleine Vielfache, sobald eine Kategorie sie in Gruppen teilt;
- ein **Zusammenhang** braucht zwei Zahlen: ein Streudiagramm;
- eine **Zusammensetzung** braucht Teile und Ganze, zwei Kategorien oder eine Kategorie und ein Datum:
  gestapelte Balken;
- ein **Verlauf über die Zeit** braucht ein Datum: eine Linie oder Balken pro Monat.

Dieselben zwei Spalten können also sehr verschiedene Diagramme ergeben. `strategy` und `wing_mm`
ergeben Boxplots (wie die Flügel in jeder Gruppe streuen) oder Balken des Mittelwerts (welche Gruppe im
Mittel die längeren Flügel hat). Das Mittel ist leichter zu lesen, beantwortet aber weniger, und die
Boxplots verbergen die Gipfel, die die Histogramme nebeneinander zeigen.

Der Wegweiser hat Grenzen. Er kennt fünf Spalten einer Tabelle und nur die Diagramme, die die
Grammatik-Engine dieser App zeichnet. Eine echte Tabelle hat Spalten, deren Art nicht offensichtlich
ist, und darum geht es im nächsten Abschnitt.

## Die Bibliothek zeichnet es

Der Wegweiser geht von der Art jeder Spalte aus. pandas kennt diese Art nicht, nur den dtype: wie die
Werte gespeichert sind. Eine kleine Funktion rät die Art aus dem dtype und aus der Zahl verschiedener
Werte. Eine Datumsspalte (<DocLink lib="pandas" api="api.types.is_datetime64_any_dtype" />) ist ein
Datum. Eine numerische Spalte (<DocLink lib="pandas" api="api.types.is_numeric_dtype" />) mit mehr als
20 verschiedenen Werten (<DocLink lib="pandas" api="Series.nunique" />) ist eine Zahl. Alles andere ist
eine Kategorie. `captures.apply(kind)` (<DocLink lib="pandas" api="DataFrame.apply" />) wendet sie auf
jede Spalte an.

<PythonPanel code={examples.kinds} />

Die Vermutung trifft die meisten Spalten und zwei nicht, und beide Fehler sind lehrreich. `capture_id`
kommt als Zahl heraus (4.499 verschiedene Werte), ist aber eine Kennung: Ihr Mittelwert oder ihr
Histogramm bedeutet nichts. `fat` kommt als Kategorie heraus (8 Werte), aber ihre Klassen sind geordnet,
von 0 für kein sichtbares Fett aufwärts. Balken pro Klasse, der Reihe nach, passen besser zu ihr als ein
Histogramm wie für einen Messwert. Der dtype ist der Anfang, aber was eine Spalte bedeutet, entscheidet,
wie du sie zeichnest.

## Eine Heatmap, in vier Bibliotheken

Zwei Kategorien ergeben ein Diagramm, das die früheren Module nicht in Python gezeichnet haben: die
Heatmap, eine Zelle pro Netz und Strategie, gefärbt nach der Zahl der Fänge. pandas zählt die Paare
mit <DocLink lib="pandas" api="crosstab" />, und matplotlib
(<DocLink lib="matplotlib" api="axes.Axes.imshow" />), seaborn (<DocLink lib="seaborn" api="heatmap" />)
und plotly (<DocLink lib="plotly" api="express.imshow" />) zeichnen diese Tabelle. Altair zählt in der
Kodierung, mit der Marke <DocLink lib="altair" guide="marks/rect" label="mark_rect" />.

<LibraryPanels code={examples.heatmap} />

Die größte Zahl hat das Gartennetz N01 mit seinen Kurzstreckenziehern (573). Die Schilfnetze N07, N08
und N09 sind die einzigen, die mehr Langstrecken- als Kurzstreckenzieher gefangen haben, zu 91 %
Sänger (Teich- und Schilfrohrsänger, Fitisse, Gartengrasmücken). Die Zeile der Standvögel bleibt am unteren Ende der Skala: Kein
Netz hat mehr als 61 von ihnen gefangen. Welche Farbskala zu solchen Zellen passt, ist das Thema von
Kapitel 3.

<TryThis>

- Wähle im Wegweiser `caught_at` und `net_id` und sieh dir den ersten Kandidaten an: Zwölf Linien
  verknäueln sich. Stelle die zweite Spalte auf `strategy`: drei Linien, drei Jahreszeiten.
- Ändere im ersten Panel `> 20` in `> 5`. Jetzt zählt `fat` als Zahl. Was hältst du bei einem
  Fettwert für richtig?
- Füge im **seaborn**-Panel `annot=True, fmt="d"` in den Aufruf `sns.heatmap(…)` ein. Jede Zelle
  zeigt dann ihre Zahl, die dir die Farben allein nicht genau verraten.

</TryThis>

**Fazit:** Die Arten deiner Spalten (Zahl, Kategorie, Datum) entscheiden, welche Diagramme möglich sind;
deine Frage entscheidet, welches davon du zeichnest. Prüfe die Art einer Spalte an ihrer Bedeutung, nicht
nur an ihrem dtype.
