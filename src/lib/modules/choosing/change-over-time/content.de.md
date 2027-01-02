<script>
	import Lesson from './Lesson.svelte';
	import Weeks from './Weeks.svelte';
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
würde sagen: „nicht gemessen“. Der letzte Abschnitt dieser Seite macht das, wenn er die Fänge durch die
Netzstunden teilt.

## Wochen oder beliebige sieben Tage?

Eine Linie pro Tag ist unruhig, also könntest du sie pro Woche summieren: 36 Balken statt 246 Punkte.
Aber eine Kalenderwoche hat Grenzen, und wo sie liegen, entscheidest du, nicht die Vögel. Die
Methode <DocLink lib="pandas" api="Series.resample" /> von pandas beendet mit `"W"` jede Woche an einem
Sonntag (`"W"` ist `"W-SUN"`) und beschriftet sie mit diesem Sonntag; `"W-WED"` beendet sie an einem
Mittwoch. Eine zentrierte 7-Tage-Summe hat keine Grenze: Jeder Tag bekommt die sieben Tage um ihn herum.

## Du bist dran: Wo endet die Woche?

Wechsle den Tag, an dem die Wochen enden, und beobachte den stärksten Balken und den ersten und letzten.

<Weeks />

- **Die stärkste Woche hängt an der Grenze.** Der Fall vom 14. Oktober (286 Vögel) und der Tag danach
  (157) machen zwei Drittel ihrer Woche aus. Wochen mit Ende am Sonntag legen beide in den 12. bis 18.
  Oktober: 647 Vögel. Wochen mit Ende am Mittwoch schneiden zwischen ihnen: Der 8. bis 14. Oktober hat
  550, und die nächste Woche bekommt die 157. Über die sieben Möglichkeiten hat die stärkste Woche
  zwischen 550 und 681 Vögel.
- **Beliebige sieben Tage verpassen ihn nie.** Die zentrierte 7-Tage-Summe erreicht am 13. Oktober
  (10. bis 16. Oktober) 681, so viel wie die beste Woche, die eine Grenze liefert (Wochen mit Ende am
  Freitag), weil sie jedes Fenster ausprobiert.
- **Der erste und der letzte Balken sind gekappt.** Der 15. März 2026 ist ein Sonntag, also hat mit
  `"W"` die erste Woche einen Tag der Saison und 1 Vogel: ein Balken, der wie eine leere Woche aussieht.
  Wochen mit Ende am Samstag kappen stattdessen das andere Ende, mit einem letzten Balken von 1 Tag. Ein
  kurzer Balken am Rand ist oft eine kurze Woche, keine ruhige.

## Die Bibliothek zeichnet es: Wochen

`resample(rule).sum()` summiert jede Woche, und `.size()` zählt ihre Tage; `rolling(7,
center=True).sum()` macht die 7-Tage-Summe. pandas setzt jede Woche an ihren letzten Tag, also schiebt
das Skript jeden Balken zurück, sodass er einen halben Tag vor seinem ersten Tag beginnt, und macht ihn
so breit wie die Tage, die er enthält (`align="edge"` in der
Methode <DocLink lib="matplotlib" api="axes.Axes.bar" />). Ohne das stünden die Balken eine Woche zu spät,
rechts von den Tagen, die sie summieren.

<PythonPanel code={examples.weekly} />

## Pro Netzstunde: eine Rate mit Lücken

Eine Zahl hängt auch davon ab, wie lange die Netze offen waren. Teile die Fänge jedes Tages durch seine
Netzstunden (die Summe über die Netze in `effort.csv`), und die Rate pro 100 Netzstunden sagt, wie
stark der Tag bei gleichem Aufwand war. Am 14. Oktober kamen 286 Vögel in 54 Netzstunden: 529,6 pro
100 Netzstunden. An den sechs Tagen mit lauter geschlossenen Netzen gibt es keine Aufwandszeile, die
Division ergibt `NaN`, und die Linie hat eine Lücke: nicht gemessen. Der 23. Juni bleibt eine 0: 75,5
Netzstunden und kein Vogel.

Ein gleitendes Mittel muss entscheiden, was es mit diesen Lücken macht. `rolling(7,
center=True).mean()` von pandas braucht alle sieben Werte, also leert jeder geschlossene Tag das Mittel
jedes Fensters, in dem er liegt: 37 Tage bekommen kein Mittel (sechs an den beiden Enden der Saison, der
Rest um die Lücken). Altairs
Methode <DocLink lib="altair" guide="transform/window" /> mit `frame=[-3, 3]` mittelt die Werte, die das
Fenster hat: Es überspringt die Lücken und mittelt an den Enden der Saison weniger Tage. Seine Linie
hat keine Lücke und erreicht am 13. Oktober ihren Gipfel mit 186,4. Die Rate zeichnet Altair auch mit
Lücke, weil Vega-Lite eine Linie dort unterbricht, wo ein Wert `null` ist.

<PythonPanel code={examples.rate} />

<TryThis>

- Lösche im ersten Panel `center=True` aus der Zeile `daily.rolling(…)`. Das Mittel nimmt dann jeden
  Tag mit den sechs davor, und sein Oktobergipfel rückt vom 13. auf den 16. Oktober, drei Tage hinter
  die Daten.
- Ändere im ersten Panel beide `rolling(7,` in `rolling(29,` (etwa ein Monat). Die beiden Frühjahrsbuckel verschmelzen
  zu einem, der am 4. Mai seinen Gipfel hat, zwischen den beiden, und das Herbstmaximum sinkt auf 56
  Vögel pro Tag am 2. Oktober, zwölf Tage vor dem Fall.
- Ersetze im **plotly**-Panel `captures.groupby("day")` durch `captures.resample("D", on="day")`. Die
  Linie hat dann alle 246 Tage und fällt achtmal auf 0.

- Ändere im Panel **Wochen** `rule = "W"` in `rule = "W-WED"`. Die stärkste Woche ist dann der 8.
  bis 14. Oktober mit 550 Vögeln, und die 157 vom 15. Oktober gehen in die nächste Woche. Mit `"W-FRI"`
  ist es der 10. bis 16. Oktober mit 681, so viel wie die 7-Tage-Summe.
- Ergänze im Panel **Rate** `min_periods=1` in `rolling(7, center=True)`. pandas mittelt dann, was das
  Fenster hat, kein Tag bleibt ohne Mittel, und seine Zahlen sind die von Altair.
- Ändere im Panel **Rate** `frame=[-3, 3]` in `frame=[-6, 0]` (der Tag und die sechs davor). Der Gipfel
  des Mittels rückt vom 13. auf den 16. Oktober, drei Tage nach dem Fall.

</TryThis>

**Fazit:** Für Veränderung über die Zeit kommt die Zeit auf x, und eine Linie verbindet die Punkte.
Entscheide dann, wie stark du glättest (gar nicht, um einzelne Tage zu sehen, mit einem gleitenden
Mittel, um den Verlauf zu sehen), und ob eine Linie oder eine pro Teil deine Frage beantwortet. Und
prüfe, was deine Zahlen an Tagen ohne Daten tun. Eine Wochensumme hängt davon ab, wo die Woche endet,
und ihr erster und letzter Balken können kurze Wochen sein; eine gleitende Summe hat keine Grenze. Teile
durch den Aufwand, um Tage zu vergleichen, lass eine Lücke, wo niemand gezählt hat, und wisse, ob dein
gleitendes Mittel Lücken überspringt (Altairs Fenster) oder ausbreitet (`rolling` von pandas).
