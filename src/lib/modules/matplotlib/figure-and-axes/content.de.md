<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Jedes matplotlib-Diagramm, und jedes seaborn-Diagramm (seaborn zeichnet mit matplotlib), besteht aus
denselben Objekten. Die **Figure** ist die Seite: Sie hat eine Größe in Zoll (inch) und eine
Auflösung in Punkten pro Zoll (dpi). Die **Axes** ist ein Diagramm auf dieser Seite: ein Rechteck
mit einer x- und einer y-Achse, die Daten darin gezeichnet, ein Titel darüber. Eine Figure kann eine
Axes enthalten oder viele. Achte auf den Namen: Eine Axes ist ein Diagramm, und ihre beiden Achsen
sind `ax.xaxis` und `ax.yaxis`.

Alles, was du im Bild siehst, ist ein **Artist**: die Figure, die Axes, jede Achse mit ihren Ticks
und Beschriftungen, die vier Linien um das Diagramm (die **Spines**), jede Datenlinie, die Legende,
jedes Stück Text. Jeder Artist ist ein Python-Objekt, das du von `fig` oder `ax` aus erreichst,
liest und änderst. Die matplotlib-Anleitungen zeigen die Teile in einem Bild
(<DocLink lib="matplotlib" guide="gallery/showcase/anatomy" />, und der Abschnitt "Parts of a
Figure" im <DocLink lib="matplotlib" guide="users/explain/quick_start" />).

In einer Figure sind drei Einheiten im Spiel, und wer weiß, welcher Teil welche nutzt, versteht die
meisten Überraschungen beim Layout:

- **Anteile der Figure:** wo die Axes sitzt. Standardmäßig beginnt sie 12,5 % vom linken und 11 %
  vom unteren Rand und füllt 77,5 % der Breite und 77 % der Höhe.
- **Punkte** (1/72 Zoll): Text, Tick-Längen, Linienbreiten, die Legende. Text hat 10 pt, der Titel
  12 pt, egal wie groß die Figure ist.
- **Pixel:** erst ganz am Ende, wenn aus der Figure ein Bild wird: Zoll × dpi.

## Du bist dran: eine Figure, drei Einheiten

Die Figure zeigt die Fänge pro Monat der drei Zugstrategien (wie im Modul zu Facetten). Die Skizze
ist maßstabsgetreu: Eine breitere Figure ist eine breitere Skizze. Ändere Breite und Höhe der Figure,
ändere die dpi, und wähle einen Teil, um zu sehen, wie er in Python heißt.

<Lesson />

- **Der Standard, 6,4 × 4,8 in bei 100 dpi:** 640 × 480 Pixel. Die Axes misst 4,96 × 3,70 in. Die
  Ticks: 9 auf x, 8 auf y. Die Legende nimmt 7 % der Axes ein.
- **Ändere die dpi:** In der Skizze bewegt sich nichts. Die Figure hat dieselbe Größe in Zoll und
  der Text dieselbe Größe in Punkten, also bleibt das Bild gleich, mit mehr oder weniger Pixeln. Bei
  100 dpi ist 10-pt-Text 13,9 Pixel hoch, bei 200 dpi doppelt so hoch.
- **Mach die Figure kleiner:** Die Axes schrumpft mit, denn sie ist ein Anteil der Figure. Der Text
  nicht, denn er ist in Punkten angegeben. matplotlib setzt auf eine kürzere Achse weniger Ticks, so
  viele, wie ihre Beschriftungen Platz haben: Bei 3,2 × 2,4 in sind es 4 auf x und 6 auf y, und die
  Legende bedeckt jetzt 29 % der Axes.
- **Schmaler als 5,2 in, niedriger als 4,0 in:** Auch die Ränder sind Anteile, und sie werden
  schmaler als der Text, der hineinpassen muss. Vom linken Rand der Axes bis zum linken Rand der
  y-Beschriftung sind es 46 pt (Tick, Tick-Beschriftungen, die Beschriftung), und 12,5 % einer 5,14 in
  breiten Figure sind genau das. Darunter liegt die y-Beschriftung zum Teil außerhalb der Figure und
  wird beim Speichern abgeschnitten. Die x-Beschriftung tut dasselbe unter 3,91 in. Abhilfe schafft
  ein Layout, das den Text ausmisst: das Modul zu Subplots und Layout.

## Die Bibliothek zeichnet es

Das Snippet baut dieselbe Figure, mit matplotlibs Standardwerten ausgeschrieben:
`figsize=(6.4, 4.8), dpi=100` in <DocLink lib="matplotlib" api="pyplot.subplots" />. Ein Aufruf
von <DocLink lib="matplotlib" api="axes.Axes.plot" /> pro Strategie zeichnet eine Linie, und der Text
kommt von <DocLink lib="matplotlib" api="axes.Axes.set_title" />, <DocLink lib="matplotlib" api="axes.Axes.set_xlabel" />,
sowie von <DocLink lib="matplotlib" api="axes.Axes.set_ylabel" /> und <DocLink lib="matplotlib" api="axes.Axes.legend" />. Danach fragt das Snippet die Objekte,
was sie sind. Der Aufruf <DocLink lib="matplotlib" api="figure.Figure.draw_without_rendering" />
setzt zuerst den Text, denn erst dann kennt jeder Artist seine Größe.

<PythonPanel code={examples.anatomy} />

Die Ausgabe:

- Die Größe aus <DocLink lib="matplotlib" api="figure.Figure.get_size_inches" /> und `fig.dpi`:
  6,4 × 4,8 in bei 100 dpi, 640 × 480 px.
- Der Platz aus <DocLink lib="matplotlib" api="axes.Axes.get_position" />: die Axes in Anteilen der
  Figure, 0,125, 0,110, 0,775, 0,770.
- Die Artists in der Axes, aus <DocLink lib="matplotlib" api="axes.Axes.get_children" />. Drei
  `Line2D` (eine pro `plot`-Aufruf, auch in `ax.lines`), vier `Spine`, `XAxis` und `YAxis`, die
  `Legend` und ein `Rectangle`: der Hintergrund der Axes, `ax.patch`. Die drei `Text`-Artists sind
  drei Plätze für Titel: `ax.title` in der Mitte und je einer links und rechts, beide leer
  (`set_title` nimmt `loc="left"` oder `"right"`).
- Die Ticks aus <DocLink lib="matplotlib" api="axes.Axes.get_xticks" />, die innerhalb
  der Grenzen aus <DocLink lib="matplotlib" api="axes.Axes.get_xlim" /> liegen: die 9 aus der Übung.
- Ob die y-Beschriftung innerhalb der Figure liegt: Ihr Kasten in Pixeln kommt
  aus <DocLink lib="matplotlib" api="artist.Artist.get_window_extent" />, und sein linker Rand
  (`x0`) liegt auf oder rechts vom linken Rand der Figure, 0.

Das Bild im Panel ist nicht 640 × 480 Pixel groß. Das Panel speichert jede Figure mit 110 dpi und
schneidet sie auf das Gezeichnete zu (`bbox_inches="tight"`): Der weiße Rand fällt weg, und eine
Beschriftung jenseits des Rands wird nicht abgeschnitten, weil das Bild wächst, bis sie hineinpasst.
Das Modul zum Speichern sieht sich beides an. Mehr zu den beiden Objekten
steht in <DocLink lib="matplotlib" guide="users/explain/figure/figure_intro" />
und <DocLink lib="matplotlib" guide="users/explain/artists/artist_intro" />.

<TryThis>

- Ändere die Größe zu `figsize=(3.2, 2.4)`. Die Ausgabe nennt 320 × 240 px, für die Axes dieselben
  Anteile, 4 x-Ticks (4, 6, 8, 10) und `False` für die y-Beschriftung: Ihr linker Rand liegt jenseits
  des linken Rands der Figure. Das Panel zeigt die Beschriftung trotzdem, weil es auf das Gezeichnete
  zuschneidet. Ein einfaches `savefig` würde sie abschneiden.
- Ändere `dpi=100` zu `dpi=200`. Die Pixel verdoppeln sich auf 1280 × 960, die Anteile der Axes und
  die Ticks bleiben gleich, ebenso die y-Beschriftung: innerhalb. Das Bild im Panel ändert sich gar
  nicht, denn das Panel speichert mit seinen eigenen 110 dpi.
- Blende zwei Spines aus: Füge vor der Zeile mit `draw_without_rendering` die Zeile
  `ax.spines[["top", "right"]].set_visible(False)` ein
  (siehe <DocLink lib="matplotlib" api="artist.Artist.set_visible" />
  und <DocLink lib="matplotlib" guide="gallery/spines/spines" />). Die Linien oben und rechts
  verschwinden aus dem Bild, aber die Ausgabe zählt weiter vier `Spine`. Ein ausgeblendeter Artist
  ist immer noch da.

</TryThis>

**Fazit:** Eine matplotlib-Figure ist ein Baum aus Objekten: Die Figure enthält Axes, jede Axes ihre
Achsen, Spines, Linien, Texte und Legende, und jedes davon ist ein Artist, den du erreichen und
ändern kannst. Die Axes wird in Anteilen der Figure platziert, der Text in Punkten bemessen, und
Pixel gibt es erst beim Speichern: Eine kleinere Figure behält also ihre Textgröße und verliert Platz,
und mehr dpi geben mehr Pixel für dasselbe Bild.
