<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Die seaborn-Funktionen bisher zeichnen jede eine Art Diagramm: `scatterplot` Punkte, `regplot` Punkte
mit einer Linie. Willst du eine Linie durch die Mittelwerte über die Punkte legen, rufst du zwei
Funktionen auf einer Axes auf und hältst ihre Farben selbst im Gleichschritt. seaborns neueres
Interface, `seaborn.objects`, ist stattdessen die Grammatik der Grafik aus Kapitel 4: Du beschreibst
das Diagramm, und es zeichnet es.

- Die Klasse <DocLink lib="seaborn" api="objects.Plot" /> hält die Daten und die Variablen: `x`, `y`, `color` und
  mehr.
- Jeder Aufruf von <DocLink lib="seaborn" api="objects.Plot.add" /> fügt eine **Ebene** hinzu: eine
  **Mark** (was gezeichnet wird: `so.Dots()`, `so.Line()`, `so.Bar()` …), wahlweise einen **Stat**
  (was vorher berechnet wird: `so.Agg()`, `so.PolyFit()` …) und einen **Move** (wie die Marks
  verschoben werden: `so.Jitter()`, `so.Dodge()` …).
- Eine Variable in `Plot()` erbt jede Ebene, eine Variable in einem `.add()` gehört nur dieser Ebene.

Du importierst es als `import seaborn.objects as so`. Das Tutorial ist die
Seite <DocLink lib="seaborn" guide="tutorial/objects_interface" />.

## Du bist dran: bau das Diagramm Ebene für Ebene

Wieder die 323 Mönchsgrasmücken, Flügel gegen Masse. Füg die
Mark <DocLink lib="seaborn" api="objects.Dots" /> für die Vögel hinzu,
einen <DocLink lib="seaborn" api="objects.Jitter" />, der sie verschiebt,
eine <DocLink lib="seaborn" api="objects.Line" /> durch den Mittelwert jeder Flügellänge
(<DocLink lib="seaborn" api="objects.Agg" />) oder durch eine angepasste Kurve
(<DocLink lib="seaborn" api="objects.PolyFit" />), und wähl, wo `color="sex"` steht. Die Tabelle
listet die Ebenen und die Zeilen, die jede ihrer Mark übergibt. Die Zeichnung nutzt das eigene Theme
von seaborn.objects, graue Axes mit weißem Gitter, das es auf jede Figure anwendet, die es selbst
macht, ohne die Einstellungen von matplotlib anzufassen.

<Lesson />

- **Keine Ebene:** `so.Plot(blackcaps, x="wing_mm", y="mass_g")` allein zeichnet leere Achsen von 0
  bis 1. Bis eine Ebene eine Mark hinzufügt, beschreibt ein Plot nur ein Diagramm.
- **`so.Dots()`:** 323 Vögel in 12 Spalten, weil Flügel auf den ganzen Millimeter gemessen werden.
  116 Vögel liegen genau auf einem anderen Vogel, bis zu 8 auf einer Stelle. `Dots` ist für viele
  Punkte gemacht: blasse Ringe, die dunkler werden, wo sie sich überlagern, aber 8 Vögel auf einer
  Stelle sehen immer noch nach wenigen aus.
- **`so.Jitter()`** verschiebt jeden Punkt um einen zufälligen Betrag entlang x und lässt y in Ruhe.
  Der Standard verschiebt um höchstens ±0,08 mm (0,2 der Breite, die eine Mark bekommt), das ist etwa
  ein Punkt. `so.Jitter(x=.5)` verschiebt um bis zu ±0,25 mm, und die Spalten öffnen sich zu
  Bändern. Die Verschiebungen sind zufällig: Jedes Mal, wenn seaborn zeichnet, landen die Punkte
  woanders.
- **`so.Line(), so.Agg()`:** Der Stat läuft vor der Mark, und die Line bekommt 12 Zeilen, einen
  Mittelwert pro Flügellänge. Ohne Punkte passt sich die y-Achse nur diesen Mittelwerten an
  (15,47–22,68 g), und die Streuung der Vögel (15,8–23,8 g) ist aus dem Bild verschwunden.
- **`so.PolyFit()` passt eine Parabel an** (`order=2` ist sein Standard), nicht die Gerade, die
  `regplot` zeichnet. Sie läuft von 17,59 g bei 69 mm bis 22,30 g bei 80 mm. Schreib
  `so.PolyFit(order=1)` für eine Gerade, 0,42 g pro mm.
- **`color="sex"` in `Plot()`:** Jede Ebene erbt es, also läuft jeder Stat einmal pro Geschlecht.
  Agg übergibt 21 Zeilen statt 12, und die beiden Linien der Mittelwerte liegen fast aufeinander
  (bei 75 mm 19,66 g für die Männchen und 19,72 g für die Weibchen). Die Männchen sind insgesamt nur
  schwerer (19,75 gegen 19,41 g), weil ihre Flügel länger sind (74,9 gegen 73,9 mm). Jeder PolyFit
  deckt nur seine eigenen Vögel ab: Die Parabel der Weibchen endet bei 78 mm und biegt auf 21,97 g
  hoch, dorthin gezogen von vier schweren Vögeln.
- **`color="sex"` in der Dots-Ebene:** Nur die Punkte teilen sich. Die Linien fassen weiter alle 323
  Vögel zusammen und zeichnen in der ersten Farbe der Palette, dem Blau der Männchen. Die Linie, die
  wie die der Männchen aussieht, gehört zu allen Vögeln.

## Die Bibliothek zeichnet es

Ein Plot ist ein Wert: Jede Methode gibt einen neuen Plot zurück und lässt den alten, wie er war. So
kannst du eine Basis behalten und von ihr abzweigen. <DocLink lib="seaborn" api="objects.Plot.facet" />
teilt das Diagramm in Panels, und <DocLink lib="seaborn" api="objects.Plot.label" /> benennt die
Achsen um. Das Panel zeichnet den Plot, mit dem die Zelle endet, wie ein Notebook.

<PythonPanel code={examples.branch} />

`False`: `dots` ist ein neuer Plot, und `base` hat immer noch keine Ebene. Nur der letzte Ausdruck
wird gezeichnet: zwei Panels mit den Titeln `M` und `F`, jedes mit seinen Punkten und seiner eigenen
Linie der Mittelwerte.

Die Methode <DocLink lib="seaborn" api="objects.Plot.on" /> zeichnet einen Plot in eine Axes, die du
selbst mit <DocLink lib="matplotlib" api="pyplot.subplots" /> gemacht hast, so teilen sich
seaborn.objects und matplotlib eine Figure. <DocLink lib="seaborn" api="objects.Plot.plot" /> zeichnet
ihn sofort dort hinein.

<PythonPanel code={examples.on} />

Die Punkte der Line, ausgelesen
mit <DocLink lib="matplotlib" api="lines.Line2D#get_ydata" />, sind die mittlere Masse je Fettstufe:
von 17,92 g bei Fett 0 bis 22,08 g bei Fett 5, etwa 0,8 g pro Stufe. Beide Panels bleiben weiß: Auf
einer Axes von dir behält seaborn.objects das Aussehen von matplotlib, sein Theme gilt nur für
Figures, die es selbst macht.

<TryThis>

- Wähl in der Lektion `so.Jitter(x=.5)` und ändere es im Panel zu `so.Jitter(x=.5, seed=0)`. Führ es
  zweimal aus: Die Punkte landen an denselben Stellen.
- Schalte `so.Agg()` ein und schreib `so.Agg("median")`: Ein Stat bekommt seine Funktion als
  Argument. Die Mediane bleiben bei jeder Flügellänge innerhalb von 0,4 g um die Mittelwerte.
- Ändere im ersten Skript `.facet(col="sex")` zu `.facet(col="age", row="sex")`: vier Panels mit den
  Titeln `adult | M`, `first-year | M`, `adult | F` und `first-year | F`.

</TryThis>

**Fazit:** Mit `seaborn.objects` beschreibst du ein Diagramm als Daten, Variablen und Ebenen, und
jede Ebene ist eine Mark plus ein optionaler Stat und Move. Eine Variable in `Plot()` erreicht jede
Ebene und teilt jeden Stat. In einem `.add()` teilt sie nur diese Ebene, und die anderen Ebenen
fassen weiter alle Vögel zusammen, in einer Farbe, die du nicht gewählt hast. Prüf die Standards:
`PolyFit` passt eine Parabel an, und `Jitter` ist zufällig, solange du ihm keinen Seed gibst.
