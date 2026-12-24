<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Ein Balken zeigt seinen Wert doppelt: wo sein oberes Ende auf der Achse sitzt und wie lang er ist. Dein
Auge liest die Länge. Ein doppelt so langer Balken wirkt wie der doppelte Wert. Das stimmt nur, wenn
jeder Balken bei null beginnt. Schneid die Achse bei einem höheren Wert ab, und die Längen sind nicht mehr
proportional zu den Werten: Aus einem kleinen Unterschied wird ein großer.

Ein Punkt hat keine Länge. Er zeigt seinen Wert nur durch seine Position auf der Achse, deshalb muss
seine Achse die Null nicht enthalten, und oft sollte sie es nicht. Eine Null weit unter den Daten
drückt die Punkte zusammen und versteckt die Unterschiede, die du zeigen willst. Die Regel hängt an der
Marke, nicht an der Achse: **Balken beginnen bei null, Punkte und Linien gehen dorthin, wo die Daten
sind.**

## Du bist dran: Wie viel schwerer sind fette Rotkehlchen?

Beringerinnen und Beringer bewerten das Fett, das ein Vogel unter der Haut trägt, von 0 (keins) bis 8.
Ein Rotkehlchen mit mehr Fett wiegt mehr. Das Diagramm zeigt die mittlere Masse der Rotkehlchen von
Skerryholm für jeden Fettwert von 0 bis 4 (537 Vögel; die 7 Rotkehlchen mit Fettwert 5 oder 6 sind
weggelassen, ebenso der 192-g-Kommafehler). Die y-Achse beginnt bei 16,5 g. Schätz zuerst, dann prüf.
Danach verschieb den Anfang der Achse und wechsle zwischen Balken und Punkten.

<Lesson />

Die Rotkehlchen mit Fettwert 4 wiegen im Mittel 20,2 g, die mageren 17,1 g: 1,18-mal so viel, 18 %
mehr. Mit der Achse bei 16,5 g ist der Balken für Fett 4 aber 6,4-mal so lang wie der für Fett 0. Dein
Auge kann nicht anders, als diese Länge zu lesen, deshalb überrascht eine Schätzung weit über 1,18
nicht. Schieb den Anfang auf 17 g, und der Balken ist 43-mal so lang. Bei 0 stimmen die Längen wieder:
1,18-mal.

Bei Punkten passiert nichts dergleichen. Wenn du den Anfang verschiebst, rücken alle fünf Punkte
gemeinsam und die Abstände zwischen ihnen werden größer oder kleiner, aber es gibt keine Länge, die
„sechsmal“ behauptet. Du liest die Positionen an der Achse ab: 17,1, 17,7, 18,8, 19,5, 20,2 g. Deshalb
ist ein Punktdiagramm die bessere Wahl, wenn die Unterschiede klein sind im Vergleich zu den Werten und
du sie sichtbar machen willst: Es darf ehrlich eine Achse von 17 bis 20,5 g nutzen, ein
Balkendiagramm nicht.

## Die Bibliothek zeichnet es

matplotlib kennt die Regel. Hier sind die fünf Mittelwerte dreimal: Balken
aus <DocLink lib="matplotlib" api="axes.Axes.bar" />, dieselben Balken mit abgeschnittener Achse
durch <DocLink lib="matplotlib" api="axes.Axes.set_ylim" /> und Punkte
aus <DocLink lib="matplotlib" api="axes.Axes.plot" /> mit dem Format `"o"` (Marker, keine Linie). Die
Mittelwerte kommen aus einem pandas-`groupby` (<DocLink lib="pandas" api="DataFrame.groupby" />).

<PythonPanel code={examples.axes} />

Ungefragt beginnt matplotlib die Achse der Balken bei 0 und lässt seinen üblichen Rand von 5 % nur oben
(0 bis 21,17 g): Balken „kleben“ an der Null. Die Punkte bekommen den Rand an beiden Enden, von 16,92 bis
20,31 g, weil sie keine Null brauchen. Um die Balken abzuschneiden, musst du `set_ylim` selbst
schreiben, wie im mittleren Panel.

Hier sind die Balken in allen vier Bibliotheken. Alle vier beginnen sie von selbst bei null: matplotlib
und seaborns <DocLink lib="seaborn" api="barplot" />, wie du gerade gesehen hast,
plotlys <DocLink lib="plotly" api="express.bar" />, weil plotly.js die 0 immer in den Bereich einer
Balkenachse nimmt, und Altairs <DocLink lib="altair" guide="marks/bar" label="mark_bar" />
von 0 bis 22 g, weil Vega-Lite die Null in jede quantitative x- oder y-Skala nimmt, solange du nichts
anderes sagst.

<LibraryPanels code={examples.libraries} />

<TryThis>

- Stell in der Übung den Anfang der Achse auf 0, dann auf 17 g. Der Balken für Fett 4 wächst von 1,18
  auf 43 Längen des Balkens für Fett 0. Die Rotkehlchen haben sich nicht verändert.
- Ergänze im ersten Python-Panel `right.set_ylim(bottom=0)` vor `right.set_title(...)`. Die Achse der
  Punkte reicht jetzt von 0 bis 20,31 g, und die fünf Punkte sitzen dicht beieinander oben: Eine Null tut
  einem Punktdiagramm keinen Gefallen.
- Ersetz im seaborn-Panel `sns.barplot` durch `sns.pointplot` (<DocLink lib="seaborn" api="pointplot" />). Die Achse beginnt jetzt bei 16,92 g, wie
  bei matplotlibs Punkten, und seaborn verbindet die Punkte mit einer Linie.
- Ersetz im Altair-Panel `mark_bar` durch `mark_point`. Die Achse beginnt immer noch bei 0: Vega-Lite
  behält die Null auch für Punkte. Ergänze `scale=alt.Scale(zero=False)` in `alt.Y(...)`, und sie reicht
  von 17 bis 20,5 g.

</TryThis>

**Fazit:** Die Länge eines Balkens ist sein Wert, deshalb muss seine Achse bei null beginnen. Wenn die
Unterschiede klein sind im Vergleich zu den Werten, schneid die Balken nicht ab: Nimm Punkte (oder eine
Linie) auf einer Achse, die zu den Daten passt, oder zeig die Unterschiede selbst.
