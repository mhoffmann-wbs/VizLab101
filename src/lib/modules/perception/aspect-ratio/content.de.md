<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Ein Liniendiagramm zeigt Veränderung als Steigung, und Steigung liest du als Winkel. Der Winkel steckt
aber nicht in den Daten. Er kommt von der Form des Rahmens. Zieh dasselbe Diagramm in die Breite, und
jeder Anstieg wird flach; drück es schmal zusammen, und jeder Anstieg wird zur Steilwand. Keine der
beiden Formen ist „die Wahrheit“. Aber in einer kannst du Steigungen vergleichen, in den anderen nicht:
Zwei Linien bei 85° und 88° sehen gleich aus, zwei bei 2° und 5° auch.

William Cleveland hat gemessen, wie gut Menschen den Unterschied zwischen zwei Steigungen schätzen. Am
besten gelingt es, wenn die Linien nahe 45° liegen. Daraus folgt eine Regel für den Rahmen, das
**Banking auf 45°**: Wähle das Seitenverhältnis (die Breite der Zeichenfläche geteilt durch ihre Höhe)
so, dass das typische Segment der Linie, der Median ihrer absoluten Steigungen, unter 45° verläuft.

## Du bist dran: Welcher Teil des Herbsts geht schneller?

Das Diagramm zeigt, wie viele Vögel die Beringer auf Skerryholm pro Tag gefangen haben, als
29-Tage-Mittel: Jeder Tag ist der Mittelwert der 29 Tage um ihn herum, sodass die Linie den Verlauf der
Saison zeigt und nicht das Rauschen von Tag zu Tag. Der Herbstzug baut sich von Ende Juni bis Anfang
Oktober auf und endet dann. Der Rahmen ist anfangs hoch und schmal, doppelt so hoch wie breit, so wie
ein Diagramm aussieht, das in eine schmale Spalte gequetscht wurde. Schätz zuerst, dann ändere den
Rahmen.

<Lesson />

Das Ende ist schneller. Vom Sommertief am 29. Juni (2,0 Vögel pro Tag) steigt das Mittel 95 Tage lang
bis auf 56,1 am 2. Oktober: +0,57 Vögel pro Tag, jeden Tag. Dann fällt es bis zum 1. November auf 13,8,
in 30 Tagen: −1,41 pro Tag, 2,5-mal so steil. Im hohen Rahmen stehen die beiden Abschnitte bei 78° und
85°, nur 7° auseinander: In einem so hohen Rahmen wirkt jede Veränderung steil.

Auf 45° geneigt, bei 1,52 : 1, verläuft das mittlere Segment unter 45° und die beiden Abschnitte unter
56° und 75°: Jetzt ist das steilere Ende deutlich zu sehen. Zieh den Rahmen auf 8 : 1, und sie werden
flach, 16° und 35°. Das sind immer noch 19° Unterschied, aber alles wirkt ruhig, auch der Frühjahrsbuckel. Die Regel ist eine Faustregel, kein Optimum: Diese beiden Abschnitte
liegen bei etwa 3,6 : 1 am weitesten auseinander, wo sie symmetrisch um 45° liegen.

Das Banking hängt davon ab, was die Linie zeigt. Schalte auf die Fänge pro Tag: Ihre Zacken von Tag zu
Tag sind viel steiler als der Verlauf der Saison, also verlangt dieselbe Regel einen Rahmen, der 4,3-mal
so breit wie hoch ist. Clevelands Rat für eine Linie mit beidem sind zwei Diagramme: eins auf den
Verlauf geneigt, eins auf die Details.

## Die Bibliothek zeichnet es

Banking sind ein paar Zeilen pandas. Eine Zählung pro Tag
aus <DocLink lib="pandas" api="DataFrame.resample" /> (Tage ohne Fang zählen 0),
das 29-Tage-Mittel aus <DocLink lib="pandas" api="Series.rolling" /> mit `center=True`. Dann die
Steigung jedes Segments in Rahmeneinheiten: sein Anstieg im Verhältnis zur Spanne von y, gegen seine
Länge im Verhältnis zur Spanne von x, sodass Vögel und Tage herausfallen. Der Median der absoluten
Steigungen ist das Seitenverhältnis. matplotlib setzt die Form des Rahmens
mit <DocLink lib="matplotlib" api="axes.Axes.set_box_aspect" />, das Höhe durch Breite erwartet.

<PythonPanel code={examples.bank} />

pandas kommt auf dieselben 1,52 wie die Lektion, und die drei Abbildungen zeigen die drei Rahmen mit
ihren mittleren Winkeln: 72°, 45° und 11°. matplotlib gibt beiden Achsen an beiden Enden seinen Rand
von 5 %, und das ändert keine Steigung in Rahmeneinheiten: Die Ränder strecken x und y um denselben
Faktor. Zwei Methoden verwechselt man leicht. `set_box_aspect` legt die Form des Rahmens fest, egal
welche Daten. Die andere, <DocLink lib="matplotlib" api="axes.Axes.set_aspect" />, legt fest, wie lang
eine Einheit auf y im Vergleich zu einer Einheit auf x ist. Das ist sinnvoll, wenn beide Achsen dasselbe
messen (Meter auf einer Karte). Für Vögel gegen Tage ist es das nicht. Und `figsize` allein legt den
Rahmen auch nicht fest: Beschriftungen und Ränder nehmen sich ihren Teil der Abbildung.

Hier sind die Fänge pro Tag in allen vier Bibliotheken, auf 45° geneigt: ein Rahmen, 4,3-mal so breit
wie hoch. Jede Bibliothek bemisst ihn anders. matplotlib und seaborn brauchen `set_box_aspect`;
plotlys `width` und `height` (<DocLink lib="plotly" api="graph_objects.Figure#update_layout" />) sind
die ganze Abbildung samt Rändern, also setzt der Code die Ränder und rechnet sie zum Rahmen dazu;
Altairs `width` und `height` in `properties` (<DocLink lib="altair" guide="customization" label="properties" />)
sind der Rahmen selbst.

<LibraryPanels code={examples.libraries} />

<TryThis>

- Drück in der Lektion „Auf 45° neigen“ und zieh den Rahmen dann auf etwa 3,6 : 1. Aufbau und Ende
  liegen jetzt bei 32° und 58°, 25° auseinander: so weit, wie es geht.
- Schalte die Lektion bei 1,52 : 1 auf „Pro Tag“. Das mittlere Segment steht bei 70°, und die Linie ist
  ein Gekritzel. Drück noch einmal „Auf 45° neigen“: 4,28 : 1.
- Ersetze im ersten Python-Panel `.rolling(29, center=True).mean().dropna()` durch `.astype(float)`
  (die Fänge pro Tag selbst): Sie werden auf 4,28 : 1 geneigt. Mit `rolling(7` statt `rolling(29` kommt
  ein 7-Tage-Mittel auf 2,13 : 1. Je glatter die Linie, desto näher am Quadrat.
- Ändere im Altair-Panel `height=140` in `height=600`: ein quadratischer Rahmen. Jedes Segment von Tag
  zu Tag steht jetzt im Median bei 77°, und der Verlauf der Saison geht im Zickzack unter.

</TryThis>

**Fazit:** Die Form des Rahmens bestimmt die Winkel, die du liest, also wähl sie mit Absicht. Neig die
Linie auf 45° (das mittlere Segment unter 45°) für die Veränderungen, die du vergleichen willst; ein
glatter Trend bekommt einen Rahmen näher am Quadrat, Details von Tag zu Tag einen breiten.
