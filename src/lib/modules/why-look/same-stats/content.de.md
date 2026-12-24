<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Eine Tabelle mit Kennzahlen wirkt wie eine Beschreibung der Daten. Sie beschreibt aber nur einige
**Eigenschaften** der Daten: wo ihre Mitte liegt, wie weit sie streuen, wie stark zwei Spalten
zusammenhängen. Datensätze, die sich in allem anderen unterscheiden, können genau diese Eigenschaften teilen.
Den Unterschied siehst du nur, wenn du hinschaust.

Die Stationsleitung von Skerryholm stellt allen neuen Freiwilligen ein Rätsel. Vier Netze, A bis D, je elf
Morgen: die Windstärke bei Sonnenaufgang (`wind_kn`) und die Vögel pro 10 Netzstunden (`birds`). „Welches Netz
verhält sich anders?" Die Zahlen stammen nicht aus der Beringung dieses Jahres. Es sind die vier Datensätze,
die der Statistiker Francis Anscombe 1973 genau für diese Lektion gebaut hat, heute bekannt als
**Anscombes Quartett**.

## Du bist dran: vier Netze, ein Satz Kennzahlen

Die Tabelle unter den Diagrammen zeigt die Kennzahlen jedes Netzes. Jedes Netz hat einen mittleren Wind von
9,00 Knoten mit einer Standardabweichung von 3,32, im Mittel 7,50 Vögel mit einer Standardabweichung von 2,03,
eine Korrelation von r = 0,82 und dieselbe Regressionsgerade, y = 3,00 + 0,500·x. Sie stimmen auf zwei
Nachkommastellen überein. Zuerst zeigen die Diagramme nur, was diese Zahlen beschreiben: eine Gerade, viermal.
Dann schalte auf **Die Morgen** um.

<Lesson />

**A** ist das, was die Zahlen nahelegen: eine Punktwolke um eine steigende Gerade. **B** ist eine glatte
Kurve. Die Vögel nehmen mit dem Wind bis etwa 11 Knoten zu und darüber wieder ab. Eine Gerade ist hier das
falsche Modell, so gut r = 0,82 auch klingt. **C** liegt genau auf einer Geraden, bis auf einen Morgen, und
dieser eine Punkt kippt die Gerade und drückt r unter 1. **D** hat gar keinen Zusammenhang: zehn Morgen mit
8 Knoten und ein stürmischer Morgen mit 19. Dieser eine Punkt allein erzeugt die Steigung und die Korrelation.

Klicke Punkte an, um sie wegzulassen, und beobachte die Tabelle. In A verschiebt kein einzelner Morgen r um
mehr als 0,07. In C und D ändert ein Morgen alles. Eine Kennzahl verrät dir nicht, welche Art von Daten du
vor dir hast.

## Die Bibliothek zeichnet es

pandas bestätigt die Zahlen. <DocLink lib="pandas" api="DataFrame.groupby" /> teilt die Tabelle nach Netz auf,
`agg(["mean", "std"])` (<DocLink lib="pandas" api="api.typing.DataFrameGroupBy.agg" />) liefert Mittelwerte und
Standardabweichungen, und die Korrelation je Netz kommt vom
gruppierten <DocLink lib="pandas" api="api.typing.SeriesGroupBy.corr" />. Dann zeichnet seaborns
Funktion <DocLink lib="seaborn" api="lmplot" /> ein Feld pro Netz (`col="net"`, mit `col_wrap=2` zwei pro Zeile),
jedes mit seinen Punkten und seiner angepassten Geraden. `ci=None` lässt das Konfidenzband um die Gerade weg:

<PythonPanel code={examples.quartet} />

Die ausgegebene Tabelle zeigt viermal dieselben Zahlen. Das Bild erzählt vier verschiedene Geschichten.

<TryThis>

- Lass in der Lektion den Morgen von C mit 13 Knoten und 12,74 Vögeln weg. Die übrigen zehn liegen auf einer
  Geraden: r = 1,00, und die Gerade wird zu y = 4,01 + 0,345·x.
- Lass den stürmischen Morgen von D mit 19 Knoten weg. Die zehn übrigen haben alle 8 Knoten: Der Wind
  variiert nicht, also gibt es keine Korrelation und keine Gerade (pandas liefert `NaN`). Die Tabelle zeigt
  einen Strich.
- Finde in A den Morgen, der r am stärksten ändert, wenn du ihn weglässt. Es ist der mit 13 Knoten und
  7,58 Vögeln, deutlich unter der Geraden: Ohne ihn steigt r von 0,82 auf 0,89.
- Ergänze im Python-Feld `order=2` in `sns.lmplot(...)`. seaborn passt dann eine Parabel statt einer Geraden
  an, und in B geht sie durch jeden Punkt: Die Morgen von B folgen genau einer Kurve.

</TryThis>

**Fazit:** Kennzahlen beschreiben einige Eigenschaften der Daten, nicht die Daten. Bevor du einem Mittelwert,
einer Standardabweichung oder einer Korrelation traust, zeichne die Punkte, die sie zusammenfassen.
