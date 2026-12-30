<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Die Schleife am Anfang dieses Kapitels endete mit einem Protokoll, und zwei Fragen darin waren
noch offen. War der 14. Oktober nur deshalb so stark, weil die Netze lange offen waren? Und bringt
Ostwind auch an anderen Tagen Zugvögel? Beide begannen als Muster: ein hoher Balken und drei Tage
Ostwind davor. Ein Muster ist etwas, das du gesehen hast. Eine Frage, die du prüfen kannst, sagt,
was du womit vergleichst und wie du es misst.

Eine lockere Frage bekommt eine lockere Antwort, manchmal eine falsche. Eine genaue Frage nennt vier
Dinge:

- **welche Fälle** sie betrifft (alle Tage oder nur die, an denen der Effekt überhaupt auftreten
  kann),
- **das Maß** (eine Anzahl, eine Rate oder ein Wert gegen eine Basis),
- **den Vergleich** (was gegen was, und wann: am selben Tag oder am Vortag),
- **was sie weglässt** (der Fall, aus dem die Frage kam, beweist nichts über die anderen).

## Die erste Frage: der Aufwand

Der stärkste Tag könnte nur deshalb stark sein, weil mehr Netze länger offen waren. Dann misst die
Anzahl das Fangen, nicht die Vögel. Prüfen lässt sich das, indem du durch den Aufwand teilst: Vögel
pro 100 Netzstunden.

Am 14. Oktober waren die Netze 54 Netzstunden offen, weniger als am Median-Beringungstag (69). Pro
100 Netzstunden sticht der Tag also noch stärker heraus: 530 Vögel gegen 25,7 am Mediantag, der
erste aller 240 Beringungstage. Zweiter ist der Tag danach, der 15. Oktober, mit 283. Der Aufwand
erklärt den Fall nicht. Pro Einheit Aufwand zu zählen ist eine Prüfung, die du wieder brauchen
wirst: Kapitel 10 macht eine Regel daraus.

## Du bist dran: die zweite Frage, auf vier Arten

Fang mit der lockersten Fassung der Frage an: alle Beringungstage, Zugvögel pro 100 Netzstunden (die
Standvögel ziehen nicht, also zählen sie hier nicht), der Wind am selben Tag, und der 14. und 15.
Oktober sind dabei. Jeder Streifen enthält die Tage einer Windrichtung, mit ihrem Median als Strich;
die drei östlichen Richtungen sind hinterlegt. Die Tabelle vergleicht die Ostwindtage mit dem Rest.
Mach die Frage dann genau, einen Schalter nach dem anderen, und sieh dir die Antwort an.

<Lesson />

**Locker gefragt lautet die Antwort „kaum“.** An Ostwindtagen fängt der Mediantag 25,7 Zugvögel pro
100 Netzstunden, an den anderen 23,6: 1,09-mal so viele. Lass den Fall weg, und es sinkt auf 1,05.
Würdest du hier aufhören, schriebst du, dass Ostwind keinen Unterschied macht.

**Welche Tage?** Ostwind weht an 20 der 28 Beringungstage im Juni, und der Mediantag im Juni fängt
überhaupt keinen Zugvogel: Im Juni gibt es keinen Zug, den irgendein Wind bringen könnte. Beschränk
die Frage auf die Monate des Zugs (April, Mai und August bis Oktober), und die Ostwindtage fangen
55,8 gegen 29,5, 1,89-mal so viele.

**Gegen was?** Dieses Verhältnis ist jetzt zu groß. Die meisten Ostwindtage dieser Monate fallen in
den September und Oktober, die beiden stärksten Monate, also würden sie bei jedem Wind mehr fangen.
Miss jeden Tag gegen den Mediantag seines eigenen Monats, und die Ostwindtage kommen auf das
1,29-Fache ihres Monats, der Rest auf das 0,94-Fache: ein Verhältnis von 1,38.

**Wann?** Die Zugvögel brechen abends in Norwegen und Schweden auf und überqueren die Nordsee
nachts. Ein Wind, der ihnen hilft, weht am Tag, bevor sie ankommen. Nimm den Wind des Vortags, und
die Tage nach Ostwind fangen das 1,45-Fache des Mediantags ihres Monats, der Rest das 0,92-Fache:
1,57-mal so viele. Tage nach NE, E und SE liegen alle über 1 (1,48, 1,76 und 1,20); W und NW liegen
bei 0,80 und 0,82.

Schreib die Frage jetzt als Satz, der alle vier Teile nennt: _Fangen im April, Mai und August bis
Oktober Tage nach Ostwind mehr Zugvögel pro 100 Netzstunden als der Mediantag ihres Monats, ohne
den 14. und 15. Oktober?_ Die Antwort: ja, etwa anderthalbmal so viele. Der Fall war keine
Ausnahme. Er war der stärkste Fall von etwas, das bei jedem Ostwind passiert.

## Die Bibliothek zeichnet es

Die Notebook-Seite beantwortet beide Fragen:

1. Eine Zeile pro Beringungstag: die Netzstunden aus der Aufwandstabelle summiert, dann Vögel und
   Zugvögel pro Tag gezählt (<DocLink lib="pandas" api="api.typing.DataFrameGroupBy.size" />) und
   mit <DocLink lib="pandas" api="Series.reindex" /> an den Beringungstagen ausgerichtet, wobei ein
   Tag ohne Vogel als 0 zählt.
2. Die erste Frage: Vögel pro 100 Netzstunden, die drei höchsten Tage
   aus <DocLink lib="pandas" api="DataFrame.nlargest" />, der Median-Beringungstag
   aus <DocLink lib="pandas" api="DataFrame.median" />.
3. Die zweite Frage, jeder Teil eine Codezeile. Der Wind des Vortags kommt
   aus <DocLink lib="pandas" api="Series.shift" /> auf der Wettertabelle, die jeden Tag des Jahres
   enthält. Die Monate kommen aus `index.month` (<DocLink lib="pandas" api="DatetimeIndex.month" />)
   und `isin`, der Fall geht mit <DocLink lib="pandas" api="DataFrame.drop" />, und der Monatsmedian
   jedes Tages kommt aus `transform("median")`. Eine letzte Tabelle vergleicht die beiden Gruppen
   Monat für Monat (<DocLink lib="pandas" api="Series.unstack" />).
4. Das Diagramm: seaborns <DocLink lib="seaborn" api="stripplot" /> mit den Ostwindtagen als `hue`,
   der Median jeder Richtung aus <DocLink lib="seaborn" api="pointplot" /> mit
   `estimator="median"` und eine Linie bei 1 aus <DocLink lib="matplotlib" api="axes.Axes.axhline" />.

<PythonPanel code={examples.questions} />

Die Tabelle nach Monaten ist eine eigene Prüfung. In jedem Monat mit Ostwindtagen waren die Tage
danach stärker: Mai 33,7 gegen 19,8 Zugvögel pro 100 Netzstunden, September 56,6 gegen 30,6,
Oktober 94,6 gegen 45,7. Im April und August folgte kein Beringungstag auf Ostwind, also sind diese
Zellen leer (NaN). Ein Effekt, der in jeder Gruppe einzeln auftritt, kommt nicht vom Mischen der
Gruppen.

<TryThis>

- Lösch `.shift(1)`, sodass jeder Tag seinen eigenen Wind bekommt. Die Ostwindtage kommen auf das
  1,29-Fache des Medians ihres Monats, der Rest auf das 0,94-Fache: Der Effekt ist da, aber
  schwächer.
- Lösch den Aufruf `.drop(...)`, sodass der 14. und 15. Oktober mitzählen. Die Mediane bleiben bei
  1,45 und 0,92: Die Antwort hängt nicht vom Fall ab.
- Ändere `["vs_month"]` in der Zeile mit `agg` zu `["rate"]`. Die Ostwindtage fangen 61,0 Zugvögel
  pro 100 Netzstunden, der Rest 28,6: mehr als doppelt so viele, weil die Monate wieder gemischt
  sind.

</TryThis>

Die Antworten werfen die nächsten Fragen auf, und die brauchen andere Werkzeuge. Ist 1,57 mehr als
Zufall? Wind kommt in Phasen von mehreren Tagen, also würde ein Mischen einzelner Tage den Zufall zu
klein aussehen lassen. Welche Arten bringt der Ostwind? Hält starker Westwind Vögel fern? Und
für Leserinnen und Leser muss der Befund noch ein Diagramm werden, das ihn sagt: die Arbeit des
nächsten Kapitels.

**Zum Mitnehmen:** Mach aus jedem Muster eine Frage, die die Fälle, das Maß, den Vergleich und das
Weggelassene nennt. Teile durch den Aufwand, bevor du Anzahlen vergleichst. Vergleiche jeden Fall
mit seiner eigenen Basis, damit ein starker Monat nicht als Effekt durchgeht. Frag, wann eine
Ursache wirkt, nicht nur, ob sie wirkt. Und lass den Fall weg, der dich auf die Idee gebracht hat.
