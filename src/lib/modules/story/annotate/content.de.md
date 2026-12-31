<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Ein Titel sagt, was das Diagramm zeigt. Eine Beschriftung sagt es an der Stelle, wo es sich zeigt: ein paar
Worte neben dem Punkt, der Linie oder dem Zeitraum, um die es geht. Dein Leser muss die Stelle nicht mehr
suchen, ihren Wert nicht an der Achse schätzen und sich nicht fragen, ob sie wichtig ist.

Drei Arten decken die meisten Diagramme ab:

- eine **Notiz** an einem Punkt, mit Pfeil, wenn der Text nicht direkt daneben stehen kann;
- eine **Bezugslinie**, ein Wert zum Vergleichen: ein Median, ein Ziel, das Vorjahr;
- ein **Bereich**, ein schattierter Zeitraum oder Wertebereich.

Eine Beschriftung kann auch hereinholen, was das Diagramm nicht enthält: das Wetter am Tag, eine geänderte
Methode, ein geschlossenes Netz. Das ist Kontext. Es ist kein Beweis, und die Worte sollten das sagen.

## Du bist dran: drei Beschriftungen

Das Diagramm zeigt alle 4.499 Fänge von 2026 pro Tag, vom 15. März bis zum 15. November. Ein Tag ragt
heraus. Füge die Beschriftungen eine nach der anderen hinzu und lies, was jede ergänzt. Probier bei der Notiz
beide Fassungen ihres Textes.

<Lesson />

Die Linie allein zeigt eine Spitze im Oktober. Mit der Notiz weiß dein Leser, dass es der 14. Oktober mit
286 Vögeln ist. Die Fassung mit Kontext sagt auch, was davor war: zwei Tage Ostwind. Die Bezugslinie
beantwortet „Ist das viel?“: Der Mediantag fing 14 Vögel, der Fall also etwa 20-mal so viele. Der Bereich
rahmt einen Zeitraum statt eines Punkts: Der Oktober hatte 31 % der Fänge des Jahres. Hell und hinter der
Linie rahmt er die Daten, ohne sie zu verdecken.

## Die Bibliothek zeichnet es

Zuerst die Zahlen hinter den Notizen. Der Kontext kommt aus der Wettertabelle, nicht aus den Fängen:

<PythonPanel code={examples.numbers} />

Hier ist das Diagramm mit seinen drei Beschriftungen in allen vier Bibliotheken. Die Texte werden aus den
Daten berechnet (`daily[fall]`, `daily.median()`, der Anteil des Oktobers), also können sie sich nicht von der
Linie entfernen, die sie beschreiben.

- **matplotlib**: Die Methode <DocLink lib="matplotlib" api="axes.Axes.annotate" /> nimmt den Text, den
  Punkt `xy` und den Platz für den Text `xytext`, beide in Datenkoordinaten, solange du nichts anderes sagst.
  `arrowprops` zeichnet den Pfeil vom Text zum Punkt. Mit <DocLink lib="matplotlib" api="axes.Axes.text" />
  steht ein Text an einer Stelle ohne Pfeil. Die Methode <DocLink lib="matplotlib" api="axes.Axes.axhline" />
  zeichnet eine Linie über die ganze Breite und <DocLink lib="matplotlib" api="axes.Axes.axvspan" /> einen
  Bereich über die ganze Höhe, egal wie die Achsengrenzen liegen.
- **seaborn** hat keine eigenen Beschriftungen: dieselben matplotlib-Aufrufe auf der Axes, die hier zuerst
  in der Größe angelegt wird, die die Datumsangaben brauchen.
- **plotly**: Die Methode <DocLink lib="plotly" api="graph_objects.Figure#add_annotation" /> setzt einen
  Text an einen Punkt. `ax` und `ay` rücken den Text davon weg, in Pixeln, und `showarrow` zeichnet den Pfeil
  zurück. Die Methoden <DocLink lib="plotly" api="graph_objects.Figure#add_hline" /> und <DocLink lib="plotly" api="graph_objects.Figure#add_vrect" /> zeichnen Formen, die quer über die ganze Zeichenfläche reichen, wie `axhline` und
  `axvspan`. plotly.js bricht Zeilen bei `<br>` um, also verbindet der Code die Zeilen damit.
- **Altair** hat keinen Aufruf für Beschriftungen und kein Pfeil-Mark. Jede Beschriftung ist eine Ebene
  mit eigenem kleinem DataFrame: ein `mark_rect` mit `x` und `x2` für den Bereich, ein `mark_rule` für den
  Median, ein Punkt und daneben ein `mark_text` für die Notiz, alles verbunden
  mit <DocLink lib="altair" api="api/layer" />. `lineBreak="\n"` sagt Vega-Lite, wo die Zeilen umbrechen.

<LibraryPanels code={examples.libraries} />

<TryThis>

- Setz im matplotlib-Code die Notiz auf die Daten: `xytext=(pd.Timestamp("2026-09-20"), 60)`. Der Text
  verdeckt jetzt die Septemberlinie, auf der er steht. Setz Notizen in leeren Raum und lass den Pfeil zeigen.
- Tausch den Median gegen den Mittelwert: `median = daily.mean()`. Die Linie steigt auf 18 Vögel
  (4.499 / 246 = 18,3), weil der Fall selbst den Mittelwert hochzieht. Ein Bezug für „einen gewöhnlichen
  Tag“ sollte der Median sein.
- Nimm im Altair-Code `dot` aus `alt.layer(...)`. Die Notiz schwebt jetzt neben der Spitze, und nichts
  markiert den Tag, um den es geht.

</TryThis>

**Fazit:** Setz die Worte dorthin, wo die Daten sind. Eine Notiz benennt einen Punkt, eine Bezugslinie gibt
einen Vergleichswert, ein Bereich markiert einen Zeitraum. Berechne die Zahlen in den Notizen aus den Daten,
halt Notizen von den Marks fern und stell Kontext als Kontext dar.
