<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Eine zweite y-Achse bringt zwei Größen mit verschiedenen Einheiten in einen Rahmen: Vögel links, Grad
rechts. Das wirkt sparsam und gibt dem, der das Diagramm macht, eine Wahl, die du beim Lesen nicht
siehst. Auf einer Achse haben zwei Linien dort, wo sie sich kreuzen, denselben Wert. Auf zwei
Achsen bedeutet „gleich hoch“ nichts, denn eine Anzahl Vögel und eine Temperatur haben keine gemeinsame
Höhe. Wo sich die Linien kreuzen, welche über der anderen verläuft, ob sie scheinbar gemeinsam steigen:
All das hängt davon ab, wie die beiden Achsen gegeneinander skaliert sind, und nichts in den Daten legt
das fest.

## Du bist dran: Wähl, wo sich die Linien treffen

Das Diagramm zeigt die Fänge pro Monat auf Skerryholm und die mittlere Temperatur pro Monat, März bis
November. Die Fänge nutzen die linke Achse, die Temperatur ist die gestrichelte Linie mit der Achse
rechts. Es beginnt so, wie matplotlib es zeichnet. Dann wähl einen Monat: Die rechte Achse verschiebt
sich so, dass sich die beiden Linien dort treffen, und die Ringe markieren jede Kreuzung.

<Lesson />

matplotlib passt jede Achse an ihre eigene Linie an, die rechte Achse reicht also von 4,8 bis 15,8 °C.
Die Linien kreuzen sich zwischen April und Mai, zwischen September und Oktober und zwischen Oktober und
November. Keine dieser Kreuzungen bedeutet etwas. Dort setzen zwei unabhängige Anpassungen die Linien
zufällig hin.

Jeder Monat kann ein Treffpunkt sein. Damit sie sich im Mai treffen, reicht die rechte Achse von 5,3 bis
21,8 °C. Für den August von 5,3 bis 26,9 °C. Die linke Achse und die Daten bleiben jedes Mal, wie sie
sind. In fünf der neun Monate (März, April, Mai, August, September) ist die nötige Achse eine, die ein
Temperaturdiagramm glaubwürdig haben könnte, und nichts im Diagramm verrät die Wahl. Die anderen vier
brauchen eine Achse bis 59, 153 oder 162 °C oder hinunter bis −71 °C. Wer genau hinsieht, bemerkt dort
den Trick. In den anderen fünf gibt es nichts zu bemerken.

Zwei Felder auf einer gemeinsamen x-Achse beheben das. Jede Linie bekommt ihre eigene, beschriftete
y-Achse, und die Linien können sich nicht kreuzen, weil sie keinen Rahmen teilen. Den zeitlichen Verlauf
liest du weiter an den gemeinsamen Monaten ab: Die Fänge erreichen ihren Gipfel im Oktober (1.394), die
Temperatur im Juli (15,3 °C). Wenn die Frage ist, ob der Fang der Temperatur folgt, kann eine zweite
y-Achse sie in keine Richtung beantworten, und ein Streudiagramm der einen gegen die andere ist das
passende Diagramm. Über diese neun Monate ist r = 0,25, die Temperatur sagt also wenig über den Fang.

## Die Bibliothek zeichnet es

Zuerst die Zahlen: die Fänge pro Monat
mit <DocLink lib="pandas" api="api.typing.DataFrameGroupBy.size" />, verbunden mit der mittleren
Temperatur pro Monat (<DocLink lib="pandas" api="DataFrame.join" />), und wie eng die beiden
zusammenhängen (<DocLink lib="pandas" api="Series.corr" />).

<PythonPanel code={examples.numbers} />

Jetzt die zwei y-Achsen. <DocLink lib="matplotlib" api="axes.Axes.twinx" /> liefert ein zweites Axes,
das die x-Achse teilt und seine y-Achse rechts zeichnet. Der letzte Block ist der Trick aus der Lektion.
Er liest ab, wie hoch die Fänge im Monat `meet` in ihrer Achse liegen (`p`, 0 unten, 1 oben), und setzt
dann die rechte Achse mit <DocLink lib="matplotlib" api="axes.Axes.set_ylim" /> so, dass die Temperatur
auf derselben Höhe liegt. Dabei wählt er die schmalste Achse, die noch die ganze Linie zeigt.

<PythonPanel code={examples.twin} />

`twinx` gibt dem neuen Axes einen eigenen Farbzyklus, seine erste Linie ist also blau (`C0`) wie die
linke. Deshalb nennen beide `plot`-Aufrufe ihre Farbe, und deshalb wiederholt jede y-Beschriftung sie.
Farbe allein kann nicht sagen, welche Linie zu welcher Achse gehört, also ist die Temperaturlinie
außerdem gestrichelt und ihre Punkte sind Quadrate.

Hier ist das ehrliche Diagramm in vier Bibliotheken: zwei Felder mit einer x-Achse und je einer
y-Achse. matplotlib erzeugt sie mit `plt.subplots(2, 1, sharex=True)`. Die anderen drei teilen eine
lange Tabelle (eine Zeile pro Monat und Größe, aus <DocLink lib="pandas" api="DataFrame.melt" />) nach
`variable` in Felder auf und lösen die y-Achsen voneinander. In seaborn geschieht das mit
`facet_kws={"sharey": False}` in <DocLink lib="seaborn" api="relplot" />, in plotly mit
`fig.update_yaxes(matches=None)` (<DocLink lib="plotly" api="graph_objects.Figure#update_yaxes" />)
und in Altair mit `resolve_scale(y="independent")`
(<DocLink lib="altair" guide="scale_resolve" />). Ohne das teilen sich beide Felder eine y-Achse, die
für die Fänge gemacht ist, und die Temperatur liegt flach an ihrem unteren Rand.

<LibraryPanels code={examples.libraries} />

<TryThis>

- Klick in der Lektion die Monate durch und achte auf die rechte Achse. Fünf davon brauchen eine Achse,
  die niemand in Frage stellen würde. Welche vier verraten den Trick?
- Setz im Feld mit den zwei y-Achsen `meet = "Oct"`. Die rechte Achse reicht jetzt von −71,3 bis
  15,3 °C. Versuch dann `"Aug"`: 5,3 bis 26,9 °C, eine Achse, die niemand in Frage stellen würde.
- Entfern im selben Feld `, color="C1"` aus `right.plot(...)`. Jetzt sind beide Linien blau: `twinx`
  beginnt einen eigenen Farbzyklus.
- Lösch im plotly-Feld `fig.update_yaxes(matches=None)`. Beide Felder teilen sich wieder eine y-Achse,
  und die Temperaturlinie liegt flach am unteren Rand.

</TryThis>

**Fazit:** Auf zwei y-Achsen ist die Stelle, an der sich zwei Linien kreuzen, eine Wahl der Skala, keine
Tatsache über die Daten, und die meisten Wahlen sehen glaubwürdig aus. Setz jede Größe in ihr eigenes
Feld auf einer gemeinsamen x-Achse. Wenn die Frage ist, ob die eine der anderen folgt, trag die eine
gegen die andere auf.
