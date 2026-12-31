<script>
	import Lesson from './Lesson.svelte';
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

<TryThis>

- Verfolg in der Lektion N01 durch die vier Maße: 1., 1., 3., 7. Platz. Dann N03: 3., 4., 8., 5. Welche
  Netze bewegen sich kaum?
- Ersetz im matplotlib-Feld jedes `"per_100h"` durch `"per_1000mh"`. N01 ist jetzt Siebter, hinter
  N08 und fünf 12-m-Netzen. Pass Titel und Achsenbeschriftung an.
- Entfern im Altair-Feld `, sort="-y"` (schreib `x="net_id:N"`). Die Balken stehen wieder von N01 bis
  N12, und um das beste Netz zu finden, musst du jeden Balken lesen.

</TryThis>

**Fazit:** Ranke nach einer Rate, nicht nach einer Anzahl, wann immer die Dinge, die du rankst,
verschieden viele Gelegenheiten hatten, gezählt zu werden. Nenn den Nenner im Titel oder an der Achse.
Prüf dann, was einen anderen sinnvollen Nenner übersteht. Das ist der Befund, und was sich ändert,
hängt von deiner Wahl ab.
