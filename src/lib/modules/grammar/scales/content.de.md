<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Eine Kodierung sagt, welche Spalte auf welchen Kanal kommt. Sie sagt noch nicht, _wo_ ein Wert
landet. Das ist die Aufgabe der **Skala**: eine Funktion von den Werten der Spalte (ihrer
**Domäne**, hier 0 bis 5.750 km) zu den Werten des Kanals (seinem **Wertebereich**, englisch
_range_: Pixel vom linken Rand der Achse bis zum rechten, oder eine Farbrampe, oder eine Menge von
Formen). Jeder Kanal hat eine, auch wenn du sie nie hinschreibst.

Altair wählt die Skala nach dem Typ des Felds. Ein quantitatives Feld bekommt eine lineare Skala, die
die 0 enthält und auf runden Zahlen endet; ein nominales bekommt auf einer Achse ein Band pro
Kategorie und bei Farbe eine Palette verschiedener Farbtöne. Ändern kannst du sie mit
`alt.Scale(...)`: ihren `type`, ihre `domain`, ob sie die 0 enthält (`zero`). Das Farbkapitel hat den
Wertebereich von Farbskalen geändert; hier geht es um den Typ einer Positionsskala.

## Du bist dran: 60 Ringe von weit her

Manche der auf Skerryholm beringten Vögel wurden anderswo wiedergefunden: 60 Wiederfunde, jeder mit
seiner Entfernung von der Station und den Tagen seit der Beringung. Zehn wurden auf der Insel selbst
gefunden (0–2 km; einer genau an der Station, 0 km), 31 einige hundert km entfernt rund um die
Nordsee (223–842 km) und 19 tausend km oder weiter weg, von Finnland bis zum Golf von Guinea
(1.260–5.750 km).

Die obere Linie in der Lektion sind die Daten: jeder km gleich breit. Die untere Linie ist die
x-Achse des Diagramms, und jede Linie dazwischen ist ein Vogel, den die Skala von seiner Entfernung
zu seiner Position bringt.

<Lesson />

- **Linear** lässt die obere Linie, wie sie ist: gleiche km, gleiche Breite. Das ist fair zu den
  Entfernungen, aber 41 der 60 Vögel teilen sich die linken 14 % der Achse, und die zehn auf der
  Insel gefundenen landen auf einem Fleck.
- **Log** gibt jedem Zehnfachen dieselbe Breite: 1 bis 10 km bekommen so viel Platz wie 1.000 bis
  10.000 km, je ein Viertel der Achse. Die drei Gruppen rücken auseinander, und die Inselvögel
  bekommen eigenen Platz. Lies jetzt in Verhältnissen: ein Schritt nach rechts ist zehnmal so weit.
- **Log mit dem Vogel bei 0 km** macht das Altair-Diagramm kaputt. log 0 ist −∞, keine Position
  kann ihn aufnehmen, und Vega-Lite behält die 0 in der Domäne der Skala, womit kein Vogel mehr eine
  Position hat: Die x-Achse hat keine Ticks, und der Browser stapelt alle 60 Punkte an ihrem linken
  Rand. matplotlib und plotly lassen diesen einen Vogel kommentarlos weg. **Lass ihn weg** und
  schreib es in die Bildunterschrift.

Eine Log-Skala passt zu Werten, die mehrere Zehnerpotenzen umfassen, und zu Fragen nach
Verhältnissen („doppelt so weit“). Sie verbirgt die Größe von Differenzen: Die 4.490 km zwischen
Finnland und dem Golf von Guinea sehen aus wie ein kleiner Schritt. Und sie hat keinen Platz für 0
oder negative Werte.

## Die Bibliothek zeichnet es

matplotlib hält die Skala als Objekt, das du fragen kannst. <DocLink lib="matplotlib" api="axes.Axes.set_xscale" />
stellt sie auf log um, <DocLink lib="matplotlib" api="axes.Axes.get_xlim" /> gibt die Domäne, die die
Achse zeigt, und `ax.transData` ist die ganze Funktion von Daten zu Pixeln, samt Skala (siehe die
Anleitungen <DocLink lib="matplotlib" guide="users/explain/artists/transforms_tutorial" /> und
die Seite <DocLink lib="matplotlib" guide="users/explain/axes/axes_scales" />).

<PythonPanel code={examples.transform} />

1, 10, 100 und 1.000 km landen etwa 120 px auseinander: eine Dekade, ein Schritt. Die Achse reicht
von 0,65 bis 8.864 km, weil matplotlib seinen Rand von 5 % auf der Log-Skala anlegt. Und 0 km landet
etwa 120.000 px links der Abbildung: matplotlibs Log ersetzt log 0 durch −1000, also tausend
Dekadenschritte. Das Streudiagramm lässt diesen Punkt weg.

Die anderen Bibliotheken nehmen die Skala als Argument. In Altair gehört sie zur Kodierung,
`alt.X("distance_km:Q", scale=alt.Scale(type="log"))` (<DocLink lib="altair" api="core/Scale" />).
seaborn zeichnet auf eine matplotlib-Achse, also erledigt das dort `ax.set(xscale="log")`. plotly
express hat `log_x=True` (siehe <DocLink lib="plotly" guide="log-plot" />). In jeder ist die Skala eine
Zeile, und der Rest des Diagramms bleibt.

<LibraryPanels code={examples.libraries} start="altair" />

<TryThis>

- Wähle in der Lektion log und behalte den Vogel bei 0 km. Führe den Altair-Code unter der Lektion
  aus: eine x-Achse ohne Ticks und alle 60 Punkte in einer Spalte an ihrem linken Rand. Lass den
  Vogel weg: 59 Punkte über vier Dekaden.
- Ändere im matplotlib-Panel oben `"log"` in `"linear"`. Jetzt landen 0, 1 und 10 km alle auf
  demselben Pixel (103 px), 1.000 km nur 78 px rechts davon und 5.750 km bei 553 px.
- Ändere es in `"symlog"`: linear nahe 0 und logarithmisch weiter draußen. Der Vogel bei 0 km bekommt
  einen Platz (103 px, das linke Ende der Daten), und die Ticks lauten 0, 1, 10, 100 und 1.000.
- Ändere im Altair-Code der Lektion (log, Vogel behalten) `type="log"` in `type="symlog"`. Alle 60
  Punkte sind wieder da, aber Vega setzt die Ticks einer linearen Achse darauf (0, 1.000 … 6.000),
  und alle außer der 0 drängen sich im rechten Viertel der Achse.
- Lösche im plotly-Panel die Zeile mit `> 0`. plotly zeichnet 59 Punkte und keine Warnung: Der
  Vogel bei 0 km ist spurlos verschwunden.

</TryThis>

**Fazit:** Eine Skala macht aus den Werten einer Spalte Positionen (oder Farben). Linear hält
Differenzen ehrlich, log hält Verhältnisse ehrlich und verteilt Werte über viele Zehnerpotenzen.
Keine von beiden zeigt die 0 auf einer Log-Achse: Entscheide selbst, was mit ihr passiert, und sag
es.
