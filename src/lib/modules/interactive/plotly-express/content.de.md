<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

matplotlib und seaborn geben dir ein Bild. plotly gibt dir eine **Figure**: eine Beschreibung des
Diagramms, die plotly.js im Browser zeichnet, mit einem Label, wenn du über einen Punkt fährst, Zoom,
wenn du einen Rahmen aufziehst, und einer Legende, die du anklicken kannst. Die Figure besteht aus
Daten, einer Liste von **Traces** (jeder eine Menge von Marks mit eigenem Namen, eigener Farbe und
eigenen Punkten) und einem **Layout** (Achsen, Legende, Titel). Der Guide <DocLink lib="plotly" guide="figure-structure" /> beschreibt beides.

Plotly Express (`px`) schreibt diese Figure mit einem Aufruf für dich. Du gibst ihm einen DataFrame
und sagst, welche Spalte auf welchen Kanal kommt, wie in seaborn; px teilt die Zeilen dann in Traces
auf. Wie es sie aufteilt, entscheidet, was du später mit der Figure tun kannst, denn die Legende
arbeitet mit Traces: Was in einem Trace gelandet ist, wird gemeinsam gezeigt und ausgeblendet.

## Du bist dran: Was wiegt 192 g?

Alle 4.499 Fänge der Saison, Flügel gegen Masse, mit
einem <DocLink lib="plotly" api="express.scatter" />-Aufruf. Vier von fünf wiegen unter 32 g, die
Drosseln bis 125 g, und ein Vogel sitzt allein bei 192 g. Leg eine Spalte auf `color`, fahr über die
Punkte und klick in die Legende: Finde heraus, welche Art dieser Vogel ist.

<Lesson />

- **Ohne Farbe:** ein Trace ohne Namen und keine Legende. Das Hover-Label sagt `wing_mm=73` und
  `mass_g=192`, mehr hält der Trace nicht. Bei mehr als 1.000 Zeilen zeichnet px mit WebGL, also
  ist der Trace ein `scattergl`, kein `scatter`.
- **`color="age"`:** zwei Traces, `first-year` und `adult`, in der Reihenfolge der Datei (der erste
  Fang ist ein diesjähriges Rotkehlchen). Jeder Trace bekommt die nächste Farbe aus der _colorway_
  des Templates: blau `#636efa`, dann rot `#EF553B`. Klick einen in der Legende an, und seine Vögel
  verschwinden; klick noch einmal, und sie sind zurück.
- **`color="species"`:** 25 Traces, einer pro Art, in der Reihenfolge ihres ersten Auftretens. Die
  colorway hat nur 10 Farben, also beginnen die 11. und die 21. Art sie von vorn: Jede Farbe steht
  für zwei oder drei Arten. ROBIN (Rotkehlchen), CHIFF (Zilpzalp) und LESWH (Klappergrasmücke) sind
  alle dasselbe Blau, und der Vogel bei 192 g ist einer davon. Fahr über ihn (`species=ROBIN`) oder
  klick ROBIN weg. Die Achsen passen sich dann dem Rest an, und ganz oben sitzt ein Teichrohrsänger
  mit 131 g. Beides ist unmöglich: Der Median der Rotkehlchen liegt bei 18,2 g, der der
  Teichrohrsänger bei 12,0 g. Beides sieht nach einem verrutschten Dezimalkomma aus, und das Kapitel
  zur geführten explorativen Analyse kommt darauf zurück.
- **Doppelklick** auf einen Eintrag zeigt diese Art allein; ein zweiter Doppelklick holt alle 25
  zurück. Zeig WILWA allein, und die Achsen schrumpfen auf die Fitisse. Einer davon sitzt bei 8,2 mm
  Flügel und 63 g: Flügel und Masse in die Spalte des anderen getippt.
- **`color="fat"`:** fat ist eine Zahl, also macht px wieder **einen** Trace. Sein `marker.color`
  hält den Wert jedes Vogels, und eine Farbachse bildet 0 bis 7 auf plasma ab, die sequenzielle
  Skala des Templates. Eine Farbskala ersetzt die Legende, und es gibt nichts anzuklicken.

## Die Bibliothek zeichnet es

`fig.data` ist die Liste der Traces. Das Skript gibt eine Zeile pro Trace aus: Name, Typ, wie viele
Vögel er hält und seine Farbe. Dann endet es mit `fig`, also zeichnet das Panel die Figure mit
plotly.js: Klick in die Legende, zieh einen Rahmen zum Zoomen auf, doppelklick ins Diagramm, um
wieder herauszuzoomen.

<PythonPanel code={examples.traces} />

25 Traces, alle `scattergl`. Dieselben zehn Farben kommen zwei- oder dreimal vor: `#636efa` für
ROBIN, CHIFF und LESWH.

px spart dir eine Schleife. Ohne px baust du die Figure selbst
aus <DocLink lib="plotly" api="graph_objects.Figure" />: Gruppier die Zeilen nach Art in der
Reihenfolge ihres Auftretens, füg pro Gruppe einen <DocLink lib="plotly" api="graph_objects.Scattergl" />
mit <DocLink lib="plotly" api="graph_objects.Figure#add_trace" /> hinzu und nimm die Farben aus dem
Template, nach zehn wieder von vorn. Die letzte Zeile vergleicht das Ergebnis mit den Traces von px.

<PythonPanel code={examples.byHand} />

`True`: Die 25 Traces sind gleich, bis zum Namen, zur Farbe und zum Hover-Text. Mehr tut px mit einer
Spalte auf `color` nicht: eine Gruppe, ein Trace. Der Guide <DocLink lib="plotly" guide="discrete-color" /> listet die anderen Farbfolgen, und <DocLink lib="plotly" guide="legend" /> zeigt, was die Legende sonst noch kann.

<TryThis>

- Füg im ersten Skript `color_discrete_sequence=px.colors.qualitative.Alphabet` zum
  `px.scatter`-Aufruf hinzu. Diese Folge hat 26 Farben, also bekommt jede der 25 Arten eine eigene.
  Kannst du 25 Farben noch auseinanderhalten?
- Füg im ersten Skript `render_mode="svg"` hinzu. Jeder Trace ist jetzt ein `scatter`, als SVG statt
  mit WebGL gezeichnet. Für 4.499 Punkte geht das noch; der Guide <DocLink lib="plotly" guide="performance" /> sagt, wann sich WebGL lohnt.
- Wähl im Panel der Lektion `color="species"` und füg vor der letzten Zeile
  `fig.update_traces(visible="legendonly", selector=dict(name="ROBIN"))` ein. Die Figure öffnet mit
  ROBIN schon weggeklickt: grau in der Legende, nicht im Diagramm, und die y-Achse endet bei etwa 140 g statt bei 205.

</TryThis>

**Fazit:** Eine plotly-Figure ist eine Liste von Traces plus ein Layout, und px macht einen Trace pro
Stufe einer Textspalte auf `color` (einen Trace für eine Zahl, mit Farbskala). Die Legende blendet
Traces aus und isoliert sie, und die Achsen passen sich dem an, was noch sichtbar ist. Hat eine Spalte
mehr Stufen als die colorway Farben, wiederholen sich die Farben: Fahr über die Punkte oder klick in
die Legende, bevor du einer Farbe traust. Die Übersicht <DocLink lib="plotly" guide="plotly-express" />
listet jede px-Funktion.
