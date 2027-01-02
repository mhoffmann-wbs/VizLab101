<script>
	import Lesson from './Lesson.svelte';
	import Joint from './Joint.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Beim Beringen wird jeder Vogel gewogen, und das aus gutem Grund: Die Masse sagt, wie viel Treibstoff
ein Zugvogel mitführt. Die Frage für zwei Spalten lautet also: Was hängt mit der Masse zusammen? Drei Spalten kommen
in Frage. Der Flügel (größere Vögel sind schwerer), der Fettwert von 0 bis 8 (Fett ist Treibstoff,
und es wiegt etwas) und die Tageszeit (ein Vogel, der seit der Dämmerung frisst, sollte mittags
schwerer sein).

Ein Diagramm beantwortet jedes Paar: ein Streudiagramm, jeder Vogel ein Punkt. Über die Wolke kannst
du eine Zusammenfassung legen: das Mittel für jeden x-Wert oder eine Gerade. Und du kannst mitnehmen,
was du im letzten Modul gelernt hast: die fünf Massen, die nicht stimmen können, und den Median
jeder Art.

## Du bist dran: drei Paare, roh und relativ

`relative_mass` ist die Masse eines Vogels geteilt durch den Median seiner Art: 1,0 ist ein
typischer Vogel seiner Art, 1,1 einer, der 10 % schwerer ist. Fang mit `wing_mm` gegen `mass_g` an,
die fünf Fehler drin. Geh dann `fat` und `hour` durch, erst gegen `mass_g`, dann gegen
`relative_mass`. Die Tabelle unter dem Diagramm nennt die Zahl der Vögel, Pearsons r und die Gerade.

<Lesson />

**Flügel und Masse.** Die Wolke steigt steil an, r = 0,94, in zwei Armen: die Kleinvögel und die
Drosseln. Fünf Punkte liegen weit daneben, und es sind die fünf Fehler aus dem letzten Modul. Einer
davon zeigt, was eine zweite Spalte bringt. Der Gelbbrauen-Laubsänger mit 55 mm Flügel und 63 g Masse
besteht jede Prüfung für sich: Andere Vögel haben Flügel von 55 mm, und andere Vögel wiegen 63 g.
Erst das Paar ist unmöglich, und erst ein Diagramm des Paares zeigt es. Ohne die fünf steigt r auf
0,95.

**Fett und Masse.** Gegen `mass_g` scheint Fett nichts zu bewirken: r = −0,07. Schalte die Mittel
ein, und es sieht noch schlechter aus: Die Mittel fallen, von 26,9 g bei Fett 0 und 27,4 g bei Fett 1
auf 22,1 g bei Fett 4. Wiegen fettere Vögel weniger? Nein. Das ist wieder die Mischung aus dem
letzten Modul. Die schweren Vögel sind Drosseln, und die Drosseln haben weniger Fett (ein mittlerer
Fettwert von 1,65 gegen 2,09 bei den anderen). Die hohen Fettklassen sind also voller Kleinvögel, und
ihre mittlere Masse ist niedrig.

Wechsle zu `relative_mass`. Jetzt wird jeder Vogel mit seiner eigenen Art verglichen, und das Muster
erscheint: Die Mittel steigen von 0,92 bei Fett 0 auf 1,12 bei Fett 5, und r = 0,62. Die Gerade sagt,
dass jede Fettklasse 3,7 % des Medians der Art dazulegt. Fett 6 und 7 enthalten nur 24 und 3 Vögel,
deshalb schwanken ihre Mittel.

Behalte jetzt die fünf Fehler. r fällt von 0,62 auf 0,18. Fünf von 4.499 Zeilen verdecken den größten
Teil des Musters, denn ein Kommafehler beim Zehnfachen des Medians wiegt Tausende Vögel auf, die ein
paar Prozent abweichen. In einer EDA lässt du weg, was du als falsch nachgewiesen hast, und du sagst
es dazu.

**Tageszeit und Masse.** Gegen `relative_mass` sieht die Wolke des Tages flach aus. r = 0,16, die
Stunde erklärt also wenig von der Streuung zwischen den Vögeln. Die Mittel sind deutlicher: von 0,98
um 3 Uhr UTC bis 1,05 um 15 Uhr, ein stetiger Anstieg, etwa 0,47 % pro Stunde auf der Geraden, oder
6 % über einen langen Tag. Der Effekt ist echt und klein. Die Mittel zeigen seine Richtung, die Wolke
zeigt seine Größe. Um ihn zu beschreiben, brauchst du beides.

## Die Bibliothek zeichnet es

Die Notebook-Seite zeichnet die drei Paare nebeneinander und gibt die Zahlen dahinter aus:

- `isin` (<DocLink lib="pandas" api="Series.isin" />) markiert die fünf Fehler. Im ersten Feld
  bleiben sie als Rauten, ein zweites <DocLink lib="seaborn" api="scatterplot" /> darüber, und die
  anderen beiden Felder lassen sie weg.
- `relative_mass` kommt aus `transform("median")`
  (<DocLink lib="pandas" api="api.typing.SeriesGroupBy.transform" />), wie im letzten Modul.
- Die Methode <DocLink lib="pandas" api="DataFrame.corrwith" /> liefert r für rohe und relative Masse
  in einem Aufruf, und `groupby("fat")` mit <DocLink lib="pandas" api="api.typing.DataFrameGroupBy.mean" />
  die Mittel pro Fettklasse nebeneinander.
- seaborns <DocLink lib="seaborn" api="regplot" /> zeichnet die Mittel und die Gerade. Mit
  `x_estimator=np.mean` zeichnet es einen Punkt pro Fettwert, das Mittel dieses Werts. Mit
  `x_bins=np.arange(3, 17)` ordnet es jeden Vogel zuerst der nächsten vollen Stunde zu (ein Vogel um
  8:30 Uhr kommt zu 8). Die Gerade passt es an alle Vögel an, nicht an die Mittel.

<PythonPanel code={examples.pairs} />

Schau auf die y-Achse des dritten Felds: Sie reicht von etwa 0,98 bis 1,05. regplot passt die Achse
an die Mittel an, also füllt ein Anstieg von ein paar Prozent das ganze Feld. Das Diagramm stimmt,
aber lies die Achse, bevor du den Effekt groß nennst.

<TryThis>

- Behalte die Fehler: Ändere `birds = captures[~errors].copy()` in `birds = captures.copy()`. Die
  Korrelation von `relative_mass` mit Fett fällt auf 0,18.
- Füge `print(birds.groupby(birds["hour"].round())["fat"].mean().round(2))` hinzu. Die Vögel, die um
  5 Uhr gefangen werden, haben das meiste Fett (2,30), die um 12 Uhr weniger (1,74). Fett hängt mit
  der Masse zusammen, also verdeckt es einen Teil des Anstiegs über den Tag: eine dritte Spalte, die
  zwei Spalten zugleich nicht sehen. Das nächste Modul schaut auf viele Spalten auf einmal.
- Lösch `x_estimator=np.mean, ` aus dem zweiten `regplot`. Jetzt werden alle 4.494 Vögel gezeichnet,
  in acht Punktsäulen, und die Gerade bleibt genau, wo sie war.

</TryThis>

## Die gemeinsame Sicht: beide Spalten zugleich und jede für sich

Ein Streudiagramm zeigt die Paare, aber nicht, wie viele Vögel jeder Teil der Wolke enthält: Der lockere
Arm der Drosseln fällt ins Auge, die dicht gepackten Kleinvögel nicht (die Falle der Überlagerung aus
Kapitel 2). seaborns <DocLink lib="seaborn" api="jointplot" /> bringt die Sicht auf eine Spalte zurück:
das Streudiagramm in der Mitte und entlang jeder Achse das Histogramm dieser Spalte, ihr **Rand**.

## Du bist dran: Lies die Ränder

Wähle oben einen Balken des Flügel-Histogramms. Seine Vögel leuchten in der Wolke und im Massen-Histogramm
rechts auf, so siehst du, wo ein Ausschnitt der Flügel in der Masse landet.

<Joint />

Die Ränder zählen, was die Wolke nur andeutet. Beide haben eine Lücke, in der kein Vogel liegt: kein
Flügel zwischen 102 und 108 mm, keine Masse zwischen 31,8 und 53,1 g. Auf jeder Seite sitzt eine Gruppe:
3.704 Kleinvögel, 790 Drosseln, und die Balken der Kleinvögel sind um ein Vielfaches höher. Wähle einen
Flügelbalken ab 107 mm, und alle seine Vögel landen über der Lücke der Masse, wähle einen unter 102 mm,
und sie landen alle darunter. Beide Spalten teilen die Vögel auf dieselbe Weise, deshalb ist r über die
ganze Wolke 0,94.

Ein Rand ist ein Histogramm wie jedes andere, mit seinen Klassen: seaborn gibt jedem Rand die
„auto“-Klassen von NumPy, 47 für den Flügel und 86 für die Masse. Die Klassen der Masse sind schmal genug,
um die Lücke zu zeigen; mit 5 Klassen von etwa 24 g würde sie sich schließen.

## Die Bibliothek zeichnet es: jointplot

Die Funktion <DocLink lib="seaborn" api="jointplot" /> gibt ein Gitter-Objekt,
ein <DocLink lib="seaborn" api="JointGrid" />, zurück: das Streudiagramm auf `g.ax_joint`, die Ränder auf
`g.ax_marg_x` und `g.ax_marg_y`. Argumente, die sie selbst nicht kennt, wie `alpha=0.1`, gehen an das
Diagramm in der Mitte.

<PythonPanel code={examples.joint} />

<TryThis>

- Füge `kind="hex"` zu `jointplot` hinzu. Die Mitte wird zu Sechsecken, gefärbt nach ihrer Anzahl; das
  dichteste enthält 229 Kleinvögel, und der Arm der Drosseln verblasst zu den hellsten Sechsecken.
- Füge `marginal_kws=dict(bins=5)` hinzu. Mit 5 Klassen pro Rand verschwindet die Lücke der Masse in einem
  Balken, und die beiden Gruppen sehen aus wie ein schiefer Abhang. Mit `bins=10` markiert sie noch ein
  leerer Balken.

</TryThis>

**Fazit:** Ein Streudiagramm zweier Spalten prüft jede Zeile gegen beide, also fängt es Werte, die
jede Spalte für sich bestehen. Ein Zusammenhang kann sich hinter einer Mischung aus Gruppen
verstecken, sogar in die falsche Richtung laufen, bis du jede Zeile mit ihrer eigenen Gruppe
vergleichst. Und bei einem kleinen Effekt zeigen die Mittel seine Richtung und die Wolke seine Größe. Ein Jointplot zeigt
beide Sichten in einer Abbildung: die Paare in der Mitte und in den Rändern, wie viele Zeilen jede Spalte wo hat.
