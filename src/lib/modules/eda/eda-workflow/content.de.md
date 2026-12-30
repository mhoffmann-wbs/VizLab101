<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Explorative Datenanalyse ist eine Schleife, keine Checkliste. Du stellst eine Frage, zeichnest das
Diagramm, das sie beantwortet, und schreibst auf, was du siehst. Was du siehst, wirft die nächste
Frage auf, und diese Frage wählt das nächste Diagramm. Eine Checkliste („ein Histogramm pro Spalte,
dann eine Korrelationsmatrix“) zeichnet jedes Diagramm und fragt nichts. Die Schleife zeichnet wenige
Diagramme, und jedes hat eine Aufgabe.

Dieses Kapitel führt die Fänge von Skerryholm durch diese Schleife. Dieses Modul zeigt eine Runde,
vier Fragen lang, und die Module danach nehmen sich je eine Art von Diagramm vor: eine Spalte, zwei,
viele, Zeit, Ort und die Fehler, die du sehen kannst.

## Du bist dran: vier Fragen

Jede Runde gibt dir eine Frage und das Diagramm, das sie beantwortet. Wähl die Aussage, die das
Diagramm stützt. Die richtige kommt mit ihren Zahlen in dein Protokoll und öffnet die nächste Frage.

<Lesson />

Schau, wie jede Runde aus der vorigen kam:

- **Das erste Diagramm hatte keine besondere Frage**: Vögel pro Tag, der Überblick. Es zeigte die
  Jahreszeiten und einen Tag, der nicht passte: den 14. Oktober mit 286 Vögeln, gegen einen Median
  von 14.
- **Ein Ausreißer ist eine Frage, keine Löschung.** Ein Tag mit dem Zwanzigfachen des Medians könnte
  ein doppelt eingetippter Stapel sein. Das zweite Diagramm prüft das: 11 Arten, 278 davon
  Kurzstreckenzieher, die Vögel des Oktobers. Ein Duplikat sähe aus wie ein einzelner Stapel, ein
  falsches Datum wie eine andere Jahreszeit.
- **Die Antwort kam aus einer anderen Tabelle.** Die Fänge allein können nicht sagen, warum die
  Vögel kamen. Die Wettertabelle kann es: drei Tage Ostwind, dann ein ruhiger, trüber Morgen mit
  3 km Sicht.
- **Dann zurück zum ganzen Jahr**, mit dem, was du gelernt hast: nach Zugstrategie geteilt, sind die
  vollen Monate zwei Zugwellen, und die Langstreckenzieher kommen im Frühjahr später und ziehen im
  Herbst früher.

Das Protokoll zählt so viel wie die Diagramme. Es hält fest, was du gefunden hast, mit Zahlen, und
welche Fragen noch offen sind. Hier sind es zwei: Bringt Ostwind auch an anderen Tagen Vögel, und
wie viele Vögel pro Netzstunde, wenn der vollste Tag weniger Netzstunden hatte als die meisten?

## Die Bibliothek zeichnet es

Im Code ist die Schleife ein Notebook: eine Zelle pro Frage. Hier teilen sich die vier Runden eine
Abbildung, angelegt mit <DocLink lib="matplotlib" api="pyplot.subplots" /> als 2×2-Raster, und jede
Runde gibt die Zahlen aus, auf denen ihr Befund ruht:

1. Fänge pro Tag: `groupby("day").size()` (<DocLink lib="pandas" api="api.typing.DataFrameGroupBy.size" />),
   nachdem <DocLink lib="pandas" api="Series.dt.normalize" /> jeden Zeitstempel auf seinen Tag
   gekürzt hat, gezeichnet mit <DocLink lib="matplotlib" api="axes.Axes.plot" />, und die drei
   vollsten Tage aus <DocLink lib="pandas" api="Series.nlargest" />.
2. Die Vögel des 14. Oktober, gezählt von seaborns <DocLink lib="seaborn" api="countplot" />, mit
   der Zugstrategie als `hue`; die Strategie kommt aus der Artentabelle
   über <DocLink lib="pandas" api="DataFrame.merge" />.
3. Die Woche darum aus der Wettertabelle, ausgewählt mit <DocLink lib="pandas" api="Series.between" />:
   die Sicht als Balken (<DocLink lib="matplotlib" api="axes.Axes.bar" />), die Windrichtung
   darübergeschrieben (<DocLink lib="matplotlib" api="axes.Axes.text" />).
4. Fänge pro Monat und Strategie als Linien, mit seaborns <DocLink lib="seaborn" api="lineplot" />,
   und dieselben Zahlen als Tabelle aus <DocLink lib="pandas" api="crosstab" />.

<PythonPanel code={examples.loop} />

<TryThis>

- Ändere in Runde 2 das Datum auf `"2026-10-15"`. Der Tag nach dem „Fall“ hat noch 157 Vögel, 155 davon
  Kurzstreckenzieher: Viele der Vögel bleiben einen Tag, bevor sie weiterziehen.
- Gibt es einen solchen Tag im Frühjahr? Füg `print(per_day[per_day.index.month == 5].nlargest(3))`
  hinzu. Der vollste Tag im Mai ist der 17. Mai, mit 37 Vögeln. Nichts im Frühjahr kommt an den „Fall“
  heran.
- `print((per_day >= 100).sum())` zählt die Tage mit 100 Vögeln oder mehr. Es sind zwei, und beide
  stehen in deinem Protokoll.

</TryThis>

**Fazit:** Beginn mit einem Überblick und lass dann jeden Befund die nächste Frage wählen. Behandle
einen Ausreißer als Frage, such seine Ursache in einer anderen Tabelle und schreib auf, was du
gefunden hast und was noch offen ist.
