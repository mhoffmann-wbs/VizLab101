<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Die letzten Module haben unterwegs drei Arten von Fehlern in den Fängen gefunden: Massen, die zehnmal
zu schwer sind, einen Fitis mit einem Flügel von 8,2 mm und, noch nicht angesehen, einen Beringer,
der rundet. Keiner davon macht einen Wert, der fehlt oder den falschen Typ hat, also lassen `info()`
und `describe()` sie alle durch. Du findest sie mit bloßem Auge, wenn du weißt, welche Form jeder in
einem Diagramm hinterlässt.

Jede Art von Fehler entsteht auf ihre eigene Weise, und wie sie entsteht, entscheidet über das
Diagramm, das sie zeigt:

- **Häufung (Heaping)**: Jemand rundet. Die Werte stapeln sich auf runden Zahlen, und die Zahlen
  dazwischen dünnen aus. Ein Histogramm zeigt es, aber nur, wenn jede Klasse genau einen Wert
  enthält.
- **Ein Kommafehler**: Ein Wert wird mit 10 multipliziert. Auf einer logarithmischen Achse ist das
  immer derselbe Schritt, eine Dekade, egal wie groß der Wert ist.
- **Ein Tausch**: Zwei Spalten tauschen in einer Zeile die Plätze. Jeder Wert kann in seiner eigenen
  Spalte gut aussehen. Nur das Paar ist unmöglich.

## Du bist dran: Häufung

Die Flügel sind ganze Millimeter, und Beringer RS rundet jeden davon auf 0 oder 5. Fang mit allen
Arten, seaborns Standardklassen und RS in den Balken an. Wechsle dann zu Klassen von 1 mm, und
markiere RS danach oder lass ihn weg. Mach dasselbe für die Rotkehlchen, die Wintergoldhähnchen und
die Rotdrosseln, die drei Arten, von denen RS die meisten gefangen hat. Unter dem Histogramm hängt
der Anteil jeder letzten Ziffer pro Beringer von keinen Klassen ab.

<Lesson part="heaping" />

**Steckt der Kamm in den Daten oder in den Klassen?** In den Standardklassen sieht schon die ganze
Spalte wie ein Kamm aus: 239 Vögel in einer Klasse, 131 in der nächsten. Lass RS weg, und der Kamm
bleibt. seaborns Regel macht diese Klassen 2,30 mm breit, also enthalten manche Klassen drei ganze
Millimeter und manche zwei. Dieser Kamm kommt von den Klassen. Für eine einzelne Art wählt die Regel
Klassen, die schmaler als 1 mm sind (0,71 mm für die Rotkehlchen), und alle paar Klassen bleibt eine
leer, weil kein ganzer Millimeter hineinfällt. Auch diese Lücken kommen von den Klassen. Daten, die
in ganzen Einheiten gemessen sind, brauchen eine Klasse pro Einheit: `discrete=True`.

**In Klassen von 1 mm zeigt sich der Kamm der Daten selbst.** Über alle Arten hat 65 mm 238 Vögel,
die Nachbarn 94 und 159; 75 mm hat 261, der nächste 80. Markiere RS, und die Spitzen erweisen sich als
die Vögel von RS. Am deutlichsten wird es bei den Rotkehlchen. RS hat 125 davon gemessen: 63 bei
70 mm, 61 bei 75 mm, eins bei 80 und keins dazwischen.

**Die letzten Ziffern brauchen gar keine Klassen.** Die vier anderen Beringer verteilen ihre Vögel
über alle zehn Ziffern, jede zwischen 7 und 14 %, und 20 bis 22 % ihrer Flügel enden auf 0 oder 5.
Von den Flügeln von RS enden 43 % auf 0 und 57 % auf 5. In der ganzen Tabelle sind das 1.569 Flügel,
die auf 0 oder 5 enden, 35 %. So ein Diagramm funktioniert für jede Spalte, die jemand von Hand
eingetippt hat. Ein Flügel hat im Diagramm keine letzte Ziffer: 8,2 mm, der einzige Flügel, der
keine ganze Zahl ist. Das ist der Tausch, noch einmal gefunden.

**Was die Häufung mit den Zahlen macht.** Runden auf die nächste 5 verschiebt den Mittelwert kaum:
Die Rotkehlchen von RS haben im Mittel 72,52 mm, die der anderen 72,78. Aber der Median springt auf
eine runde Zahl, 70 mm gegen 73, und die Standardabweichung wächst von 1,66 auf 2,59 mm. Jede Regel,
die einen Flügel mit einer Schwelle vergleicht (ein Alter oder ein Geschlecht nach Flügellänge),
würde die Vögel von RS anders einsortieren.

## Du bist dran: Kommafehler und der Tausch

Das zweite Diagramm zeigt die Masse gegen den Flügel für jeden Fang, mit einer Skala für beide Achsen
und der Linie, auf der die Masse gleich dem Flügel ist. Rauten markieren die fünf Massen, die mehr
als dreimal so groß sind wie der Median ihrer Art. Schalte auf die Korrektur: Von jeder führt ein
Pfeil dorthin, wo sie hingehört. Wechsle dann zwischen logarithmischen und linearen Achsen.

<Lesson part="pairs" />

**Jeder echte Vogel liegt unter der Linie.** Kein Vogel auf der Insel wiegt so viele Gramm, wie sein
Flügel Millimeter hat. Der knappste, eine Drossel, hat noch 1,1 mm Flügel pro Gramm. Alle fünf Fehler
liegen über der Linie. Eine Linie, die du aus der Bedeutung der Spalten kennst, ist eine Prüfung, die
nichts kostet.

**Auf logarithmischen Achsen ist ein Kommafehler eine Dekade.** Die vier Kommafehler liegen beim 9,5-
bis 10,9-Fachen des Medians ihrer Art, und auf einer logarithmischen Achse sitzt jeder etwa eine
Dekade über der Wolke seiner Art. Ihre Pfeile sind alle gleich lang und zeigen gerade nach unten.
Auf linearen Achsen ist der Pfeil des Rotkehlchens 172,8 g lang und der des Gelbbrauen-Laubsängers
56,7 g. Der Fehler ist derselbe, ×10, aber du musst ihn aus dem Bild ausrechnen. Eine
logarithmische Achse zeigt einen Fehler, der multipliziert, als festen Schritt.

**Ein Tausch ist ein Spiegelbild.** Wer Flügel und Masse vertauscht, verschiebt einen Punkt auf sein
Spiegelbild an der Linie Masse = Flügel: Der Fitis mit 63 mm und 8,2 g landet bei 8,2 mm und 63 g.
Nur mit einer Skala auf beiden Achsen ist dieser Spiegel ein echter. Nach jeder Korrektur sitzt der
Vogel in seiner eigenen Art: Massen zwischen dem 0,86- und 1,09-Fachen des Medians ihrer Art, Flügel
zwischen dem 0,95- und 1,03-Fachen.

## Die Bibliothek zeichnet es

Die Notebook-Seite führt für jede Art von Fehler eine Prüfung aus und zeichnet sie nebeneinander:

1. Die letzten Ziffern: `wing_mm % 10` ergibt die Ziffer, und
   die Funktion <DocLink lib="pandas" api="crosstab" /> mit `normalize="index"` ergibt den Anteil jeder Ziffer
   pro Beringer. seaborns <DocLink lib="seaborn" api="heatmap" /> zeichnet die Tabelle.
2. Die Rotkehlchen: <DocLink lib="pandas" api="Series.where" /> behält „RS“ und macht aus jedem
   anderen Beringer „others“. Dann zeichnet <DocLink lib="seaborn" api="histplot" /> mit
   `discrete=True` eine Klasse pro mm, und `hue` mit `multiple="stack"` stapelt die beiden Gruppen.
   seaborn legt die erste Stufe der Legende nach oben, also sitzen die Vögel von RS unten in jedem
   Balken.
3. Die Kommafehler und der Tausch: Ein Verdächtiger ist eine Masse, die mehr als dreimal so groß ist
   wie der Median ihrer Art, den
   `transform("median")` (<DocLink lib="pandas" api="api.typing.SeriesGroupBy.transform" />) jeder Zeile gibt. Ein Flügel
   unter 40 mm bedeutet einen Tausch, alles andere einen Kommafehler.
   Die Methode <DocLink lib="matplotlib" api="axes.Axes.annotate" /> zeichnet von jedem einen Pfeil zu seiner
   Korrektur, die Methode <DocLink lib="matplotlib" api="axes.Axes.axline" /> die Linie Masse =
   Flügel, und `set(aspect="equal")` gibt beiden Achsen eine Skala.

<PythonPanel code={examples.checks} />

<TryThis>

- Sieh dir die Spalten der Heatmap an: Es sind elf, und eine heißt 8.2. `crosstab` hat für jeden
  Wert, den `% 10` geliefert hat, eine Spalte angelegt, und zeigt dir den vertauschten Flügel, ohne
  dass du danach gefragt hast.
- Ändere `discrete=True` im Aufruf von `histplot` zu `bins="auto"`. Die Rotkehlchen bekommen 17
  Klassen von 0,71 mm, und sechs davon sind leer: zwei, weil kein Rotkehlchen einen Flügel von 78
  oder 79 mm hat, und vier, weil sie gar keinen ganzen Millimeter enthalten. Diese vier sind Lücken,
  die die Klassen machen.
- Lösch `aspect="equal"` aus dem letzten Aufruf von `set`. Das Feld nimmt die Form seines Platzes
  an, die Linie Masse = Flügel läuft weiter von Ecke zu Ecke, und der Spiegel ist keiner mehr.

</TryThis>

**Zum Mitnehmen:** Bevor du einer Spalte traust, frag, wie jeder Wert entstanden ist. Runden stapelt
Werte auf runden Zahlen: Sieh dir die letzten Ziffern an oder eine Klasse pro Einheit, nie die
Standardklassen. Ein verrutschtes Komma multipliziert einen Wert mit 10: Eine logarithmische Achse
macht daraus eine Dekade. Zwei vertauschte Spalten ergeben ein Paar, das es nicht geben kann:
Zeichne die Spalten gegeneinander und füge eine Linie hinzu, die du aus ihrer Bedeutung kennst.
