<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Eine sequenzielle Palette sollte so aussehen, wie sich die Zahlen verhalten: gleiche Schritte in den
Daten, gleiche Schritte in der Farbe. Eine Palette, die das schafft, ist **wahrnehmungsgleichmäßig**
(perceptually uniform). Das sicherste Signal für eine Reihenfolge ist für das Auge die Helligkeit:
Steigt sie stetig von einem Ende der Colormap zum anderen, wirkt mehr immer heller (oder dunkler), und
die Reihenfolge übersteht einen Graustufendruck und die meisten Arten von Farbenblindheit.

Der Regenbogen ist das klassische Gegenbeispiel. matplotlibs `jet`, bis Version 2.0 (2017) die
Standard-Colormap, läuft von Dunkelblau über Cyan, Grün und Gelb bis Dunkelrot. Der Farbton ändert sich
an manchen Stellen schnell und an anderen langsam, also sieht das Auge Grenzen, wo die Daten keine
haben, und die Helligkeit steigt und fällt wieder, also sehen die beiden Enden einander ähnlich.
matplotlib ersetzte sie durch `viridis` (seit 2015 dabei), das so gebaut ist, dass seine Helligkeit
gleichmäßig steigt.

## Du bist dran: ein gleichmäßiges Jahr, in jet und in viridis

Der Kalender zeigt die Temperatur jedes Tages 2026: eine Zeile pro Monat, eine Zelle pro Tag. Sie
steigt gleichmäßig von 1 °C Ende Februar auf 17,8 °C am 3. August und fällt wieder. Sieh sie dir in
jet an und schalte dann auf Grau, das nur die Helligkeit jeder Farbe behält (CIELAB L\*, von 0 für
Schwarz bis 100 für Weiß). Beweg den Temperaturregler: Die Tage mit dieser Temperatur bekommen einen
durchgezogenen Rahmen, und Tage mindestens 5 °C entfernt, die in Grau gleich hell wirken, einen
gestrichelten. Das Diagramm darunter zeichnet die Helligkeit entlang jeder Colormap.

<Lesson />

In jet scheint das Jahr in Bänder zu zerfallen: Dunkelblau im Winter, ein heller cyanfarbener
Abschnitt, Grün, ein gelber Abschnitt, dann Orange und Rot im Sommer. Keines der Bänder steckt in den
Daten. Sie kommen von der Colormap: Ihre Helligkeit steigt von L\* 13 auf 90 bis 7,3 °C, bleibt hoch,
erreicht 96 bei 11,7 °C und fällt am warmen Ende auf 26. In Grau wird daraus ein glatter Fehler. Der
wärmste Tag des Jahres (3. August, 17,8 °C, L\* 26) ist so dunkel wie drei Wintertage mit 2,0 bis
2,3 °C, und die hellsten Zellen sind milde Tage um 12 °C im Juni und im Herbst. Bei 17,2 °C sehen
21 Tage, die mindestens 5 °C kälter sind, gleich aus.

Viridis steigt von L\* 15 auf 91, stetig. Welche Temperatur du auch wählst, kein Tag 5 °C oder mehr
entfernt kommt ihrer Helligkeit näher als 2, also liest sich der Kalender auch in Grau von dunkel
(kalt) nach hell (warm).

## Die Bibliothek zeichnet es

matplotlib zeichnet beide Kalender mit <DocLink lib="matplotlib" api="axes.Axes.imshow" />, einmal
mit `cmap="jet"` und einmal mit `cmap="viridis"`. `pivot_table` (<DocLink lib="pandas" api="DataFrame.pivot_table" />)
macht aus den 365 Zeilen eine Tabelle mit einer Zeile pro Monat und einer Spalte pro Tag.
`lightness()` berechnet L\* für die 256 Farben einer Colormap (geholt
aus `plt.colormaps`, matplotlibs Verzeichnis der Colormaps nach Namen): Es macht die sRGB-Kurve rückgängig, gewichtet
Rot, Grün und Blau danach, wie hell sie wirken (Grün am stärksten), und bringt das auf die L\*-Skala.
Die untere Axes zeichnet es gegen die Temperatur, für die jede Farbe steht. Die Farben werden
vorher auf 8 Bit gerundet, wie ein Bildschirm sie zeigt (und wie die Lektion sie zeichnet), und jede
Kurve kommt in eine Series mit der Temperatur als Index, also liefert `idxmax()` die Temperatur der
hellsten Farbe.

<PythonPanel code={examples.two} />

matplotlibs Anleitung <DocLink lib="matplotlib" guide="users/explain/colors/colormaps" /> zeichnet
dieselben Helligkeitskurven für jede Colormap, die es mitbringt (mit einem etwas anderen
Helligkeitsmaß, CAM02-UCS), und sortiert die Colormaps danach, ob sie gleichmäßig steigen.

Viridis ist nur in matplotlib die Voreinstellung. seaborns <DocLink lib="seaborn" api="heatmap" />
nimmt „rocket“, plotly „plasma“, Altairs Rect „yellowgreenblue“: Alle drei steigen oder fallen
ebenfalls gleichmäßig in der Helligkeit, also beginnt keine der vier Bibliotheken mit einem
Regenbogen. Der Code unten zeichnet den Kalender in allen vier in viridis, passend zur Lektion.

<LibraryPanels code={examples.libraries} />

<TryThis>

- Stell in der Lektion den Regler auf 17,2 °C, mit jet in Grau, und zähl die gestrichelten Tage.
  Schalte dann auf viridis.
- Ergänze im ersten Python-Panel `"turbo"` in der Liste `["jet", "viridis"]`. Turbo ist ein
  glatterer Regenbogen (in matplotlib seit 3.3): Seine Helligkeit hat einen einzigen Gipfel, L\* 91 bei
  9,2 °C, und beide Enden sind dunkel (12 und 24), also sehen kalte und warme Tage in Grau weiterhin
  gleich aus. Probier auch `"magma"`: Es läuft von L\* 0 (Schwarz) bis 98.
- Ändere im matplotlib-Panel `cmap="viridis"` in `cmap="jet"` und im plotly-Panel
  `color_continuous_scale="viridis"` in `"jet"`. Altair hat kein jet (Vegas Schemata enthalten es
  nicht); `scheme="rainbow"` kommt am nächsten, und auch seine Helligkeit steigt und fällt.

</TryThis>

**Fazit:** Wähl für geordnete Werte eine Colormap, deren Helligkeit gleichmäßig von einem Ende zum
anderen steigt (oder fällt): viridis, magma, plasma, cividis oder einen Verlauf in einem Farbton.
Regenbögen wie jet erfinden Grenzen, legen die hellste Farbe in die Mitte des Wertebereichs und lassen
die beiden Enden gleich aussehen, was eine Grauansicht sofort zeigt.
