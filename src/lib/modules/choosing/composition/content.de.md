<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Eine Frage nach der Zusammensetzung will wissen, wie sich ein Ganzes auf Teile verteilt. Für ein
einzelnes Ganzes ist das einfach. Von den 4.499 Vögeln, die Skerryholm 2026 gefangen hat, waren 2.624
(58 %) Kurzstreckenzieher, 1.523 (34 %) Langstreckenzieher und 352 (8 %) Standvögel. Ein einzelner
gestapelter Balken, eine Torte oder drei einfache Balken zeigen das. Schwieriger ist der Fall vieler
Ganzer, etwa der Monate der Saison, jedes in dieselben Teile zerlegt. Dann gibt es drei Arten, die
Balken anzuordnen, und jede beantwortet eine andere Frage.

- **Gestapelt**: ein Balken pro Monat, die Teile übereinander. Die Höhe des Balkens ist die Summe des
  Monats.
- **100 % gestapelt**: jeder Balken auf dieselbe Höhe gebracht. Die Teile werden zu Anteilen ihres
  Monats.
- **Gruppiert**: die Teile nebeneinander, jeder beginnt bei null. Alle Teile stehen auf einer
  gemeinsamen Skala.

## Du bist dran: Welche Anordnung beantwortet welche Frage?

Wähle eine Frage, wechsle zwischen den Anordnungen und klicke den Monat an, der sie beantwortet. Mit
der Tastatur springst du mit Tab von Monat zu Monat und wählst mit Enter.

<Lesson />

Nur das erste Segment eines gestapelten Balkens, das unterste, beginnt bei null. Jedes andere Segment
beginnt dort, wo das darunter endet. Summen und unterste Segmente vergleichst du über die Position, den
Rest nur über die Länge, und Längen, die auf verschiedenen Höhen schweben, lassen sich schlecht
vergleichen (siehe die Rangfolge der Kodierungen in Kapitel 2). Daher die Faustregel:

- die **Summe** jedes Ganzen → gestapelte Balken;
- der **Anteil** eines Teils innerhalb jedes Ganzen → 100-%-gestapelte Balken;
- die **Größe** eines Teils über die Ganzen hinweg → gruppierte Balken oder dieser Teil allein.

Die 100-%-Balken verbergen die Summen vollständig. Die 94 Vögel des Juni und die 1.394 des Oktober
bekommen gleich hohe Balken. Wenn die Summen auch zählen, zeige sie neben den Anteilen (als
Beschriftung oder als zweites Diagramm).

Eine Torte zeigt ein einzelnes Ganzes ausreichend gut, wenn es zwei oder drei Teile hat. Bei vielen
Ganzen hieße eine Torte pro Monat, Winkel über neun Torten hinweg zu vergleichen, und das ist schwerer,
als Balken abzulesen. Kapitel 10 kommt auf Torten zurück.

## Die Bibliothek zeichnet es

In seaborn sind die drei Anordnungen ein einziger Parameter: <DocLink lib="seaborn" api="histplot" />
mit `multiple="stack"`, `"fill"` oder `"dodge"`. Vorher kommen zwei Zeilen pandas. Die `strategy` jedes
Fangs steht in der Tabelle `species`, also schlägt <DocLink lib="pandas" api="Series.map" /> sie über
den Artcode nach, und `.dt.month` (<DocLink lib="pandas" api="Series.dt.month" />) holt den Monat aus
der Fangzeit. Das Panel gibt die Anzahlen als Tabelle aus, mit <DocLink lib="pandas" api="crosstab" />.
Zwei Details: Die Monate werden zu Text, sonst würde `histplot` sie als Zahlen in Klassen einteilen,
und `hue_order` listet die Strategien andersherum, weil `histplot` die erste oben stapelt.

<PythonPanel code={examples.threeLayouts} />

## 100 % gestapelt, in vier Bibliotheken

Hier sind die Anteile in allen vier Bibliotheken. Jede skaliert an einer anderen Stelle:

- matplotlib zeichnet, was es bekommt, also teilt pandas jede Zeile der Tabelle durch ihre Summe
  (<DocLink lib="pandas" api="DataFrame.div" />), und eine Schleife stapelt die Teile mit `bottom=`
  (<DocLink lib="matplotlib" api="axes.Axes.bar" />).
- seaborns `histplot` skaliert mit `multiple="fill"`.
- plotlys <DocLink lib="plotly" api="express.bar" /> stapelt, was es bekommt, also berechnet pandas die
  Anteile vorher. plotly würde die Strategien stapeln und die Monate ordnen, wie sie zuerst in den Daten
  vorkommen, deshalb sortiert der Code beides in `category_orders`.
- Altair braucht nur `stack="normalize"` auf dem y-Kanal; Vega zählt und skaliert im Browser. Es
  stapelt in die andere Richtung: Die erste Strategie landet oben.

<LibraryPanels code={examples.shares} />

<TryThis>

- Ändere im seaborn-Panel `margins=True` in `normalize="index"` im Aufruf von `crosstab`. Die Tabelle
  zeigt dann die Anteile jedes Monats, die Zahlen des mittleren Diagramms: Standvögel sind 0,66 des
  Juni-Fangs.
- Füge eine vierte Anordnung hinzu: Nimm `"layer"` in die Liste der `multiple`-Werte auf und verwende
  `plt.subplots(4, 1, …)`. Die Balken überlappen, jeder beginnt bei null, und die vorderen verdecken die
  hinteren.
- Lösche im **Altair**-Panel `stack="normalize", ` und führe es aus. Die Balken zeigen wieder Anzahlen,
  gestapelt, mit dem Oktober bei 1.394 (der Achsentitel sagt noch "share": ändere ihn in "count").

</TryThis>

**Fazit:** Entscheide, welche Zahl zählt (die Summe, ein Anteil oder ein Teil über die Ganzen hinweg),
und wähle dann die Anordnung: gestapelt, 100 % gestapelt oder gruppiert. Keine einzelne Anordnung
beantwortet alle drei Fragen.
