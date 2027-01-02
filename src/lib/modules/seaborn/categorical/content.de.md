<script>
	import Lesson from './Lesson.svelte';
	import Intervals from './Intervals.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Um eine Zahl über Gruppen hinweg zu vergleichen, legt seaborn die Gruppen auf eine Achse und
zeichnet die Werte jeder Gruppe in ihr Band: <DocLink lib="seaborn" api="boxplot" /> als fünf Zahlen,
die Funktion <DocLink lib="seaborn" api="violinplot" /> als gespiegelte Dichtekurve,
und sowohl <DocLink lib="seaborn" api="stripplot" /> als auch <DocLink lib="seaborn" api="swarmplot" />
als einen Punkt pro Zeile. Die beiden Zusammenfassungen sehen gleich aus, ob eine Gruppe vier Zeilen
hat oder vierhundert. Die beiden Punktdiagramme zeigen jede Zeile, bis es zu viele für das Band sind.

## Du bist dran: Wiegt ein fetteres Wintergoldhähnchen mehr?

Beringer bewerten das Fett, das sie unter der Haut eines Vogels sehen, von 0 (keins) bis 8. Ein
Wintergoldhähnchen, das sich für den Flug übers Meer auftankt, sollte mit jeder Fettstufe mehr wiegen,
und auf Skerryholm tut es das: Der Median der Masse steigt von 5,40 g bei fat 0 auf 6,95 g bei
fat 5. Aber die sechs Stufen sind nicht gleich sicher: 124 Vögel bei fat 2 und nur 4 bei fat 5.
Zeichne dieselben 421 Vögel auf vier Arten, und probier bei der Violine ihre zwei Einstellungen.

<Lesson />

- **Box:** sechs Boxen, jede mit Median, Quartilen und Whiskern bis zum letzten Vogel innerhalb der
  1,5-fachen Höhe der Box. Die Box für fat 5 steht auf 4 Vögeln und sieht so solide aus wie die auf 124. Sechs Vögel werden als Ausreißer gezeichnet: Punkte jenseits der Whisker, keine Fehler.
- **Violine, `density_norm="area"`** (der Standard): seaborn zeichnet eine Dichtekurve pro Stufe und
  skaliert alle mit der höchsten Dichte von allen. Die vier Vögel bei fat 5 wiegen 6,8 bis 7,1 g,
  ihre Kurve ist also schmal und hoch, und ihre wird die breiteste der sechs Violinen. `"count"`
  skaliert jede mit ihrer Zahl an Vögeln (fat 5 schrumpft zu einem Strich), `"width"` macht jede
  Violine so breit wie das Band.
- **Violine, `cut=2`** (der Standard): Jede Kurve läuft zwei Bandbreiten über ihren leichtesten und
  schwersten Vogel hinaus, also reichen die Violinen von 4,56 bis 7,32 g, obwohl kein
  Wintergoldhähnchen weniger als 4,8 oder mehr als 7,1 g wog. `cut=0` beendet jede bei ihren eigenen
  Vögeln.
- **Streifen:** jeder Vogel, seitlich gestreut durch einen zufälligen Jitter von höchstens 0,1.
  Gewogen wird auf 0,1 g, also teilen sich viele Vögel eine Masse: bis zu 18 bei fat 1.
- **Schwarm:** jeder Vogel, gerade so weit seitlich verschoben, dass nichts überlappt. Bei fat 0 bis 3
  füllt sich das Band von 0,8: 67 Vögel (9, 23, 26 und 9) passen nicht, und seaborn setzt sie zurück
  an den Rand des Bands, wo sie sich in einer Linie stapeln, und warnt: „21.0% of the points cannot
  be placed“.

## Die Bibliothek zeichnet es

Ein Schwarm wird angeordnet, wenn die Figure gezeichnet wird, weil der Platz eines Punkts von der
Größe der Axes in Punkten abhängt. Das Skript zeichnet die Figure, liest dann die Punkte jeder Stufe
mit <DocLink lib="matplotlib" api="collections#Collection.get_offsets" /> zurück und zählt die am
Rand, 0,4 von der Mitte.

<PythonPanel code={examples.swarm} />

9, 23, 26 und 9 Vögel am Rand, wie in der Lektion, und seaborns Warnungen unter der Figure.

Ein üblicher Ausweg: eine Box für die Zusammenfassung und die Vögel darüber, mit der Zahl der Vögel
in jeder Beschriftung. `fill=False` und `showfliers=False` sorgen dafür, dass die Box die Punkte nicht
verdeckt und die Ausreißer nicht doppelt zeichnet; <DocLink lib="matplotlib" api="axes.Axes.set_xticks" />
schreibt die Beschriftungen.

<PythonPanel code={examples.boxAndBirds} />

Jetzt sagt die Box für fat 5 n=4, und ihre vier Punkte zeigen es. Das
seaborn-Tutorial <DocLink lib="seaborn" guide="tutorial/categorical" /> zeigt die
anderen Arten, Kategorien zu zeichnen.

<TryThis>

- Ergänze im ersten Skript `size=3` bei `swarmplot`. Kleinere Punkte passen besser: 4 Vögel am Rand
  (3 bei fat 1, 1 bei fat 3) statt 67.
- Wähle im Panel der Lektion `boxplot` und ergänze `whis=(0, 100)`. Die Whisker laufen jetzt vom
  leichtesten bis zum schwersten Vogel jeder Stufe, und es gibt keine Ausreißer.

</TryThis>

## Mittelwert ± was? Fehlerbalken

Zwei Funktionen, <DocLink lib="seaborn" api="pointplot" /> und <DocLink lib="seaborn" api="barplot" />,
zeichnen die Vögel gar nicht. Sie zeichnen eine Zahl pro Stufe, den Mittelwert, und eine Linie durch ihn:
den Fehlerbalken. Ohne `errorbar=` wählt seaborn einen für dich, und das Diagramm sagt nicht, welchen. Vier
Arten beantworten zwei verschiedene Fragen. Zwei beschreiben die **Vögel**: `"sd"`, der Mittelwert ± eine
Standardabweichung, und `("pi", 95)`, die mittleren 95 % der Vögel. Zwei beschreiben, wie sicher der
**Mittelwert** ist: `"se"`, der Mittelwert ± ein Standardfehler (sd / √n), und `("ci", 95)`, seaborns
Standard, ein 95-%-Intervall aus dem Bootstrap. seaborn zieht 1.000-mal so viele Vögel, wie die Stufe hat,
mit Zurücklegen, nimmt den Mittelwert jeder Ziehung und behält die mittleren 95 % dieser Mittelwerte.

## Du bist dran: Welcher Balken schrumpft mit mehr Vögeln?

Wechsle zwischen den vier Arten und beobachte die letzte Spalte der Tabelle. Fettstufe 2 hat 124 Vögel,
Fettstufe 5 nur 4.

<Intervals />

- `"sd"` und `("pi", 95)` bleiben lang, egal wie viele Vögel eine Stufe hat: Bei Fettstufe 2 reichen die
  mittleren 95 % der Vögel von 5,30 bis 6,69 g, 1,39 g. So sehr unterscheiden sich Wintergoldhähnchen,
  nicht so gut kennt die Station ihren Mittelwert.
- `"se"` und `("ci", 95)` sind kurz, wo es viele Vögel gibt: Bei Fettstufe 2 reicht das
  Bootstrap-Intervall von 5,90 bis 6,01 g, ein Zwölftel der 95 % der Vögel. Über den Mittelwert kannst du
  ziemlich sicher sein, über einen einzelnen Vogel nicht.
- Bei Fettstufe 5 hat der Bootstrap wenig Material. Vier Vögel mit 6,8, 6,9, 7,0 und 7,1 g ergeben nur 13
  verschiedene Mittelwerte, also kann das Intervall (6,85 bis 7,05 g) nie über den leichtesten und den
  schwersten Vogel hinausreichen, und es fällt kürzer aus als zwei Standardfehler (6,82 bis 7,08 g). Bei
  vier Vögeln ist keinem Fehlerbalken zu trauen: Nenne n.

Ein Diagramm mit Fehlerbalken muss sagen, welche Art es zeigt. Der Mittelwert ± sd und ein 95-%-Intervall
des Mittelwerts können sich für dieselbe Stufe um den Faktor zehn unterscheiden.

## Die Bibliothek zeichnet es: vier Fehlerbalken

Das Skript gibt die Zahlen hinter den Balken aus und zeichnet alle vier Arten nebeneinander. Der Bootstrap
ist zufällig: `seed=0` lässt ihn bei jedem Lauf dieselben Stichproben ziehen, also passen die Balken zu
denen der Lektion. Das seaborn-Tutorial <DocLink lib="seaborn" guide="tutorial/error_bars" /> erklärt
jede Art.

<PythonPanel code={examples.errorbars} />

<TryThis>

- Ändere `seed=0` in `seed=1`. Die `"ci"`-Balken verschieben sich etwas: Bei Fettstufe 2 sinkt das obere
  Ende von 6,015 auf 6,008 g. Ohne Seed verschieben sie sich bei jedem Lauf.
- Ändere `"se"` in `("se", 2)`, zwei Standardfehler. Für die großen Stufen kommt das dem Bootstrap nahe
  (Fettstufe 2: 5,89 bis 6,02 g); bei Fettstufe 5 ist es länger (6,82 bis 7,08 g gegenüber 6,85 bis
  7,05 g).
- Ändere `sns.pointplot` in `sns.barplot`. Die Fehlerbalken bleiben gleich, aber jetzt sitzen sie auf
  Balken, die bei 0 beginnen (die y-Achse reicht bis 7,4 g), und Unterschiede von ein paar Zehntelgramm
  sehen winzig aus.

</TryThis>

**Fazit:** Eine Box oder Violine fasst jede Gruppe auf dieselbe Größe zusammen, egal wie viele Zeilen
sie hat: Sag, wie viele (in der Beschriftung oder mit den Punkten darüber). Der Standard
`density_norm="area"` einer Violine kann einer Handvoll Zeilen die breiteste Form geben, und `cut=2`
zeichnet Werte, die niemand gemessen hat; nimm `cut=0` für Werte mit festen Grenzen. Ein Schwarm zeigt
jede Zeile, bis das Band voll ist; wenn seaborn warnt, dass Punkte nicht platziert werden können,
nimm kleinere Punkte oder ein Streifendiagramm. Ein Fehlerbalken braucht seine Art im Diagramm: `"sd"`
und `"pi"` beschreiben die Zeilen, `"se"` und `"ci"`, wie sicher der Mittelwert ist, und bei einer
Handvoll Zeilen taugt keiner viel.
