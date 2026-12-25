<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Farbe ist ein Weg, eine Kategorie zu zeigen: Jede Gruppe bekommt ihre eigene Farbe, und alle Gruppen
teilen sich ein Diagramm. Eine **Facette** ist der andere Weg: Jede Gruppe bekommt ihr eigenes kleines
Diagramm, und die Diagramme teilen sich alles andere (das Mark, die Kodierungen, die Achsen). Die
Felder stehen nebeneinander, und das Auge vergleicht sie wie Bilder einer Serie. Eine solche Reihe
von Feldern heißt auch **Small Multiples**.

In der Grammatik ist eine Facette ein weiterer Kanal. In Altair ergänzt du `column="strategy:N"` in
der Kodierung, so wie du `color=` ergänzen würdest, und jeder Wert von `strategy` bekommt ein eigenes
Feld. Die Felder teilen sich ihre Skalen: eine x-Achse und eine y-Achse für alle. Das ist der
Standard, weil Höhen so über die Felder hinweg vergleichbar bleiben. Du kannst jedem Feld stattdessen
eine eigene Skala geben, und um diese zweite Entscheidung geht es in diesem Modul.

## Du bist dran: drei Strategien über die Saison

Die Vögel auf Skerryholm folgen drei Strategien. Langstreckenzieher überwintern südlich der Sahara,
Kurzstreckenzieher in Westeuropa, und Standvögel bleiben das ganze Jahr auf der Insel. Die Lektion
zählt die Fänge jeder Strategie pro Monat (4.499 in der Saison) und zeichnet sie auf drei Arten.

<Lesson />

- **Ein Feld, Farbe:** die Überlagerung. Den Zeitpunkt vergleichst du direkt, weil alle drei Linien
  eine Monatsachse teilen: Langstreckenzieher gipfeln im Mai (356) und im August (601),
  Kurzstreckenzieher im April (444) und im Oktober (1.338). Aber die Linien kreuzen sich, du schlägst
  jede Farbe in der Legende nach, und die Standvögel, 82 Fänge in ihrem stärksten Monat, liegen flach
  am Boden.
- **Facetten, gemeinsames y:** ein Feld pro Strategie, alle auf einer y-Skala von 0 bis 1.400. Jede
  Linie hat jetzt ein Feld für sich und braucht keine Farbe, und eine Höhe bedeutet in jedem Feld
  dieselbe Zahl. Der stärkste Monat der Standvögel erreicht 6 % der Höhe. Das ist ehrlich, und es ist
  auch alles, was du von ihnen siehst.
- **Facetten, eigenes y:** Die y-Skala jedes Felds passt sich an seine eigene Linie an (0 bis 650,
  0 bis 90, 0 bis 1.400). Die Standvögel bekommen eine Form: einen Sommerbuckel im Juli (82) und
  August (79), wenn die Jungvögel des Jahres unterwegs sind. Der Preis: Jeder Gipfel reicht jetzt bis
  91 bis 96 % seines Felds, und 82 Fänge wirken so groß wie 1.338. Bei unabhängigen Skalen musst du
  die y-Achse jedes Felds lesen.

Keine der beiden Skalen ist falsch. Eine gemeinsame Skala beantwortet „Welche Gruppe ist größer?“,
eine unabhängige „Welche Form hat jede Gruppe?“. Der Titel oder der Text sollte sagen, für welche
Frage das Diagramm gedacht ist.

## Die Bibliothek zeichnet es

matplotlib kennt keine Facetten: Du legst mit <DocLink lib="matplotlib" api="pyplot.subplots" /> ein
Axes pro Gruppe an und zeichnest in jedes dasselbe Diagramm. `sharey=True` gibt den Axes eine
gemeinsame y-Skala. Das Snippet zählt die Fänge pro Monat und Strategie
mit <DocLink lib="pandas" api="api.typing.DataFrameGroupBy.size" />, macht die Strategien
mit <DocLink lib="pandas" api="Series.unstack" /> zu Spalten und zeichnet die Schleife zweimal: mit
und ohne gemeinsames y.

<PythonPanel code={examples.loop} />

Die Ausgabe ist die Tabelle, die die Felder zeichnen. `unstack(fill_value=0)` schreibt eine 0, wo eine
Strategie keinen Fang hatte (Langstreckenzieher im März, Kurzstreckenzieher im Juli). Die Diagramme
der Engine lassen diese Monate weg, ihre Linien verbinden also die Nachbarmonate, statt auf 0 zu
fallen. Sieh dir in der zweiten Abbildung das Feld der Standvögel an: matplotlib beginnt die y-Achse
eines Liniendiagramms nicht bei 0, deshalb reicht seine Achse von etwa 5 bis 86, und die ruhigsten
Monate (9 Fänge) liegen am Boden.

Hier sind die Facetten mit eigenen y-Skalen in allen vier Bibliotheken. Jede nennt den Schalter
anders. In matplotlib ist es das weggelassene `sharey`.
seaborns <DocLink lib="seaborn" api="relplot" /> zeichnet mit `col=`
ein <DocLink lib="seaborn" api="FacetGrid" /> und nimmt `facet_kws=dict(sharey=False)`. plotly express
macht Facetten mit `facet_col=` in <DocLink lib="plotly" api="express.line" /> (siehe die
Seite <DocLink lib="plotly" guide="facet-plots" />), und seine Achsen werden
mit <DocLink lib="plotly" api="graph_objects.Figure#update_yaxes" /> entkoppelt. Altair hat den
Kanal <DocLink lib="altair" api="channels/Column" /> und `resolve_scale` (siehe die
Anleitungen <DocLink lib="altair" guide="compound_charts" /> und <DocLink lib="altair" guide="scale_resolve" />).

<LibraryPanels code={examples.libraries} start="altair" />

<TryThis>

- Wähle in der Lektion „Facetten, gemeinsames y“ und führe den Altair-Code aus. Ändere `column=` in
  `row=`. Die Felder stapeln sich übereinander und teilen sich unten eine Monatsachse. Jetzt stehen die
  Gipfel von Mai, August und Oktober senkrecht übereinander, und der Zeitpunkt lässt sich leichter
  vergleichen als die Höhe.
- Ergänze im matplotlib-Panel `ax.set_ylim(bottom=0)` in der Schleife, unter `ax.set_title(…)`. Die
  Achse der Standvögel reicht jetzt von 0 bis 86, und die ruhigen Monate heben sich vom Boden ab: Der
  Buckel ist noch da, aber keine Klippe mehr.
- Lösche im plotly-Panel `, showticklabels=True`. Die Bereiche bleiben unabhängig, aber nur das erste
  Feld hat Zahlen an der Achse. Die beiden anderen sehen aus, als teilten sie seine Skala. Das ist die
  Falle unabhängiger Skalen: Jedes Feld braucht seine eigene Beschriftung.

</TryThis>

**Fazit:** Eine Facette teilt ein Diagramm in ein Feld pro Gruppe, mit demselben Mark, denselben
Kodierungen und Achsen in jedem. Farbe legt die Gruppen übereinander, Facetten legen sie
nebeneinander. Eine gemeinsame Skala hält Höhen über die Felder hinweg vergleichbar; unabhängige
Skalen zeigen die Form jeder Gruppe und zwingen dich, jede Achse zu lesen.
