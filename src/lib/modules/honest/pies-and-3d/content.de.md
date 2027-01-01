<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Eine Torte zeigt jeden Teil eines Ganzen als Winkel, und Winkel lassen sich schlecht vergleichen
(`perception/encoding-ranking`): Zwei Stücke mit 24 und 22 % sehen gleich aus. Eine 3D-Torte macht es
schlimmer, und zwar nicht zufällig. Kipp die Scheibe von dir weg, und jeder Winkel wird gestaucht:
Stücke vorne und hinten gehen auf, Stücke an den Seiten werden schmaler. Gib der Scheibe einen Rand,
und nur die Stücke vorne zeigen ihn, bekommen also zusätzliche Farbe. Wie groß ein Stück dann
aussieht, hängt davon ab, wo es liegt, und das entscheidet, wer die Torte dreht.

## Du bist dran: Gebüsch oder Schilf?

Die zwölf Netze der Station stehen in vier Lebensräumen, je drei Netze. Die Torte teilt die 4.499
Fänge nach dem Lebensraum des Netzes auf. Beantworte die Frage zuerst an der 3D-Torte, dann dreh sie,
mach sie flach und sieh dir die Balken an.

<Lesson />

Die Gebüschnetze haben 1.060 Vögel gefangen (23,6 %), die Schilfnetze 994 (22,1 %), 66 weniger. In der
3D-Torte, wie sie anfängt, auf 240° gedreht, bekommt Schilf 30,9 % der Farbe und Gebüsch 20,9 %. Das
Schilfstück liegt vorne und zeigt seinen Rand, das Gebüschstück liegt hinten. Dreh die Torte einmal
ganz herum, und der Anteil von Gebüsch an der Farbe reicht von 18,5 bis 33 %, der von Schilf von 17,3
bis 31,1 %. Bei 139 der 360 Schritte von einem Grad wirkt Schilf größer. Garten, fast die Hälfte
aller Vögel, reicht von 35,7 bis 57,1 %. Die Winkel, wie sie gezeichnet sind, schwanken genauso: die
von Gebüsch von 13,6 bis 34,1 %.

Nur die Oberseiten behalten die wahren Anteile, weil das Kippen jede um denselben Faktor schrumpft.
Aber niemand misst die Fläche eines Ellipsenstücks. Du vergleichst Winkel und Farbe, und beide
stimmen nicht. Die 3D-Torte hilft also nicht nur nicht: Sie zeigt die Zahlen falsch, um einen Betrag,
der von der Ansicht abhängt.

Die flache Torte ist in diesem Sinn ehrlich und trotzdem schwach. Die vier Anteile lassen sich nur
mit den daraufgeschriebenen Prozenten ablesen, und eine Torte, auf der die Zahlen stehen müssen, ist
eine Tabelle mit einem Bild drumherum. Sortierte Balken stellen die Anteile auf eine gemeinsame
Skala. Der Gebüschbalken ist von jeder Seite länger als der Schilfbalken, und Balken funktionieren
auch noch mit zwölf Netzen oder 25 Arten, wo eine Torte in Splitter zerfällt.

Eins verdeckt die Torte noch, und die Balken beheben es auch nicht: Das sind rohe Zählungen. Die
Schilfnetze standen 165 Tage offen, die anderen 240 (`honest/normalise-first`). Ein Anteil an den
Fängen sagt, wo die Vögel gefangen wurden, nicht, wo die Netze am besten gearbeitet haben.

## Die Bibliothek zeichnet es

Zuerst die Zahlen. `merge` gibt jedem Fang den Lebensraum seines Netzes, und `value_counts` zählt
sie, die größte Zahl zuerst:

<PythonPanel code={examples.numbers} />

Dieselben Zahlen als Torte von matplotlib, so wie sie kommt.
Die Funktion <DocLink lib="matplotlib" api="axes.Axes.pie" /> beginnt das erste Stück bei 3 Uhr und
geht gegen den Uhrzeigersinn, also füllt Garten die obere Hälfte, und `autopct` schreibt jeden Anteil
auf sein Stück.

<PythonPanel code={examples.pie} />

Das ehrliche Diagramm in vier Bibliotheken: waagerechte Balken in der Reihenfolge von
`value_counts`, der größte oben, jeder mit seinem Anteil am Ende. matplotlibs `barh` zeichnet den
ersten Balken unten, also dreht `invert_yaxis()` die Reihenfolge um. seaborn nimmt sie aus den
Daten, plotly aus `category_orders`, und Altair behält sie mit `sort=None`. Die Beschriftungen kommen
von <DocLink lib="matplotlib" api="axes.Axes.bar_label" />, plotlys `text=` und einer Textebene in
Altair.

<LibraryPanels code={examples.libraries} />

<TryThis>

- Stell in der Lektion die Torte auf „3D, steiler“ und dreh sie, bis das Dünenstück vorne liegt.
  Düne, 8,8 % der Vögel, bekommt bei 195° bis zu 14,8 % der Farbe.
- Füg im Torten-Panel `startangle=90, counterclock=False` nach `autopct="%.1f %%"` ein. Jetzt
  beginnt die Torte bei 12 Uhr und läuft im Uhrzeigersinn, wie plotly und Altair eine zeichnen. Die
  Anteile bleiben gleich, und die Mühe, Gebüsch von Schilf zu unterscheiden, auch.
- Lösch im matplotlib-Panel der vier `ax.invert_yaxis()`. Düne rückt nach oben: barh zeichnet den
  ersten Wert unten.

</TryThis>

**Fazit:** Eine 3D-Torte zeichnet das Stück vorne größer und die Stücke an den Seiten kleiner, und
wer sie dreht, entscheidet, welches welches ist. Nimm eine flache Torte nur für zwei oder drei Teile,
die sich stark unterscheiden. Für alles, was näher beieinanderliegt, nimm sortierte Balken mit den
Zahlen daran.
