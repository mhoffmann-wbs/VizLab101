<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Alles in einem Diagramm will die Aufmerksamkeit deines Lesers: die Balken, aber auch der Rahmen, die
Gitterlinien, die Tick-Striche, die Legende, die Farben. Nur ein Teil davon trägt Daten. Edward Tufte nannte
den Rest _Nicht-Daten-Tinte_ und fragte bei jedem Teil: Was würde der Leser ohne es verlieren? Lautet die
Antwort „nichts“, nimm es heraus. Was übrig bleibt, liest sich leichter, und das Wichtige tritt hervor.

Entrümpeln ist kein Minimalismus um seiner selbst willen. Du behältst, was beim Lesen hilft: die Achse, die
den Maßstab gibt, die Beschriftungen, die die Balken benennen. Du nimmst weg, was sie wiederholt oder nichts
beiträgt.

## Du bist dran: sechs Dinge zum Entfernen

Das Diagramm zeigt die Fänge jedes der zwölf Netze im Jahr 2026, so wie matplotlib es zeichnet, wenn jeder
Balken mit eigenem `label` gezeichnet, ein Gitter eingeschaltet und eine Legende ergänzt wird. Entferne eins
nach dem anderen. Der Satz unter dem Diagramm sagt, was dieses Ding tat; die Tabelle zählt, was außer den
Balken übrig ist.

<Lesson />

Von 95 Elementen außer den Balken auf 26, von zehn Farben auf eine, und das Diagramm hat nichts verloren. Die
Legende hat nur die x-Achse wiederholt. Die zehn Farben deuteten Gruppen an, die es nicht gibt: N11 teilt das
Blau von N01, nicht weil die beiden Netze etwas gemeinsam hätten, sondern weil der Farbzyklus von matplotlib
zehn Farben hat und von vorn beginnt. Die senkrechten Gitterlinien liefen zwischen den Kategorien, wo es
nichts abzulesen gibt. Und bei zwölf Balken passen die Anzahlen auf die Balken, also kann die y-Achse gehen:
Dein Leser liest jede Zahl ab, statt sie zu schätzen.

## Die Bibliothek zeichnet es

Hier ist der überladene Anfang in matplotlib. Die Farben kommen daher, dass `ax.bar`
(<DocLink lib="matplotlib" api="axes.Axes.bar" />) einmal pro Netz aufgerufen wird: Jeder Aufruf nimmt die
nächste Farbe des Zyklus. Die Methode <DocLink lib="matplotlib" api="axes.Axes.grid" /> mit `True` zeichnet
Gitterlinien auf beiden Achsen, 12 senkrechte und 9 waagerechte (0 bis 800); ohne sie zeichnet matplotlib gar
kein Gitter (`axes.grid` ist `False`). Der Rahmen ist matplotlibs eigener: Eine Axes hat vier Spines, alle
sichtbar.

<PythonPanel code={examples.cluttered} />

Und das entrümpelte Diagramm in allen vier Bibliotheken. Jede Bibliothek startet mit anderen
Voreinstellungen, also braucht jede andere Schritte:

- **matplotlib**: <DocLink lib="matplotlib" api="axes.Axes.bar_label" /> schreibt die Anzahlen auf die
  Balken, und ein einziger Aufruf von `ax.bar` gibt eine Farbe. `ax.spines`
  (<DocLink lib="matplotlib" api="spines#Spine" />) enthält die vier Rahmenlinien; drei davon verschwinden mit
  `set_visible(False)`, ebenso die ganze y-Achse. `tick_params(length=0)` behält die Netznamen, aber nicht
  ihre Tick-Striche.
- **seaborn**: die Funktion <DocLink lib="seaborn" api="barplot" /> mit einer `color`, dann
  die Funktion <DocLink lib="seaborn" api="despine" />, die den oberen und rechten Spine entfernt (und mit
  `left=True` auch den linken). Der Rest sind dieselben matplotlib-Aufrufe auf der Axes, die sie zurückgibt.
- **plotly**: Die Standardvorlage zeichnet eine graublaue Zeichenfläche (`#E5ECF6`) mit weißen
  Gitterlinien. Die Vorlage `simple_white` zeichnet kein Gitter und eine schlichte Linie entlang jeder Achse.
  `text="count"` in <DocLink lib="plotly" api="express.bar" /> schreibt die Anzahlen auf die Balken, und
  `update_yaxes(visible=False)` blendet die y-Achse aus.
- **Altair**: Vega-Lite rahmt die Ansicht hellgrau ein (`#ddd`) und zeichnet ein Gitter nur auf der
  quantitativen Achse. `axis=None` auf y entfernt diese Achse mit ihrem Gitter, `configure_view(stroke=None)`
  den Rahmen. Die Anzahlen sind eine zweite Ebene, ein Text-Mark
  (<DocLink lib="altair" guide="marks/text" label="mark_text" />) über den Balken
  (<DocLink lib="altair" guide="compound_charts" />).

<LibraryPanels code={examples.libraries} />

Der Titel nennt jetzt die Aussage, wie im Modul davor: Entrümpeln und ein Titel mit Aussage gehören
zusammen. Sobald nichts anderes um Aufmerksamkeit konkurriert, sagt der Titel deinem Leser, wohin er
schauen soll.

<TryThis>

- Schreib im überladenen Code `ax.grid(True, axis="y")`: Die 12 senkrechten Linien verschwinden, die 9
  waagerechten bleiben. Wenn dein Leser Werte an der Achse ablesen muss, ist das das Gitter, das du behältst.
- Lösch im entrümpelten matplotlib-Code `color="#1f77b4"`. Nichts ändert sich: Ein Aufruf von `ax.bar`
  bekommt eine Farbe, die erste des Zyklus, und das ist dieses Blau. Die zehn Farben kamen von der Schleife,
  nicht von matplotlib.
- Lösch `template="simple_white"` im plotly-Code: Der graublaue Hintergrund mit seinem weißen Gitter kommt
  zurück.
- Lösch `.configure_view(stroke=None)` im Altair-Code und such den dünnen grauen Rahmen um die Balken.

</TryThis>

**Fazit:** Frag bei jedem Element eines Diagramms, was dein Leser ohne es verlieren würde. Entferne
Legenden, die eine Achse wiederholen, Farben, die nichts bedeuten, Rahmen und Gitter, an denen niemand etwas
abliest, und eine Achse, deren Zahlen auf den Marks stehen können. Dann sieht dein Leser zuerst die Daten und
den Titel.
