<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Bisher hatte jedes Diagramm ein Mark. Eine **Ebene** (Layer) ist ein zweites im selben Diagramm: die
Punkte und eine Linie durch sie, Balken und eine Linie für ihr Ziel, eine Punktwolke und ihr
Mittelwert. Jede Ebene ist ein Diagramm für sich (Daten, Mark, Kodierungen, Statistik), und die
Ebenen liegen wie durchsichtige Folien übereinander, die erste ganz unten. Gemeinsam haben die
Folien ihre Skalen. Die x-Achse und die y-Achse müssen jede Ebene fassen, also kann eine neue Ebene
verändern, wie alle anderen aussehen.

In Altair baust du jede Ebene als Diagramm und stapelst sie mit `+`: `points + line`. Meist gehen
die Ebenen von einem Basisdiagramm aus, das die Daten und die Kodierungen hält, und jede Ebene fügt
ihr Mark und ihre Statistik hinzu. Die Reihenfolge der Summe ist die Zeichenreihenfolge: Das rechte
Diagramm liegt oben.

## Du bist dran: die Linie und die Punkte

Das letzte Modul hat die angepasste Gerade der Wintergoldhähnchen allein im Diagramm gelassen, wo sie
steil wirkte. Hier sind die 421 Wintergoldhähnchen wieder, Masse gegen die Tageszeit. Zeichne die
Punkte, die Linie oder beides, und wähle bei beidem, was oben liegt.

<Lesson />

- **Punkte:** 421 Punkte von 4,8 bis 7,1 g. Der Anstieg über den Tag steckt darin, aber er ist
  klein neben der Streuung der Vögel.
- **Linie:** die Gerade der kleinsten Quadrate von 5,67 g beim ersten Vogel (3:50) bis 6,25 g beim
  letzten (16:31), sie steigt also um 0,58 g. Allein reicht ihre y-Achse von 5,65 bis 6,3 g, und
  diese 0,58 g füllen 89 % der Höhe.
- **Beide, Linie oben:** Die zwei Ebenen teilen sich eine y-Achse, und die muss die Punkte fassen:
  4,8 bis 7,2 g. Dieselbe Linie steigt jetzt um 24 % der Höhe. An der Linie hat sich nichts geändert,
  nur an der Skala, die sie teilt. Jetzt siehst du den Trend und wie weit jeder Vogel von ihm liegt.
- **Beide, Punkte oben:** dieselben zwei Ebenen in der anderen Reihenfolge. In den Morgenstunden, in
  denen die meisten Vögel gefangen wurden, verdecken die Punkte die Linie. Eine Zusammenfassung gehört
  meist über die Daten, die sie zusammenfasst, und in eine eigene Farbe (hier Rot), damit sie sichtbar
  bleibt.

## Die Bibliothek zeichnet es

In matplotlib fügt jeder Aufruf, der in dasselbe Axes zeichnet, eine Ebene hinzu. Aber die
Reihenfolge der Aufrufe ist nicht die Zeichenreihenfolge. matplotlib zeichnet die Artists eines Axes
nach ihrer **zorder**: Eine Linie hat 2, die Punkte eines Scatter 1. Die Aufrufreihenfolge entscheidet
nur bei gleicher zorder. Das Snippet zeichnet zuerst die Linie und dann die Punkte, zweimal: einmal
so, einmal mit `zorder=3` am Scatter
(siehe <DocLink lib="matplotlib" api="artist.Artist.get_zorder" /> und das
Beispiel <DocLink lib="matplotlib" guide="gallery/misc/zorder_demo" />).

<PythonPanel code={examples.zorder} />

Die Ausgabe listet für jedes Axes die Linie und die Punkte mit ihrer zorder. Links kommen die Punkte
zuletzt und liegen trotzdem unter der dicken roten Linie: `('Line2D', 2), ('PathCollection', 1)`.
Rechts haben die Punkte zorder 3 und verdecken sie.

Hier ist die Linie über den Punkten in drei Bibliotheken. matplotlib ergänzt
ein <DocLink lib="matplotlib" api="axes.Axes.scatter" /> um
ein <DocLink lib="matplotlib" api="axes.Axes.plot" />. seaborn zeichnet beide Ebenen mit einem
Aufruf, <DocLink lib="seaborn" api="regplot" />, das die Punkte zeichnet und die Gerade anpasst;
`line_kws` gestaltet die Linie. Altair stapelt ein Punkt- und ein Liniendiagramm
(siehe <DocLink lib="altair" guide="compound_charts" /> und <DocLink lib="altair" guide="transform/regression" />).
plotly fehlt hier: plotly express passt eine Gerade nur als `trendline` eines Scatter an, und das
braucht statsmodels, das der Browser nicht lädt. In plotly ist eine Ebene ein Trace: Du fügst einer
Abbildung mit `fig.add_scatter` einen hinzu.

<LibraryPanels code={examples.libraries} start="altair" />

<TryThis>

- Ändere im zorder-Snippet `zorder=3` in `zorder=2`. Jetzt haben Linie und Punkte dieselbe zorder,
  also entscheidet die Reihenfolge der Aufrufe: Der Scatter kam zuletzt und liegt oben.
- Lösche im seaborn-Panel `ci=None, `. `regplot` fügt zwischen Punkten und Linie eine dritte Ebene
  ein: ein Band für das 95-%-Konfidenzintervall der Linie, per Bootstrap berechnet.
- Wähle in der Lektion „beide“ und führe den Altair-Code aus. Ändere die letzte Zeile in
  `(points + line).resolve_scale(y="independent")` (siehe <DocLink lib="altair" guide="scale_resolve" />).
  Jede Ebene bekommt ihre eigene y-Skala. Die der Linie reicht wieder von 5,65 bis 6,3 g, auf einer
  zweiten Achse rechts, und die Linie wirkt wieder steil. Ein Diagramm mit zwei y-Achsen ist leicht
  falsch zu lesen: Das Kapitel über ehrliche Diagramme kommt darauf zurück.

</TryThis>

**Fazit:** Eine Ebene ist ein eigenes Diagramm, das auf ein anderes gestapelt wird, und alle Ebenen
teilen sich die Skalen. Kommen die Punkte zur angepassten Geraden hinzu, ändert sich, wie steil die
Linie wirkt, weil die Achse jetzt auch die Punkte fassen muss. Welche Ebene oben liegt, ist eine
Entscheidung: die Zusammenfassung über den Daten, in einer eigenen Farbe. In matplotlib ist diese
Entscheidung die zorder, nicht die Reihenfolge deiner Aufrufe.
