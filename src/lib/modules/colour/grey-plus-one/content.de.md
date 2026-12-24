<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Ein Diagramm mit zwölf Linien in zwölf Farben lässt dich die Arbeit machen: die Farbe in der Legende
suchen, die Linie suchen, und das für jede Linie, die du lesen willst. Farbe springt nur ins Auge,
wenn sie selten ist (siehe [Was auf einen Blick heraussticht](../../perception/preattentive/)): Einen
roten Vogel unter grauen findest du sofort, eine Farbe unter zwölf nicht.

**Grau plus eins** dreht das um. Jede Linie wird grau gezeichnet, als Kontext, und nur die eine, um
die es im Diagramm geht, bekommt eine Farbe. Welche das ist, entscheidet die Frage. Der Titel sagt,
was sie zeigt, und eine Beschriftung an der Linie sagt, welche es ist, also kann die Legende weg.

## Du bist dran: zwölf Netze, eine Geschichte

Das Diagramm zeigt, wie viele Vögel jedes der 12 Japannetze von Skerryholm pro Monat gefangen hat.
Die drei Schilfnetze N07–N09 stehen nur von April bis September im Schilf. Fang mit einer Farbe pro
Netz an, so wie matplotlib es zeichnet, und versuch, N08 zu finden. Schalte dann auf Grau plus eins
und wähl andere Netze.

<Lesson />

In den Standardfarben ist N08 schwer zu finden, und zwar aus einem unerwarteten Grund: Es ist das
achte Netz, und die achte Farbe der Palette „tab10“ von matplotlib ist Grau. Ausgerechnet das Netz
mit der Geschichte schieben die Standardfarben in den Hintergrund. Außerdem hat tab10 nur zehn
Farben, also bekommt N11 das Blau von N01 und N12 das Orange von N02: Diese Linien kann die Legende
gar nicht auseinanderhalten.

In Grau plus eins siehst du auf einen Blick, dass N08 von Mai bis August die oberste Linie ist,
obwohl der Oktober das ganze Diagramm beherrscht, in dem jedes der drei Gartennetze mehr als 200
Vögel fängt. Drei Dinge heben die eine Linie hervor, und nur eines davon ist Farbe: Sie ist breiter,
sie wird zuletzt gezeichnet (über den grauen Linien, die sie kreuzt), und sie trägt ihren Namen an
ihrem Ende. Mit allen dreien funktioniert sie auch in Grau und für alle, die Farben anders sehen
(siehe [Farbsehschwäche](../colour-vision-deficiency/)).

## Die Bibliothek zeichnet es

Der Code zählt die Vögel pro Monat und Netz und macht aus dem Ergebnis eine Tabelle mit einer Spalte
pro Netz (<DocLink lib="pandas" api="Series.unstack" />; die geschlossenen Monate eines Schilfnetzes
bleiben leer, also hat seine Linie Lücken, statt auf 0 zu fallen). Die linken Axes zeichnen jedes
Netz in den Standardfarben von matplotlib. Die rechten zeichnen zuerst die grauen Linien, dann N08
mit `linewidth=2.5`, und <DocLink lib="matplotlib" api="axes.Axes.annotate" /> schreibt seinen
Namen ein paar Punkte rechts neben seinen letzten Monat
(<DocLink lib="pandas" api="Series.last_valid_index" />).

<PythonPanel code={examples.greyPlusOne} />

Jede Bibliothek hat ihr eigenes Idiom für Grau plus eins, aber das Rezept ist dasselbe: die anderen
Linien grau zeichnen, dann die eine farbig, zuletzt. matplotlib geht in einer Schleife durch die
Gruppen. seaborn zeichnet die grauen Linien in einem Aufruf mit `units=` und `estimator=None` (eine
Linie pro Netz, nicht gemittelt; siehe <DocLink lib="seaborn" api="lineplot" />), dann N08 in einem
zweiten Aufruf auf denselben Axes. plotly express zeichnet die grauen Linien mit `line_group=` (eine
Linie pro Netz, alle in einer Farbe), dann legt
die Methode <DocLink lib="plotly" api="graph_objects.Figure#add_scatter" /> N08 obendrauf. Altair legt zwei
gefilterte Kopien eines Diagramms übereinander (siehe <DocLink lib="altair" guide="transform/filter" />
und <DocLink lib="altair" guide="compound_charts" />): `detail=` hält eine Linie pro Netz, ohne jeder eine eigene Farbe zu geben.

<LibraryPanels code={examples.libraries} />

<TryThis>

- Lass in der Lektion „Eine pro Netz“ stehen und wähl N11, dann N12. Welche Linien teilen sich ihre
  Farben?
- Schalte in der Lektion auf Grau plus eins und klick dich durch die Netze. Welches Netz ist in den
  meisten Monaten die oberste Linie, und welche kommen nie unter die ersten fünf?
- Setz im ersten Python-Panel `highlight = "N01"`. Das Diagramm hebt jetzt das Gartennetz hervor,
  aber der Titel sagt immer noch Mai bis August. N01 ist im März, April und von September bis
  November die oberste Linie: Schreib den Titel so um, dass er sagt, was das Diagramm jetzt zeigt.
- Lösch im seaborn-Panel `units="net_id", estimator=None` aus dem ersten Aufruf. seaborn mittelt die
  elf grauen Netze jetzt Monat für Monat zu einer einzigen Linie mit einem 95-%-Konfidenzband: eine
  Zusammenfassung, nicht mehr der Kontext aus elf Linien.
- Lösch im Altair-Panel die Zeile `detail="net_id:N",`. Ohne sie zählt Altair alle elf grauen Netze
  zusammen: eine graue Linie ihrer Summe, weit über N08.

</TryThis>

**Fazit:** Wenn ein Diagramm eine Geschichte hat, zeichne alles andere grau und gib der einen Linie
eine Farbe, mehr Breite, die oberste Ebene und ihren Namen an der Linie. Welche Linie das ist,
entscheidet deine Frage, und der Titel sollte sagen, was sie zeigt.
