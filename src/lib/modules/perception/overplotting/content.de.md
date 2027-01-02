<script>
	import Lesson from './Lesson.svelte';
	import Grid from './Grid.svelte';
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

## Auf einem Raster: Wenn jeder Punkt andere verdeckt

Transparenz und Sechsecke helfen, wenn sich Punkte drängen. Manche Daten sind schlimmer: Sie liegen auf
einem Raster. Die Fettstufe ist eine ganze Zahl von 0 bis 8, und die Masse wird auf 0,1 g genau gewogen,
also landen zwei Vögel mit gleicher Stufe und gleichem Gewicht genau an derselben Stelle. Wie klein oder
durchsichtig die Punkte auch sind, der zweite Vogel ist unsichtbar.

## Du bist dran: Wie viele Wintergoldhähnchen siehst du?

Das Diagramm zeigt die 421 Wintergoldhähnchen mit ihrer Fettstufe gegen ihre Masse. Zähle die Punkte im
Kopf und verschiebe sie dann mit Jitter oder zähle sie in Zellen.

<Grid />

Die 421 Vögel sitzen auf nur 78 Stellen: 343 von ihnen verstecken sich unter einem anderen Vogel, 18 auf
der vollsten Stelle (Fettstufe 1, 5,7 g). Die deckenden Punkte zeigen dir, wo Vögel sind, nicht wie
viele, dieselbe Falle wie oben bei den Drosseln, nur vollständig.

**Jitter** verschiebt jeden Punkt um einen kleinen Zufallsbetrag zur Seite. Die Fettstufe bleibt lesbar,
solange die Spalten getrennt bleiben: ± 0,3 lässt eine Lücke zwischen ihnen, bei ± 0,5 berühren sich
benachbarte Spalten, und ein Vogel am Rand könnte zu beiden gehören. Verschiebe nur die Achse mit den
ganzen Zahlen: Die Masse ist echt und muss bleiben, wo sie ist.

Ein **2D-Histogramm** zählt stattdessen, wie die Sechsecke, aber in Rechtecken, die zum Raster passen:
eine Spalte pro Fettstufe und Zeilen von 0,2 g, deren Grenzen zwischen zwei Wägungen liegen, damit kein
Vogel auf einer Grenze landet. Von den 72 Zellen enthalten 45 Vögel; die vollste, Fettstufe 1 bei 5,55
bis 5,75 g, enthält 33.

## Die Bibliothek zeichnet es: Jitter und hist2d

matplotlib hat keinen eigenen Jitter: Das Skript addiert Zufallszahlen zur Fettstufe, eine
gleichverteilte Ziehung zwischen −0,3 und 0,3 aus dem Generator von NumPy, mit Seed, damit sie bei jedem
Lauf gleich ist. Das 2D-Histogramm
ist <DocLink lib="matplotlib" api="axes.Axes.hist2d" />, mit den Grenzen als zwei Arrays und `cmin=1`,
das leere Zellen frei lässt. Es gibt die Zahlen, die Grenzen und das Bild zurück, und das Bild geht an den
Farbbalken.

<PythonPanel code={examples.grid} />

<TryThis>

- Stelle in der Lektion den Jitter auf ± 0,5. Benachbarte Spalten berühren sich jetzt: Welche Fettstufe
  hat ein Punkt auf halbem Weg zwischen 1 und 2?
- Entferne im Python-Panel `, cmin=1`. Die 27 leeren Zellen bekommen jetzt die Farbe für 0, Dunkelviolett,
  und die Zellen mit Vögeln müssen sich den Rest der Skala teilen.
- Ändere die Zeilenhöhe `0.2` in `0.1`. Jede Zeile enthält jetzt eine Wägung, und das Histogramm zählt
  jede Stelle: Die vollste Zelle enthält die 18 Vögel mit Fettstufe 1 bei 5,7 g.

</TryThis>

**Fazit:** Wenn sich Punkte stapeln, zeigt ein Streudiagramm die Fläche, die die Daten bedecken, nicht,
wie viele Daten es sind. Mach die Punkte durchsichtig, um Dichte zu sehen, oder zähl sie in Sechsecken
(oder als 2D-Dichte), um sie zu messen, und prüf dabei, was mit den einzelnen Punkten passiert. Auf einem Raster verstecken deckende
Punkte ganze Stapel: Verschiebe die Achse mit den ganzen Zahlen mit Jitter, oder zähle die Vögel in Zellen, die zum
Raster passen.
