<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Ein Histogramm sieht aus, als zeige es die Daten, wie sie sind. Das tut es nicht: Es zeigt Anzahlen pro
Klasse, und die Klassen hat jemand gewählt. Zwei Entscheidungen bestimmen das Bild: wie breit eine
Klasse ist und wo die erste beginnt. Sind die Klassen zu schmal, wird jeder Zufall beim Messen zu einer
Spitze. Sind sie zu breit, verschmelzen zwei Gruppen zu einem Gipfel. Verschieb den Start um einen
Millimeter, und eine Senke kann auftauchen oder verschwinden. Keins dieser Bilder ist falsch. Jedes ist
eine einzige Wahl, und wer das Diagramm liest, sieht nicht, wie viele andere du ausprobiert hast.

## Du bist dran: Eine Vogelart oder zwei?

Die Tabelle `captures` enthält 265 Grasmücken: 112 Klapper- und 153 Dorngrasmücken, zwei Arten, die
sich in der Hand ähnlich sehen. Vergiss die Artspalte für einen Moment und frag nur die Flügel: Stammen
sie aus einer Gruppe von Vögeln oder aus zweien? Die Flügel sind auf den ganzen Millimeter gemessen,
59 bis 78 mm. Die Kanten liegen deshalb in der Mitte zwischen zwei Millimetern, und kein Vogel fällt
auf eine Kante. Eine Klasse von w mm Breite hat w verschiedene Starts. Danach kommen dieselben Klassen
wieder.

<Lesson />

Bei 2 und 3 mm zeigt sich bei jedem Start eine Senke: 61 und 55 % bei 2 mm, zwischen 31 und 54 % bei
3 mm. Bei 4 mm entscheidet der Start. Ab 58,5 lauten die Anzahlen 16, 82, 53, 84, 30, eine Senke von
35 %. Ab 56,5 lauten sie 41, 69, 76, 72, und das ist ein Gipfel. Bei 5 mm zeigt nur einer von fünf
Starts eine Senke (19 %), ab 6 mm keiner. Wer also einen einzelnen breiten Gipfel sieht, kann nicht
sagen, ob die Vögel eine Gruppe sind oder ob die Klassen zwei verschmolzen haben.

Bei 1 mm siehst du am meisten, und mehr als die Vögel. Die beiden höchsten Balken, 32 Vögel bei 65 mm
und 23 bei 70 mm, stehen neben 13 und 20, 13 und 21. Beringer RS rundet jeden Flügel auf 0 oder 5 und
hat 13 und 15 dieser Vögel gemessen (die Häufung aus `eda/quality-by-eye`). Feine Klassen zeigen neben
dem, was gemessen wurde, auch, wie gemessen wurde. Färb die Balken nach Art ein, und die Senke liegt
dort, wo sich die beiden Arten überlappen, bei 67 bis 69 mm.

Die Klassen eines Standard-Histogramms hat auch niemand gewählt, wohl aber eine Regel. `plt.hist`
teilt den Bereich 59–78 in 10 Klassen von 1,9 mm, und `sns.histplot` wählt mit NumPys Regel `"auto"`
dieselben. Keine der beiden Regeln weiß, dass die Flügel ganze Millimeter sind. Hier enthält zufällig
jede dieser Klassen genau zwei ganze Millimeter, also zeichnet der Standard dieselben Balken wie 2 mm
ab 58,5. Altairs `bin=True` wählt 2 mm ab 58, mit den Kanten auf ganzen Millimetern. Ein Flügel von
68 mm zählt dann in der Klasse von 68 bis 70, und die Senke rückt eine Klasse nach rechts. Zwei
Bibliotheken, zwei Standards, zwei leicht verschiedene Bilder derselben 265 Vögel.

Ehrlich einteilen heißt also: Sieh dir mehrere Breiten und Starts an, bevor du eine wählst. Berichte
ein Muster nur, wenn es über die sinnvollen Möglichkeiten hinweg hält. Und sag im Diagramm, welche
Klassen du gezeichnet hast.

## Die Bibliothek zeichnet es

Zuerst die Anzahlen. `np.histogram` mit vorgegebenen Kanten zählt die Vögel pro Klasse. Jede Klasse
schließt ihre linke Kante ein, die letzte auch ihre rechte. `np.arange(start, wings.max() + width, width)`
erzeugt die Kanten ab einem Start, bis der längste Flügel drin ist. Die vier Starts von 4 mm ergeben
vier verschiedene Zeilen von Anzahlen:

<PythonPanel code={examples.numbers} />

Dieselben vier als Histogramme nebeneinander mit <DocLink lib="matplotlib" api="axes.Axes.hist" />.
Gib `bins=` eine Liste von Kanten statt einer Zahl, und matplotlib zeichnet genau diese Klassen.
`sharey=True` legt alle vier auf eine gemeinsame Achse der Anzahlen.

<PythonPanel code={examples.starts} />

Das ehrliche Histogramm in vier Bibliotheken: Klassen von 2 mm ab 58,5 mm, eine Breite mit einer Senke
bei jedem Start, und die Wahl steht an der Achse. matplotlib nimmt die Kanten.
seaborns <DocLink lib="seaborn" api="histplot" /> nimmt `binwidth=` und `binrange=`. plotly
setzt `xbins` auf der Spur (<DocLink lib="plotly" api="graph_objects.Figure#update_traces" />).
Ohne das wählt plotly.js im Browser eigene Klassen. Altair nimmt die
Klassenparameter (<DocLink lib="altair" api="core/BinParams" />) mit `step=` und `anchor=`, einem Wert, der auf eine
Kante fallen muss. Alle vier zeichnen dieselben zehn Balken.

<LibraryPanels code={examples.libraries} />

<TryThis>

- Stell in der Lektion 4 mm ein und klick dich durch die vier Starts: Senke, Senke, keine, Senke. Dann
  5 mm: Nur ab 56,5 sinken die Anzahlen in der Mitte (91, 74, 91).
- Ändere im seaborn-Panel `binwidth=2` in `binwidth=5`. Die Anzahlen lauten 33, 82, 98, 52: ein
  Gipfel, und die Achse sagt noch 2 mm. Korrigier die Beschriftung auch.
- Füg im seaborn-Panel `hue="species", multiple="stack"` nach `binrange=(58.5, 78.5)` ein. Die Klasse
  mit der Senke, 66,5–68,5, enthält beide Arten: Die längsten Klapper- treffen die kürzesten
  Dorngrasmückenflügel.
- Ersetz im Altair-Panel `bin=alt.Bin(step=2, anchor=58.5)` durch `bin=True`. Die Klassen rücken auf
  58, 60, 62 …, und der niedrigste Balken in der Mitte ist jetzt 68–70 mit 20 Vögeln.

</TryThis>

**Fazit:** Ein Histogramm ist eine Wahl von Klassenbreite und Start unter vielen. Probier mehrere
Breiten und Starts aus, und trau einem Gipfel oder einer Lücke nur, wenn sie die sinnvollen übersteht.
Nenn die Klassen, die du zeigst. Zu feine Klassen zeigen, wie gemessen wurde, und zu breite verstecken
Gruppen.
