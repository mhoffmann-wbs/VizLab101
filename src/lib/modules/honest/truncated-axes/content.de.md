<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

„Lass die Achse immer bei null beginnen“ klingt wie eine Regel für Ehrlichkeit. Es ist die Hälfte
einer. Ein Balken oder eine gefüllte Fläche zeigt seinen Wert als Höhe, gemessen vom Fuß der Achse aus.
Dieser Fuß muss also eine Null sein, und zwar eine, die _nichts_ bedeutet: keine Vögel, keine Gramm. Eine
Linie oder einen Punkt liest du an seiner Position. Daran wird nichts vom Fuß aus gemessen, also darf
seine Achse dort beginnen, wo die Daten beginnen. Unter einem Balken lügt eine abgeschnittene Achse.
Unter einer Linie ist sie oft die einzig ehrliche Wahl.

Die Temperatur stellt die Regel auf die Probe, denn ihre Null hängt von der Einheit ab. Bei 0 °C
gefriert Wasser, 0 °F wurde mit einer Mischung aus Eis, Wasser und Salz festgelegt, und nur 0 K heißt
gar keine Temperatur. Wenn sich ein Bild ändert, sobald du die Einheit wechselst, zeigt es dir die
Einheit, nicht das Wetter.

## Du bist dran: Ist der Juli doppelt so warm wie der April?

Das Diagramm zeigt die mittlere Temperatur pro Monat auf Skerryholm 2026, aus allen 365 Tagen der
Wettertabelle. Es beginnt als Balken in °C auf einer Achse ab null. Beantworte zuerst die Frage. Dann
wechsle Einheit, Marke und Achse und achte darauf, welche Bilder sich ändern.

<Lesson />

Der April misst im Mittel 7,6 °C und der Juli 15,3 °C, in °C ist der Juli-Balken also doppelt so hoch.
In °F sind dieselben zwei Monate 45,7 und 59,5 °F, und der Juli-Balken ist 1,3-mal so hoch. In K sind es
280,8 und 288,4 K, 1,03-mal. Das Wetter ist in allen drei Fällen dasselbe. Geändert hat sich nur, wo die
Einheit ihre Null hinsetzt. In °C und °F bedeutet das Verhältnis nichts, weil ihre Null nicht „nichts“
ist. In K ist das Verhältnis echt, und es sagt dir nichts über das Wetter: zwölf fast gleich hohe
Balken. Die Zahl, bei der sich alle Einheiten einig sind, ist der Unterschied. Der Juli ist 7,6 Grad
wärmer als der April (13,7 °F).

Der Linie ist das egal. Auf einer Achse, die zu den Daten passt, hat sie in °C, °F und K dieselbe Form,
vom Tief im Februar bis zum Hoch im Juli, und nur die Beschriftung der Achse ändert sich. Setz sie auf
eine Achse ab null, und sie wird gestaucht: In °C füllt sie drei Viertel der Höhe, in °F etwa ein
Drittel, in K 4 %. Die Null hat nichts gebracht, denn niemand misst eine Linie vom Fuß ihrer Achse aus.
Balken auf einer Achse, die zu den Daten passt, gehen in die andere Richtung schief. Der Juli-Balken ist
dann in jeder Einheit 2,51-mal so hoch wie der April-Balken, eine Zahl, die davon abhängt, wohin der
Rand der Achse den Fuß zufällig gesetzt hat. Für Anzahlen und Massen, bei denen null wirklich „nichts“
heißt, sind Balken ab null richtig: Darum geht es im Modul _Warum Balken bei null beginnen_ in Kapitel 2.

## Die Bibliothek zeichnet es

Zuerst die Zahlen. Die Monatsmittel kommen aus einem `groupby` über den Monat
von `date` (<DocLink lib="pandas" api="Series.dt.month" />), und drei Spalten rechnen sie in °F und K
um. Die letzten zwei Zeilen teilen und subtrahieren Juli und April in jeder Einheit.

<PythonPanel code={examples.numbers} />

Das Verhältnis ändert sich mit der Einheit: 2,0, 1,3, 1,03. Der Unterschied ist in °C und K derselbe,
7,6 (ein Kelvin ist ein Grad Celsius), und in °F das 1,8-Fache davon.

Jetzt dieselben zwölf Mittelwerte dreimal, jeweils mit der y-Achse, die matplotlib dafür wählt: eine
Linie mit <DocLink lib="matplotlib" api="axes.Axes.plot" />, eine Fläche
mit <DocLink lib="matplotlib" api="axes.Axes.fill_between" /> und Balken
mit <DocLink lib="matplotlib" api="axes.Axes.bar" />.

<PythonPanel code={examples.marks} />

matplotlib passt die Achse der Linie an die Daten an, von 2,59 bis 15,88 °C (mit seinem Rand von 5 %
oben und unten). Die Balken lässt es genau bei 0 beginnen, weil ein Balken an seinem Fuß „klebt“.
`fill_between` füllt auch bis 0, klebt aber nicht, deshalb bekommt seine Achse den Rand auch unter 0
und reicht von −0,76 bis 16,03 °C.

Hier ist das ehrliche Diagramm in vier Bibliotheken: die Mittelwerte als Linie, auf einer Achse, die zu
den Daten passt. matplotlib, seaborns <DocLink lib="seaborn" api="lineplot" /> und
plotlys <DocLink lib="plotly" api="express.line" /> passen die Achse von selbst an. Altair muss man es
sagen. Vega-Lite nimmt die Null in jede quantitative x- oder y-Skala auf, auch bei Linien,
also lässt `scale=alt.Scale(zero=False)` (<DocLink lib="altair" api="core/Scale" />) die Achse von 3
bis 16 °C laufen. `sort=None` hält die Monate in der Reihenfolge der Daten (Altair würde sie
alphabetisch sortieren).

<LibraryPanels code={examples.libraries} />

<TryThis>

- Wähl in der Lektion die Linie und „passend zu den Daten“ und klick dann °C, °F und K durch. Nur die
  Beschriftung der Achse ändert sich. Mach dasselbe mit den Balken ab null: 2,00, 1,30, 1,03.
- Füg im zweiten Python-Feld `temps = temps + 273.15` vor `fig, ...` ein. Die Linie sieht aus wie
  vorher, auf einer Achse von 275,74 bis 289,03. Die Balken reichen jetzt von 0 bis 302,84 K, und alle
  zwölf Monate sehen gleich aus.
- Entfern im Altair-Feld `, scale=alt.Scale(zero=False)`. Die Achse reicht jetzt von 0 bis 16 °C, und
  die Linie sitzt in den oberen vier Fünfteln des Diagramms.

</TryThis>

**Fazit:** Eine Höhe braucht eine Null, die „nichts“ bedeutet. Balken und Flächen bekommen eine Achse
ab dieser Null, oder sie sind die falsche Marke. Linien und Punkte liest du an ihrer Position, also
passt ihre Achse zu den Daten, mit einer Beschriftung, die sagt, wo sie beginnt. Wenn „doppelt so viel“
keinen Sinn hat, wie bei der Temperatur, zeig den Unterschied.
