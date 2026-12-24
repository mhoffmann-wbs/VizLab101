<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Ein Streudiagramm zeigt jede Zeile als Punkt. Bei ein paar hundert Zeilen geht das gut. Bei Tausenden
landen Punkte aufeinander, und eine Stelle mit einem Vogel sieht genauso aus wie eine mit hundert. Das
Diagramm zeigt dann, wo es Daten gibt, aber nicht, wie viele: Seine Farbe folgt der Fläche, über die
sich die Punkte verteilen, nicht ihrer Zahl. Das ist **Overplotting**.

Zwei Mittel bringen dich weit. Mach jeden Punkt durchsichtig, sodass sich überlappende Punkte addieren
und dichte Stellen dunkler werden. Oder zeichne keine Punkte mehr und zähle sie: Teil die Fläche in
Sechsecke und färbe jedes danach, wie viele Punkte hineinfallen.

## Du bist dran: Wie viele der Vögel sind klein?

Das Diagramm zeigt jeden Fang des Jahres, 4.499 Vögel, Flügellänge gegen Körpermasse. Es gibt zwei
Wolken: die Kleinvögel am unteren Rand (Grasmücken, Laubsänger, Schmätzer, Finken, Meisen) und die
Drosseln oben rechts. Ein paar einzelne Punkte gehören zu keiner. Schätz zuerst, dann mach die Punkte
durchsichtig oder schalte auf Sechsecke.

<Lesson />

82 % der Fänge sind Kleinvögel: 3.704 gegen 790 Drosseln, 4,7-mal so viele. Mit deckenden Punkten sieht
es nicht danach aus. Die Kleinvögel drängen sich in einem schmalen Band, 57 mm Flügel mal 27 g; die
Drosseln verteilen sich über 45 mm mal 72 g, die 2,1-fache Fläche. Deckende Punkte füllen eine Fläche
und hören dann auf zu zählen, also bekommt die Drosselwolke etwa so viel Farbe ab wie eine fast
fünfmal so große Menge.

Senk die Deckkraft, und das Band wird dunkel, während die Drosseln verblassen. Transparenz hat aber eine
Obergrenze: Bei einer Deckkraft von 0,1 braucht es 29 Punkte übereinander, um 95 % zu erreichen, und
jede Stelle mit mehr sieht gleich aus. Außerdem lässt sie verblassen, was du vielleicht am meisten
sehen willst. Die fünf einzelnen Punkte sind Tippfehler (ein Rotkehlchen mit 192 g, ein Laubsänger, bei
dem Flügel und Masse vertauscht sind, …), und bei 0,05 ist jeder nur ein blasser Fleck. Sechsecke zählen,
statt Farbe zu stapeln: Bei einer gridsize von 30 enthält das dichteste Sechseck 539 Kleinvögel und das
dichteste Drosselsechseck 117, und ein Sechseck mit einem einzigen Vogel, darunter ein Fehler, behält
eine eigene Farbe.

## Die Bibliothek zeichnet es

Hier ist derselbe Vergleich in matplotlib: deckende Punkte
aus <DocLink lib="matplotlib" api="axes.Axes.scatter" />, dieselben Punkte mit `alpha=0.05` und
Sechsecke aus <DocLink lib="matplotlib" api="axes.Axes.hexbin" /> mit einem Farbbalken
aus <DocLink lib="matplotlib" api="figure.Figure.colorbar" />. Die Zahlen kommen aus zwei booleschen
Masken: `sum()` zählt die `True`-Werte, `mean()` gibt ihren Anteil.

<PythonPanel code={examples.three} />

`gridsize=30` heißt 30 Sechsecke über die Spanne von x; matplotlib passt int(30 / √3) = 17 Reihen in die
Spanne von y ein und versetzt jede zweite Reihe, sodass die Sechsecke die Fläche lückenlos füllen. Jeder
Punkt kommt in das Sechseck mit dem nächsten Mittelpunkt. Die Sechsecke der Lektion sind die von
matplotlib, genauso gezählt: Jedes der 100 hat denselben Mittelpunkt und dieselbe Zahl. `mincnt=1` ist
wichtig: Ohne gibt matplotlib jedes Sechseck des Rasters zurück, auch die leeren, und malt sie in der
dunkelsten Farbe der Farbskala.

Durchsichtige Punkte gehen in allen vier Bibliotheken. matplotlib und seaborns <DocLink lib="seaborn" api="scatterplot" /> nennen es
`alpha`, plotlys <DocLink lib="plotly" api="express.scatter" /> `opacity`; in Altair ist es eine Eigenschaft der Marke
(<DocLink lib="altair" guide="marks/point" label="mark_point" />), und `filled=True` macht die Punkte
voll, weil Altairs eigener Punkt nur ein Umriss ist. Der plotly-Code sagt außerdem `render_mode="svg"`: Ab 1.000
Punkten zeichnet plotly express mit WebGL, und das bietet nicht jeder Browser.

<LibraryPanels code={examples.libraries} />

<TryThis>

- Stell in der Lektion die Deckkraft auf 0,05 und such die fünf einzelnen Punkte. Dann schalte auf
  Sechsecke und finde sie wieder.
- Entferne im ersten Python-Panel `, mincnt=1`. matplotlib zeichnet jetzt alle 1.068 Sechsecke des
  Rasters, und die leeren füllen den Rahmen in Dunkellila. Dann setz es zurück und füge `bins="log"`
  hinzu: Die Zahlen bleiben gleich, aber die Farbskala läuft logarithmisch von 1 bis 539, und die
  Drosselsechsecke bekommen eigene Farben. Mit `gridsize=15` enthält das dichteste Sechseck 1.188 Vögel.
- Ersetze im seaborn-Panel die Zeile `sns.scatterplot(...)`
  durch `ax = sns.kdeplot(captures, x="wing_mm", y="mass_g")` (<DocLink lib="seaborn" api="kdeplot" />).
  Statt Punkten bekommst du eine 2D-Dichte: 10 Höhenlinien, wie auf einer Landkarte, um beide Wolken.
- Lösch im Altair-Panel `filled=True, opacity=0.1`. Altairs eigener Punkt ist ein hohler Ring mit einer
  Deckkraft von 0,7, ein älteres Mittel gegen Overplotting: Ringe zeigen ihre Überlappungen besser als
  Scheiben.

</TryThis>

**Fazit:** Wenn sich Punkte stapeln, zeigt ein Streudiagramm die Fläche, die die Daten bedecken, nicht,
wie viele Daten es sind. Mach die Punkte durchsichtig, um Dichte zu sehen, oder zähl sie in Sechsecken
(oder als 2D-Dichte), um sie zu messen, und prüf dabei, was mit den einzelnen Punkten passiert.
