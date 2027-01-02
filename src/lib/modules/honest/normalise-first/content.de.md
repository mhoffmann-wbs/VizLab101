<script>
	import Lesson from './Lesson.svelte';
	import Funnel from './Funnel.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Eine Anzahl wächst mit allem, was mehr Gelegenheiten zum Zählen schafft: mehr Zeit, mehr Fläche, mehr
Leute, mehr Netze. Wenn du Orte nach einer rohen Anzahl rankst, rankst du sie oft nach ihrer Größe
oder ihrem Aufwand, nicht nach dem, was du gemeint hast. Das Diagramm ist nicht falsch. Es beantwortet
eine andere Frage als die in seinem Titel. Wer durch den Aufwand teilt (normiert), macht aus der
Anzahl eine Rate. Eine Rate braucht aber einen Nenner, und jede Wahl des Nenners beantwortet ihre
eigene Frage.

## Du bist dran: Welches Netz ist das beste?

Skerryholm hat 12 Japannetze in vier Lebensräumen. Sie standen nicht gleich lange offen. Die
Schilfnetze gehen im April hoch und im September wieder herunter. Die Gartennetze öffnen jeden Morgen
als Erste. Wind und Regen schließen Netze tagelang. Die Tabelle `effort` hält fest, wie viele Stunden
jedes Netz an jedem Tag offen war.

<Lesson />

N01 hat die meisten Vögel gefangen, 851, und es war auch am längsten offen: 2.310 Netzstunden. Teil
durch die Tage, die jedes Netz offen war, und die Schilfnetze steigen auf, denn sie standen 165 Tage,
die anderen 240. N01 führt weiter, weil es an einem durchschnittlichen Tag 9,6 Stunden offen ist. Teil
durch die Netzstunden, und N08 führt mit 61,5 Fängen pro 100 Stunden, gegen 36,8 bei N01.
Netzstunden behandeln ein 12-m-Netz noch wie ein 18-m-Netz. Pro 1.000 Meterstunden (Stunden × Meter
Netz) führt weiter N08, und N01 fällt auf den 7. Platz.

„Das vollste Netz“ und „das beste Netz“ sind also verschiedene Netze, und das Diagramm der Anzahlen
beantwortet nur die erste Frage. Es zu zeigen ist nicht falsch. Falsch ist, danach zu ranken und den
Sieger das beste Netz zu nennen. Zwei Dinge kannst du außerdem an der Lektion ablesen. Nur N08 sticht
wirklich heraus. Dahinter liegen die Plätze 2 bis 8 pro 100 Netzstunden zwischen 30,8 und 37,2, die
Ränge dort sind also knapp. Und ein Ergebnis übersteht jeden Nenner: Die drei Dünennetze sind immer die
letzten drei. Ein Muster, das hält, egal wodurch du teilst, ist ein Befund. Eines, das sich mit dem
Nenner ändert, hängt von dieser Wahl ab, also sag, welche du getroffen hast.

## Die Bibliothek zeichnet es

Zuerst die Tabelle: Fänge pro Netz mit <DocLink lib="pandas" api="Series.value_counts" />, Tage und
Stunden aus der Tabelle `effort` mit <DocLink lib="pandas" api="DataFrame.groupby" /> und die drei
Raten als Spalten. Der Index (`net_id`) richtet die Spalten Netz für Netz aus, eine Spalte durch eine
andere zu teilen teilt also die Zahlen jedes Netzes durch seine eigenen.
Mit <DocLink lib="pandas" api="DataFrame.rank" /> und `ascending=False` bekommt jedes Netz auf einmal
seinen Platz nach jedem Maß.

<PythonPanel code={examples.numbers} />

Anzahl und Rate nebeneinander, jeweils sortiert mit <DocLink lib="pandas" api="Series.sort_values" />
und gezeichnet mit <DocLink lib="pandas" api="Series.plot.barh" />. `barh` zeichnet den ersten Wert
unten, wer vom kleinsten an sortiert, bekommt den größten also oben.

<PythonPanel code={examples.sideBySide} />

Das ehrliche Diagramm in vier Bibliotheken: die Netze nach Fängen pro 100 Netzstunden, der höchste
Wert zuerst, mit einem Titel, der den Befund nennt, und einer Achsenbeschriftung, die den Nenner nennt.
matplotlib, seaborn und plotly zeichnen die Balken in der Reihenfolge der Tabelle, deshalb wird `rate`
vorher sortiert. Altair sortiert nominale Werte alphabetisch, wenn du nichts anderes sagst, und
`sort="-y"` (<DocLink lib="altair" api="channels/X" />) ordnet die Netze nach ihrem Balken, den höchsten
zuerst. seaborns <DocLink lib="seaborn" api="barplot" /> mittelt die Zeilen jedes Netzes und zeichnet
ein Konfidenzintervall. Mit einer Zeile pro Netz gibt es nichts zu mitteln, und `errorbar=None` sagt
das.

<LibraryPanels code={examples.libraries} />

## Eine Rate auf wenig Aufwand rauscht

Normieren gleicht die Gelegenheiten zum Zählen aus, nicht das Glück. Drei Fänge in einem Monat hätten
ebenso gut einer oder sechs sein können, und pro 100 Netzstunden sieht dieser Unterschied aus wie
einer zwischen Netzen. Frag also, bevor du eine Rate liest, auf wie vielen Fängen sie beruht. Du
könntest erwarten, dass die Schilfnetze im April die wackligen sind: Sie gehen Mitte April hoch und
stehen nur den halben Monat. Stimmt das?

Jeder Punkt unten ist ein Netz in einem Monat, insgesamt 99. Seine Höhe ist sein Fang geteilt durch
den _erwarteten_ Fang: was sein Lebensraum in diesem Monat pro Netzstunde gefangen hat, mal die Stunden
dieses Netzes. Eine 1 heißt „wie die Netze des Lebensraums“. Fänge verhalten sich ungefähr wie die
Anzahl zufälliger Ereignisse, das Verhältnis hat also einen Standardfehler von 1 geteilt durch die
Wurzel der erwarteten Fänge. Die beiden Linienpaare bei 2 und bei 3 Standardfehlern sind die Ränder
eines Trichterdiagramms (Funnel-Plot): Sie werden schmaler, je mehr Fänge erwartet werden, und ein
Punkt außerhalb weicht stärker von seinem Lebensraum ab, als der Zufall es gern erzeugt. Stell die
x-Achse auf die Netzstunden um und kreise die Gruppen ein.

<Funnel />

Lies es in dieser Reihenfolge:

- **Wenige erwartete Fänge, breite Streuung.** Die 26 Netzmonate, die weniger als 10 Fänge erwarten,
  haben Verhältnisse von 0,17 bis 1,93. Die 14, die 100 oder mehr erwarten, bleiben zwischen 0,78 und
  1,44.
- **Die Stunden sind nicht die Ursache.** Gegen die Netzstunden gibt es keinen Trichter: Die 39
  Netzmonate mit 135 bis 145 Netzstunden erwarten zwischen 2,6 und 145 Fängen. Eine Rate rauscht, weil
  sie auf wenigen Fängen beruht, und die hängen von der Rate ab, nicht nur von den Stunden.
- **Schilf im April ist nicht die wacklige Gruppe.** Jedes der drei Schilfnetze stand etwa 73 Stunden
  und fing 23, 28 und 34 Vögel (31,3 bis 45,9 pro 100 Netzstunden), mit Verhältnissen von 0,81 bis
  1,19, also im Trichter. Der größte relative Ausschlag liegt bei den Dünennetzen im Juni und Juli: je
  etwa 140 Netzstunden, aber nur 1 bis 5 Fänge, Verhältnisse von 0,38 bis 1,93, und alle sechs liegen
  im Trichter. Das ist Zufall, und ein Diagramm nur dieser Raten lädt dazu ein, eine Geschichte
  darüber zu erzählen.
- **Ein Netz fällt wirklich auf.** Die Schilfnetze schwanken in der reinen Rate zwar am stärksten, aber
  wegen N08: Im Mai fing es 77,7 pro 100 Netzstunden, N07 29,2 und N09 31,2. N08 liegt ab Mai in jedem
  Monat über seinem Lebensraum (Verhältnisse 1,32 bis 1,78) und in dreien jenseits von 3
  Standardfehlern. Von den übrigen 81 Netzmonaten liegen nur 5 jenseits von 2 Standardfehlern, etwa so
  viele, wie der Zufall bringt (5 % von 81 sind 4).

Der Trichter trennt also zwei Dinge, die eine Tabelle von Raten vermischt: Unterschiede, die du vom
Zufall nicht unterscheiden kannst (die Dünennetze im Sommer), und einen, den du unterscheiden kannst
(N08). Er gibt dir auch eine Regel für deine eigenen Diagramme: Zeig die Anzahl hinter einer Rate oder
das Band, in das sie gehört, und sei vorsichtig mit den Rängen kleiner Zahlen.

### Die Bibliothek zeichnet es

Die Monatstabelle braucht den Monat jedes `effort`-Datums und jedes `caught_at`
(mit <DocLink lib="pandas" api="to_datetime" />), ein <DocLink lib="pandas" api="DataFrame.groupby" /> je
Netz und Monat und einen Merge mit dem Lebensraum jedes Netzes. Die erwarteten Fänge kommen aus einer
zweiten Gruppierung nach Lebensraum und Monat, deren `transform`
(<DocLink lib="pandas" api="api.typing.DataFrameGroupBy.transform" />) die Summe jeder Gruppe auf jede
Zeile zurückschreibt, damit die Zeile durch sie teilen kann. matplotlib zeichnet die Punkte mit
`scatter` (<DocLink lib="matplotlib" api="axes.Axes.scatter" />), ein Aufruf je Lebensraum, damit jeder einen
Marker und einen Legendeneintrag bekommt, und der Trichter besteht aus vier `plot`-Linien auf einer
logarithmischen Achse (<DocLink lib="matplotlib" api="axes.Axes.set_xscale" />). Die erste Ausgabezeile
ist die Zahl der Netzmonate, die jenseits von 2 und die jenseits von 3 Standardfehlern.

<PythonPanel code={examples.funnel} />

<TryThis>

- Verfolg in der Lektion N01 durch die vier Maße: 1., 1., 3., 7. Platz. Dann N03: 3., 4., 8., 5. Welche
  Netze bewegen sich kaum?
- Ersetz im matplotlib-Feld jedes `"per_100h"` durch `"per_1000mh"`. N01 ist jetzt Siebter, hinter
  N08 und fünf 12-m-Netzen. Pass Titel und Achsenbeschriftung an.
- Entfern im Altair-Feld `, sort="-y"` (schreib `x="net_id:N"`). Die Balken stehen wieder von N01 bis
  N12, und um das beste Netz zu finden, musst du jeden Balken lesen.
- Kreise in der Lektion die Dünennetze im Juni und Juli ein und wechsle zwischen den beiden
  x-Achsen. Die sechs Punkte liegen bei etwa denselben Stunden wie jeder andere Netzmonat, sind aber
  links im Trichter die am stärksten gestreuten, und keiner verlässt ihn.
- Lösch im Trichter-Feld die Zeile `ax.set_xscale("log")`. Die Zellen mit wenigen erwarteten Fängen
  drängen sich am linken Rand, und die breite Öffnung des Trichters, wo die ganze Streuung liegt,
  wird gequetscht.
- Ändere im Trichter-Feld `["habitat", "month"]` in `["month"]` in dem `groupby`, das `transform`
  speist. Jedes Netz wird nun mit der ganzen Insel verglichen, nicht mit seinem Lebensraum, und die
  erste Zeile lautet 99 41 27: Dünen- und Schilfnetze unterscheiden sich nach Lebensraum, und der
  Trichter zeigt es.

</TryThis>

**Fazit:** Ranke nach einer Rate, nicht nach einer Anzahl, wann immer die Dinge, die du rankst,
verschieden viele Gelegenheiten hatten, gezählt zu werden. Nenn den Nenner im Titel oder an der Achse.
Prüf dann, was einen anderen sinnvollen Nenner übersteht. Das ist der Befund, und was sich ändert,
hängt von deiner Wahl ab. Eine Rate ist zudem nur so fest wie die Anzahl darunter: Zeig neben einer Rate auf wenig Aufwand
die Fänge oder das Band, in dem sie liegen kann, und ranke die kleinen nicht. Ein Trichterdiagramm aus
Rate und Anzahl trennt, was der Zufall erklärt, von dem, was er nicht erklärt.
