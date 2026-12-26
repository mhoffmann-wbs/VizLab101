<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Eine Figure verlässt matplotlib als Datei: <DocLink lib="matplotlib" api="figure.Figure.savefig" />
schreibt sie, und die Endung der Datei wählt das Format. Ein **PNG** ist ein Raster aus Pixeln, so
vielen wie die Größe der Figure in Zoll mal die **dpi** (dots per inch), mit denen du speicherst. Ein
**SVG** oder **PDF** ist eine **Vektordatei**: Linien und Buchstaben als Formen gespeichert, scharf in
jeder Größe, deshalb ändert die dpi-Zahl an ihnen nichts.

Die Figure, die du siehst, und die Datei, die du speicherst, sind zwei Darstellungen, und sie können
sich unterscheiden. Dieses Panel zeichnet jede Figure mit `bbox_inches="tight"`, wie Jupyter: Es
schneidet auf alles zu, was gezeichnet wurde, auch über den Rand der Figure hinaus. `savefig` tut das
nicht, außer du verlangst es. Was du außerhalb der Figure platziert hast, etwa eine Legende rechts der
Axes, ist auf dem Bildschirm, aber nicht in der Datei.

## Du bist dran: die Figure der Saison speichern

Der Jahresbericht der Vogelwarte will die Fänge pro Monat der drei Strategien als Datei, 6,4 × 3,6 in,
mit der Legende rechts der Axes, damit sie keine Linie verdeckt. Speicher sie auf drei Arten, mit vier
dpi-Werten, in drei Formaten. Die gestrichelte Linie ist der Rand der Datei, und alles außerhalb ist
abgeblendet: Es ist nicht in der Datei. Das Quadrat auf der Linie short-distance ist der Viertelzoll,
den die Lupe zeigt.

<Lesson />

- **Wie sie ist:** Die Datei ist die Figure, 6,4 × 3,6 in, 640 × 360 px bei 100 dpi. Die Legende
  beginnt bei 5,93 in und endet bei 7,42 in, und die Datei endet bei 6,4. Ein Drittel der Legende
  schafft es hinein: ihr Rahmen und die drei Linienmuster, aber kein lesbarer Name. Das Panel über der
  Datei zeigt die ganze Legende, weil es „tight“ zuschneidet.
- **`bbox_inches="tight"`:** `savefig` misst alles Gezeichnete, legt auf jeder Seite `pad_inches`
  (0,1 in) dazu und speichert diesen Kasten: 7,47 × 3,43 in, 746 × 343 px. Die Legende ist ganz, aber
  die Datei ist breiter und niedriger als die figsize, die du gesetzt hast, und die Schrift darin wird
  kleiner als geplant, sobald die Datei auf die 6,4 in breite Spalte skaliert wird.
- **`layout="constrained"`:** Die Figure macht selbst Platz für die Legende, bevor irgendetwas
  gespeichert wird. Die Axes schrumpft von 4,96 auf 4,03 in Breite, die Legende endet bei 6,36 in, und
  die Datei ist 6,4 × 3,6 in, wie verlangt. Der Guide <DocLink lib="matplotlib" guide="users/explain/axes/constrainedlayout_guide" />
  zeigt, wofür es sonst noch Platz macht.

Die dpi-Zahl ändert nur die Pixel. Schrift und Linien sind in Punkt (1/72 in) bemessen, also ist die
1,5-pt-Linie bei 72 dpi 1,5 px breit und bei 300 dpi 6,25 px: dasselbe Bild auf einem feineren Raster,
in einer größeren Datei (etwa 21 KB bei 72 dpi, 118 KB bei 300; das matplotlib im Browser schreibt
seine PNGs bis zu einem Sechstel größer). Ein SVG oder PDF hat kein Raster: Es
ist 460,8 × 259,2 Punkt groß, 72 pro Zoll, bei jedem dpi-Wert.

## Die Bibliothek zeichnet es

Die Figure, so gespeichert, wie sie ist, und was matplotlib dir über die Datei sagen kann.
Sein <DocLink lib="matplotlib" api="pyplot.imread" /> liest das PNG als Array aus Zeilen × Spalten × 4
(Rot, Grün, Blau, Alpha) zurück. Den Kasten der Legende
liefern <DocLink lib="matplotlib" api="axes.Axes.get_legend" />
und <DocLink lib="matplotlib" api="artist.Artist.get_window_extent" /> in Pixeln bei den 100 dpi der
Figure, und <DocLink lib="matplotlib" api="figure.Figure.get_tightbbox" /> gibt den Kasten um alles
Gezeichnete in Zoll: den, den `bbox_inches="tight"` speichert. Unter der Figure zeigt das Panel
`captures.png` so, wie die Datei auf der Platte liegt.

<PythonPanel code={examples.sizes} />

640 × 360 px, also 6,4 × 3,6 in bei 100 dpi. Die Legende reicht von 593 bis 742 px, über die letzte
Spalte der Datei bei 640 hinaus, und alles Gezeichnete reicht bis 7,42 in. Die Figure oben zeigt die
ganze Legende, die Datei darunter nicht.

`fig.savefig` speichert die Figure, die du nennst. <DocLink lib="matplotlib" api="pyplot.savefig" />
speichert die aktuelle Figure von pyplot, und nachdem die Figure geschlossen ist, gibt es keine, also
legt pyplot eine neue, leere an und speichert die. Geschlossen wird eine Figure in einem Skript, wenn
du das Fenster schließt, das `plt.show()` geöffnet hat, und in Jupyter am Ende der Zelle. Das Skript
unten schließt die Figure mit <DocLink lib="matplotlib" api="pyplot.close" /> und speichert dann auf
beide Arten.

<PythonPanel code={examples.closed} />

`pyplot.png` ist 640 × 480 px groß, die figsize, die matplotlib von Haus aus nimmt, und sein dunkelstes
Pixel ist weiß (1.00): eine leere Figure. `fig.png` hat das Diagramm. Die leere Figure erscheint auch im
Panel: pyplot hat sie angelegt.

<TryThis>

- Ergänz im ersten Skript `bbox_inches="tight"` bei `fig.savefig`. Die Datei ist jetzt 746 × 343 px
  groß. Ergänz zusätzlich `pad_inches=0`: 726 × 323 px, bis an das äußerste gezeichnete Pixel
  zugeschnitten.
- Speicher stattdessen mit `dpi=300`: 1920 × 1080 px. Die zweite Zeile sagt weiter 100 dpi: Die dpi,
  die du `savefig` gibst, gelten für die Datei, die Figure behält ihre eigenen.
- Ergänz `transparent=True` bei `fig.savefig` und am Ende `print(plt.imread("captures.png")[0, 0])`.
  Das Eckpixel ist `[1. 1. 1. 0.]`: weiß, aber mit Alpha 0, also lässt der Hintergrund der Figure (und
  der Axes) durch, was darunter liegt, etwa die Farbe einer Folie.

</TryThis>

**Fazit:** Das Panel und Jupyter schneiden jede Figure „tight“ zu, aber `savefig` speichert die Figure
in ihrer eigenen Größe, außer du sagst etwas anderes. Mach Platz für das, was außerhalb der Axes sitzt,
mit `layout="constrained"`, dann behält die Datei die geplante Größe, oder schneide mit
`bbox_inches="tight"` zu und nimm eine andere Größe in Kauf. Speicher mit `fig.savefig`, nicht mit
`plt.savefig`, und vor `plt.show()`. Nimm PNG mit bekannter dpi-Zahl für Bildschirm und Folien, SVG
oder PDF, wo das Bild in jeder Größe scharf bleiben muss, und öffne die Datei, die du geschrieben hast,
bevor du sie verschickst.
