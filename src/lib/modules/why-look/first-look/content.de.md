<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Wenn eine neue Tabelle ankommt, beginnen die meisten mit `describe()`. Es gibt acht Zahlen pro Spalte aus: wie
viele Werte, ihren Mittelwert und ihre Standardabweichung, den kleinsten, die drei Quartile und den größten.
Das ist ein guter Anfang. Aber acht Zahlen verraten dir nicht die **Form** einer Spalte: ein Gipfel oder zwei,
ein langer Ausläufer, ein paar Werte weit weg vom Rest. Ein Histogramm zeigt die Form. Nutze beides, nebeneinander.

## Du bist dran: eine Spalte, zwei Ansichten

Hier sind die Flügellängen aller 4.499 Vögel, die 2026 auf Skerryholm gefangen wurden. Links steht, was
`describe()` ausgibt. Rechts ist das Histogramm, das `df.hist()` mit seiner Vorgabe von 10 Klassen zeichnet.
Unter dem Histogramm sind dieselben Zahlen von `describe()` als Streifen gezeichnet: eine Linie von min bis
max, ein Kasten vom 25-%- bis zum 75-%-Quartil, ein Strich beim Median und eine Raute beim Mittelwert.

<Lesson />

`describe()` sagt: Die Hälfte der Flügel liegt zwischen 64 und 83 mm, der Median ist 72 mm. Das klingt nach
einer Gruppe von Vögeln um 72 mm. Das Histogramm zeigt zwei Gruppen. Grasmücken, Laubsänger, Finken und
Schmätzer bilden den großen Gipfel zwischen etwa 45 und 100 mm. Die Drosseln (Amsel, Singdrossel, Rotdrossel,
Wacholderdrossel) bilden einen zweiten, kleineren Gipfel zwischen 108 und 153 mm. Die Klasse von 95,1 bis
109,6 mm enthält nur 33 Vögel: Das ist die Lücke zwischen den Gruppen. Die ganze zweite Gruppe liegt über dem
75-%-Quartil, also deutet nur `max` (153 mm) an, dass es sie gibt. Und der Mittelwert, 77,9 mm, liegt über
dem Median, weil die Drosseln ihn nach oben ziehen.

Jede Ansicht fängt auch etwas, das die andere übersieht. `describe()` meldet als kürzesten Flügel 8,2 mm,
und kein Vogel auf Skerryholm hat einen so kurzen Flügel. Im Histogramm ist dieser eine Vogel ein Balken der
Höhe 1 neben einem Balken von 1.753. Du siehst ihn nicht.

Schalte jetzt auf `mass_g` um. Mit 10 Klassen fallen 3.527 der 4.499 Vögel in den ersten Balken (4,8 bis
23,5 g), und die Form verschwindet. Zieh die Klassen auf 60 hoch. Wieder erscheinen zwei Gruppen, Kleinvögel
und Drosseln. Die Balken enden vor 140 g, doch die x-Achse läuft weiter bis 200. `hist()` spannt seine Klassen
vom kleinsten bis zum größten Wert, also liegt dort draußen etwas: ein Vogel mit 192 g, ein Balken, zu niedrig,
um ihn zu sehen. Ein Vogel mit 192 g ist schwerer als jede
Wacholderdrossel. Es ist ein Rotkehlchen, und ein Rotkehlchen wiegt etwa 18 g. Jemand hat das Komma
vergessen. Kapitel 8 sucht nach solchen Fehlern.

## Die Bibliothek zeichnet es

Die Methode <DocLink lib="pandas" api="DataFrame.describe" /> gibt die Zahlen aus, und
die Methode <DocLink lib="pandas" api="DataFrame.hist" /> zeichnet mit matplotlib ein Histogramm pro Spalte (`column=`
wählt die Spalten, `bins=` die Zahl der Klassen, Vorgabe 10). Das pandas-Handbuch zur Visualisierung
(<DocLink lib="pandas" guide="visualization" />) zeigt die anderen schnellen Diagramme, die `df.plot`
bietet.

<PythonPanel code={examples.firstLook} />

Das Feld zeichnet genau das, was die Lektion mit 10 Klassen zeichnet: zwei Gipfel in `wing_mm`, und in
`mass_g` fast alles im ersten Balken.

<TryThis>

- Finde in der Lektion die Zahl der Klassen, bei der die Lücke zwischen den beiden Gruppen von `wing_mm` zu
  einer Klasse mit fast keinen Vögeln wird. Mit 30 Klassen enthält die Klasse von 104,7 bis 109,6 mm nur 5.
- Vergleiche Mittelwert und Median von `mass_g`: 25,5 g gegen 16,9 g. Welche Gruppe zieht den Mittelwert nach
  oben? Schau dir das Histogramm mit 60 Klassen an.
- Ändere im Python-Feld `bins=10` in `bins=60`. Die beiden Gruppen trennen sich, und das Feld `mass_g`
  reicht weiter bis 192 g, ohne dort einen sichtbaren Balken: Der Balken des Rotkehlchens ist einen Vogel hoch.
- Gib den Vogel hinter dem Flügel von 8,2 mm
  aus, mit <DocLink lib="pandas" api="DataFrame.nsmallest" />: `print(captures.nsmallest(1, "wing_mm"))`. Es ist ein
  Fitis mit einer Masse von 63 g. Flügel und Masse wurden vertauscht.

</TryThis>

**Fazit:** `describe()` liefert dir Mitte, Streuung und Extreme. Das Histogramm liefert dir die Form: Gruppen,
Lücken, Ausläufer. Schau dir beides an, bevor du eine Spalte zusammenfasst, und probiere mehr als eine
Klassenzahl.
