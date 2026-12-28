<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Zwei Diagramme derselben Zeilen beantworten zusammen mehr als getrennt, wenn eine Wahl im einen im
anderen sichtbar wird. Zieh über ein paar Tage einer Zeitleiste, und ein zweites Diagramm zeigt nur
die Vögel dieser Tage. Das ist **Linked Brushing**, verknüpftes Markieren. In Altair gehört die
Verknüpfung zum Diagramm: Eine **Auswahl** (Selection) ist ein benannter Parameter, ein Diagramm
lässt dich ihn setzen (`add_params`), und jedes Diagramm kann ihn nutzen, um seine Marks zu färben
oder seine Zeilen zu filtern.

## Du bist dran: Welche Vögel machen die Gipfel?

Oben: die Fänge pro Tag, 15. März bis 15. November, als `mark_bar` über
`yearmonthdate(caught_at)`, mit einer Intervall-Auswahl auf
x, <DocLink lib="altair" api="api/selection_interval" />. Unten: alle 4.499 Fänge, Flügel gegen
Masse. Die zwei Wolken kennst du aus den früheren Modulen: kleine Vögel mit 45 bis 100 mm Flügel
und die Drosseln über 100 mm. Markier einen Monat (zieh über die Tage oder nimm die Buttons) und
sieh, welche Wolke er füllt. Dann stell um, wie das Streudiagramm dem Pinsel folgt.

<Lesson />

- **Kein Pinsel:** Die Auswahl ist leer, und eine leere Auswahl lässt jede Zeile durch
  (`empty=True` ist der Standard). Alle Balken und alle Vögel sind blau.
- **Mai:** 472 Vögel an 30 Tagen, und nur 7 davon haben mehr als 100 mm Flügel. Der
  Frühjahrsgipfel gehört den kleinen Vögeln: Fitis, Gartengrasmücke, Mönchsgrasmücke.
- **Oktober:** 1.394 Vögel, und 456 davon (ein Drittel) sind Drosseln: Rotdrosseln, Amseln,
  Singdrosseln. Im August hat ein Vogel mehr als 100 mm, und der Fitis mit dem 8,2-mm-Flügel (der
  vertauschte Eintrag) wird blau.
- **14. Oktober**, der mit Abstand stärkste Tag: 286 Vögel, wieder ein Drittel davon Drosseln. Der Fall
  brachte mehr Vögel herunter, nicht andere.

Die drei Verknüpfungen zeigen dieselben Vögel in verschiedenem Rahmen.
**Färben** (`color=alt.when(brush).then(…).otherwise(…)`) lässt jeden Vogel an seinem Platz und die
Achsen wie für die ganze Saison. Aber Vega zeichnet die Punkte in der Reihenfolge der Zeilen, also
der Zeit, darum verdecken die grauen Vögel späterer Tage die blauen des Mai, und du siehst kaum,
welche Wolke sie füllen. **Obenauf** behebt das mit zwei Ebenen desselben Diagramms: jeder Vogel in
Grau, dann eine zweite Ebene mit `transform_filter(brush)` im Standardblau der Kreise, nach der
ersten gezeichnet. Dieselben Achsen, und die markierten Vögel liegen oben. **Filtern**
(`transform_filter(brush)` allein) wirft die anderen Vögel heraus, und die Achsen passen sich an die
übrigen an: Die Vögel des August füllen ein Diagramm von 0–110 mm und 0–65 g. Das zeigt mehr
Details, aber der Vergleich mit der Saison geht verloren.

Ein Detail entscheidet, was ein Pinsel erfasst. Vega speichert den Pinsel als zwei Datumswerte auf
dem Feld, aus dem die Balken gezeichnet sind, dem Beginn jedes Tages, und ein Vogel ist im Pinsel,
wenn der Beginn seines Tages es ist. Ein Balken zählt also, wenn der Pinsel seine **linke Kante**
bedeckt. Ein Pinsel von 14. Oktober mittags bis 15. Oktober mittags wählt nur die 157 Vögel des 15. Oktober, nicht die 286 des 14. Darum endet jeder Pinsel im Code der Lektion mittags an seinem
letzten Tag: Ein Ende um Mitternacht nähme den nächsten Tag dazu.

## Die Bibliothek zeichnet es

Das Panel der Lektion enthält den Code für deinen Pinsel, mit dem Pinsel als `value` der Auswahl,
damit das Diagramm mit ihm öffnet. Zieh über das gezeichnete Diagramm, um selbst zu markieren. Die
Farbe kommt von <DocLink lib="altair" api="api/when" />: `alt.when(brush)` ist der Test, `then` der
Wert für die Zeilen, die ihn bestehen, `otherwise` der Wert für den Rest, jeweils
ein <DocLink lib="altair" api="api/value" />. Die Datumswerte in `value`
sind <DocLink lib="altair" api="core/DateTime" />-Objekte, und `days & birds` stapelt die beiden
Diagramme zu einem <DocLink lib="altair" api="toplevel/VConcatChart" />. Für die Ebenen hält `base`,
was beide teilen, und <DocLink lib="altair" api="api/layer" /> zeichnet sie in der Reihenfolge, in der du sie aufzählst.

Was weiß Python vom Pinsel? Nichts. Altair schreibt die Auswahl als Parameter namens `brush` in die
Spec, und die Diagramme nennen ihn: die Farbe als Bedingung, der Filter als Transform. Das Panel
unten druckt diese drei Einträge der Spec. Das Markieren selbst läuft im Browser: Vega hält den
Pinsel in JavaScript und prüft jede Zeile gegen ihn.

<PythonPanel code={examples.spec} />

Der Guide <DocLink lib="altair" guide="interactions/parameters" /> behandelt Bedingungen, Filter und
die andere Art von Auswahl.

<TryThis>

- Wähl in der Lektion keinen Pinsel. Schreib im Panel `empty=False` in die Auswahl:
  `alt.selection_interval(name="brush", encodings=["x"], empty=False)`. Jetzt lässt eine leere
  Auswahl keine Zeile durch: Alle Vögel sind grau, bis du markierst, und mit dem Filter ist das
  Streudiagramm leer.
- Ersetz `alt.selection_interval` durch `alt.selection_point` (und lass `encodings=["x"]` stehen).
  Ein <DocLink lib="altair" api="api/selection_point" /> wählt, was du anklickst: Klick auf den
  Balken des 14. Oktober, und seine 286 Vögel werden blau. Shift-Klick nimmt weitere Tage dazu.
- Häng `.interactive()` hinter das `.properties(…)` des Streudiagramms. Es fügt eine
  Intervall-Auswahl hinzu, die an die Skalen gebunden ist: Ziehen verschiebt das Streudiagramm, das
  Mausrad zoomt es (<DocLink lib="altair" guide="interactions/bindings_widgets" />).

</TryThis>

**Fazit:** Eine Auswahl ist ein benannter Parameter: `add_params` lässt ein Diagramm ihn setzen,
andere Diagramme nutzen ihn mit `alt.when(…)` (färben, der Rahmen bleibt, aber spätere Zeilen
verdecken die markierten), einer gefilterten Ebene über einer grauen (die markierten Vögel obenauf)
oder `transform_filter` (filtern, die Achsen passen sich an). Eine leere Auswahl wählt alles, außer du
sagst `empty=False`. Vega hält den Pinsel im Browser; Python schreibt nur die Spec.
