<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Eine Frage nach der Veränderung über die Zeit will wissen, wie sich etwas entwickelt: wann es steigt,
wann es seinen Gipfel erreicht, wann es fällt. Die Zeit kommt auf die x-Achse, von links nach rechts,
und wenn die Schritte zahlreich und gleichmäßig sind (Tage, Stunden), verbindet eine Linie sie, sodass
dein Auge dem Verlauf folgt, statt Balken zu vergleichen. Die Saison auf Skerryholm reicht vom 15. März
bis zum 15. November, 246 Tage mit 4.499 gefangenen Vögeln. Das ergibt einen Punkt pro Tag, und die
Entscheidung, auf die es ankommt, ist, wie viel vom Rauschen von Tag zu Tag du behältst.

- **Pro Tag**: jeder Tag, wie er war. Einzelne Tage fallen auf, das Rauschen auch.
- **7-Tage-Mittel**: jeder Tag gemittelt mit den drei Tagen davor und den drei danach. Das Rauschen ist
  weg, und mit ihm jeder einzelne Tag.
- **7-Tage-Mittel nach Strategie**: dasselbe Mittel, eine Linie pro Zugstrategie. Die Summe zerfällt
  in ihre Teile.

## Du bist dran: Welche Ansicht beantwortet welche Frage?

Wähle eine Frage, wechsle zwischen den Ansichten und wähle den Tag, der sie beantwortet.

<Lesson />

Ein gleitendes Mittel tauscht Einzelheiten gegen den Verlauf. Am 14. Oktober gingen nach zwei Tagen
Ostwind 286 Vögel auf der Insel nieder, ein Fall. Die Linie pro Tag zeigt ihn als eine Spitze. Das
7-Tage-Mittel verteilt diese Vögel auf eine Woche, sodass sein Gipfel nur 97 erreicht, und der liegt
auf dem 13. Oktober, einem Tag mit 65 Vögeln. Umgekehrt verbirgt die Linie pro Tag das Frühjahr: Von
einem Tag zum nächsten springt die Zahl im Schnitt um 6 Vögel, und erst das Mittel zeigt zwei Buckel
(Mitte April und Mitte Mai).

Die Breite des Fensters ist eine Entscheidung, keine Tatsache. Sieben Tage sind eine übliche Breite
für Tageszahlen, weil sie das Wetter einer Woche glätten. Ein breiteres Fenster glättet stärker, bis
es echte Merkmale verschmilzt (probiere es unten aus). Und ein Mittel der letzten sieben Tage statt der
drei auf jeder Seite hinkt den Daten hinterher: Jeder Gipfel erscheint drei Tage zu spät.

Eine Linie für eine Summe verbirgt, was ihre Teile tun. Die Langstreckenzieher ziehen Ende August
durch, mit dem Gipfel am 27. August. In der Linie aller Vögel ist das ein Buckel auf dem Weg nach
oben, weil die Kurzstreckenzieher die Summe bis Mitte Oktober steigen lassen. Wenn die Teile eigene
Jahreszeiten haben, gib jedem eine eigene Linie (und beschrifte die Linien, damit Farbe nicht das
einzige Signal ist).

## Die Bibliothek zeichnet es

pandas erledigt die Zeitreihenarbeit, bevor irgendeine Bibliothek zeichnet. Mit `"D"` zählt die
Methode <DocLink lib="pandas" api="DataFrame.resample" /> die Fänge pro Kalendertag, und ein Tag ohne
Fang bekommt trotzdem seine Zeile, mit 0. Dann bildet <DocLink lib="pandas" api="Series.rolling" /> mit
`center=True` und `.mean()` das 7-Tage-Mittel und lässt die ersten und letzten drei Tage leer (`NaN`),
weil ihr Fenster über die Saison hinausreicht. Für die Strategien schneidet `.dt.normalize()`
(<DocLink lib="pandas" api="Series.dt.normalize" />) jede Fangzeit auf ihren Tag zu,
dann zählt <DocLink lib="pandas" api="crosstab" /> pro Tag und Strategie, und `asfreq`
(<DocLink lib="pandas" api="DataFrame.asfreq" />) füllt die fehlenden Tage mit 0 auf. matplotlib
zeichnet dann drei Axes mit <DocLink lib="matplotlib" api="axes.Axes.plot" />, das mittlere mit den
Tageszahlen in Grau hinter dem Mittel.

<PythonPanel code={examples.threeViews} />

## Pro Tag, in vier Bibliotheken

Hier ist die Linie pro Tag in allen vier Bibliotheken. Der Code zählt mit einem groupby auf dem Tag
(<DocLink lib="pandas" api="DataFrame.groupby" />; Altair lässt Vega im Browser zählen). Achte darauf,
was das mit den Tagen ohne Fang macht: Sie haben keine Zeile, also auch keinen Punkt, und die Linie
läuft gerade darüber hinweg. Von den 246 Tagen haben 238 einen Punkt. Acht Tage fehlen: An sechs davon
blieben alle Netze wegen starken Regens geschlossen, und am 23. Juni und 9. Juli waren die Netze offen
und fingen nichts. Das Panel oben verwendet `resample`, das diese Tage mit 0 einfügt.

<LibraryPanels code={examples.perDay} />

Ob ein fehlender Tag eine 0 sein soll, ist eine Frage an die Daten, nicht an das Diagramm. Am 23. Juni
waren die Netze 75,5 Netzstunden offen und fingen keinen Vogel: eine echte Null. An einem Tag mit
lauter geschlossenen Netzen hat niemand gezählt, also stimmt 0 auch nicht ganz. Eine Lücke in der Linie
würde sagen: „nicht gemessen“. Kapitel 10 kommt darauf zurück, wenn die Fänge durch die Netzstunden
geteilt werden.

<TryThis>

- Lösche im ersten Panel `center=True` aus der Zeile `daily.rolling(…)`. Das Mittel nimmt dann jeden
  Tag mit den sechs davor, und sein Oktobergipfel rückt vom 13. auf den 16. Oktober, drei Tage hinter
  die Daten.
- Ändere beide `rolling(7,` in `rolling(29,` (etwa ein Monat). Die beiden Frühjahrsbuckel verschmelzen
  zu einem, der am 4. Mai seinen Gipfel hat, zwischen den beiden, und das Herbstmaximum sinkt auf 56
  Vögel pro Tag am 2. Oktober, zwölf Tage vor dem Fall.
- Ersetze im **plotly**-Panel `captures.groupby("day")` durch `captures.resample("D", on="day")`. Die
  Linie hat dann alle 246 Tage und fällt achtmal auf 0.

</TryThis>

**Fazit:** Für Veränderung über die Zeit kommt die Zeit auf x, und eine Linie verbindet die Punkte.
Entscheide dann, wie stark du glättest (gar nicht, um einzelne Tage zu sehen, mit einem gleitenden
Mittel, um den Verlauf zu sehen), und ob eine Linie oder eine pro Teil deine Frage beantwortet. Und
prüfe, was deine Zahlen an Tagen ohne Daten tun.
