<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Jedes Diagramm beantwortet eine Frage, ob beim Zeichnen jemand über die Frage nachgedacht hat oder nicht. Dieselbe
Tabelle kann dir ein Dutzend solider Diagramme liefern, und jedes beantwortet etwas anderes. Der erste Schritt
ist also nicht „Welches Diagramm sieht gut aus?“, sondern „Was will ich wissen?“. Wenn die Frage klar ist,
ergibt sich das Diagramm meist von selbst.

Die meisten Fragen an einen Datensatz gehören zu einigen wenigen Arten. Du **vergleichst** Werte zwischen
Gruppen. Du schaust, wie eine Variable **verteilt** ist. Du suchst einen **Zusammenhang** zwischen zwei
Variablen. Du fragst, wie sich ein Ganzes aus Teilen **zusammensetzt**. Oder du verfolgst einen **Verlauf**
über die Zeit. Kapitel 1 hat ein Modul für jede Art. Hier begegnest du allen fünf auf einmal.

## Du bist dran: Welches Diagramm beantwortet die Frage?

Wähle eine Art von Frage. Darunter stehen drei Diagramme aus den Skerryholm-Daten, ohne Titel gezeichnet. Alle
drei sind korrekte Diagramme, aber nur eines beantwortet die Frage. Wähle es aus. Danach sagt dir jedes
Diagramm, welche Frage es tatsächlich beantwortet.

<Lesson />

Die falschen Diagramme sind keine schlechten Diagramme. Die Netzstunden pro Netz sind eine gute Antwort auf
„Welches Netz war am längsten offen?“. Die Heatmap aus Netzen und Kürzeln der Beringenden ist eine gute Antwort auf „Wer hat
wo beringt?“. Sie sind nur keine Antworten auf „Welches Netz hat die meisten Vögel gefangen?“. Ein Diagramm,
das eine benachbarte Frage beantwortet, ist der häufigste Fehler, weil es passend aussieht: Es zeigt die
richtigen Spalten, nur in der falschen Anordnung.

Schau dir auch die Frage zur Verteilung an. Der mittlere Flügel je Art beantwortet „Welche Art hat längere
Flügel?“, und das liegt nah an der Frage. Aber ein Balken pro Art kann keine Streuung zeigen. Nur das
Histogramm zeigt, dass die beiden Arten zwei getrennte Gipfel bilden.

Unter den fünf Fragen ist Platz für eine sechste, deine eigene. Schreib sie zuerst auf und bau dann ihr
Diagramm im Diagramm-Baukasten, der sich mit deiner Frage als Titel öffnet. Ist das Diagramm fertig, lies
den Titel noch einmal: Beantwortet das Diagramm ihn?

## Die Bibliothek zeichnet es

Hier ist die Antwort auf die letzte Frage, die Netzstunden pro Tag über die Saison, in allen vier Bibliotheken.
Jede braucht die Stunden pro Tag aufsummiert, und sie tun das an verschiedenen Stellen:

- **matplotlib**, **seaborn** und **plotly** zeichnen die Zahlen, die sie bekommen, also summiert pandas
  vorher: `groupby("date")` (<DocLink lib="pandas" api="DataFrame.groupby" />) und dann `sum()` auf der
  Spalte (<DocLink lib="pandas" api="api.typing.SeriesGroupBy.sum" />). Die Linie zeichnet dann
  matplotlibs <DocLink lib="matplotlib" api="axes.Axes.plot" />, seaborns
  Funktion <DocLink lib="seaborn" api="lineplot" /> oder plotlys <DocLink lib="plotly" api="express.line" />.
  seaborn würde ein Konfidenzband hinzufügen, wenn der Code nicht `errorbar=None` übergäbe.
- **Altair** summiert in der Kodierung: `sum(net_hours)` auf dem y-Kanal, mit dem
  Mark <DocLink lib="altair" guide="marks/line" label="mark_line" /> für die Linie.

<LibraryPanels code={examples.libraries} />

<TryThis>

- Beantworte alle fünf Fragen. Geh dann zurück zur Frage nach dem Vergleich: Zwei ihrer Diagramme setzen N01
  an die Spitze, die Fänge und die Netzstunden. N01 hat die meisten Vögel gefangen, weil es am längsten offen
  war. Welches Netz pro offene Stunde am meisten fängt, ist eine andere Frage, und Kapitel 10 beantwortet sie.
- Fahre im **plotly**-Feld mit der Maus über die Linie und finde den Tag mit dem meisten Aufwand. Es ist der 5. August, mit 81 Netzstunden.
- In der Lektion zeigt das Diagramm des Aufwands keine Linie vor dem 15. März oder nach dem 15. November. Die
  Station beringt von Mitte März bis Mitte November. An 6 dieser 246 Tage war gar kein Netz offen.

</TryThis>

**Fazit:** Schreib die Frage auf, bevor du das Diagramm wählst. Prüf das fertige Diagramm dann daran:
Beantwortet es diese Frage oder eine benachbarte?
