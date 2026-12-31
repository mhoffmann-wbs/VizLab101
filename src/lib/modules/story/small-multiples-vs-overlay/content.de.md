<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Bei drei Linien funktioniert ein Diagramm: Du unterscheidest sie an der Farbe und vergleichst sie, wo
sie sich kreuzen. Bei zwölf verknoten sich die Linien, die Farben gehen aus, und du verbringst deine
Zeit in der Legende. Die Alternative sind **kleine Vielfache** (small multiples): ein kleines Panel pro
Linie, alle Panels auf denselben Achsen, sodass das Auge sie liest wie eine Reihe von Einzelbildern.
[Facetten](../../grammar/facets/) hat gezeigt, wie jede Bibliothek sie zeichnet. In diesem Modul geht es
darum, sie eine Geschichte erzählen zu lassen. Zwei Entscheidungen bestimmen das: wie die Panels
angeordnet sind und ob jedes Panel seine Linie allein zeigt oder vor den anderen.

## Du bist dran: zwölf Netze

Das Diagramm zeigt die Fänge pro Monat der 12 Japannetze von Skerryholm, März bis November. In jedem
Lebensraum stehen drei Netze: Garten (N01–N03), Düne (N04–N06), Schilf (N07–N09) und Gebüsch
(N10–N12). Fang mit einem Diagramm an, wechsle dann zu Panels, probier drei und vier Panels pro Zeile
und füge den grauen Kontext hinzu.

<Lesson />

Für eine Art von Frage ist die Überlagerung weiterhin das richtige Diagramm: einen Vergleich aller Netze
im selben Moment. Im Oktober liegen die Gartennetze klar oben. Alles über die Saison eines einzelnen
Netzes geht aber im Knäuel unter 100 Fängen verloren.

Die Panels geben jedem Netz seine eigene Linie. Weil sie sich eine y-Achse teilen, bedeutet eine Höhe in
jedem Panel dieselbe Zahl, und die Dünennetze sehen so klein aus, wie sie sind. Was die Panels allein
nicht können, ist vergleichen: Um zu sehen, ob N08 im Juni mehr fängt als N01, springt dein Auge von
einem Panel zum anderen. Zwei Dinge helfen.

- **Die Anordnung.** Panels, die nebeneinander stehen, werden verglichen. Bei drei pro Zeile sind die
  Zeilen die Lebensräume, und wenn du das Raster von oben nach unten liest, vergleichst du die
  Lebensräume: Die Gebüschnetze haben die Form der Gartennetze in halber Höhe, die Schilfnetze hören nach
  September auf. Bei vier pro Zeile mischen dieselben Panels in jeder Zeile die Lebensräume, und diese
  Geschichte ist weg. Ordne und umbrich die Panels nach dem Vergleich, den du willst.
- **Grauer Kontext.** Hinter jedem Netz die anderen elf in Grau: Das Panel zeigt die eigene Form des
  Netzes und wo es unter den anderen liegt. Das ist [Grau plus eins](../../colour/grey-plus-one/)
  zwölfmal, einmal pro Netz.

## Die Bibliothek zeichnet es

Zuerst die Überlagerung, mit jedem Netz in den Standardfarben von matplotlib (aus <DocLink lib="pandas" api="DataFrame.plot" />,
eine Linie pro Spalte). Der Standardzyklus von matplotlib hat zehn Farben, also fangen N11 und N12
wieder mit dem Blau und dem Orange von N01 und N02 an:

<PythonPanel code={examples.overlay} />

Für die Panels mit grauem Kontext braucht jedes Panel alle zwölf Netze. Der Code baut das einmal, als
Tabelle: der Name jedes Panels mit jeder Zeile der Zahlen kombiniert
(<DocLink lib="pandas" api="DataFrame.merge" /> mit `how="cross"`), 12 Panels × 99 Zeilen = 1.188
Zeilen, und eine Spalte `self`, die True ist, wo die Linie das eigene Netz des Panels ist. Dann zeichnet
jede Bibliothek dieselbe Tabelle:

- **matplotlib**: Das Raster legst du selbst an: <DocLink lib="matplotlib" api="pyplot.subplots" /> mit
  4 Zeilen, 3 Spalten und `sharex=True, sharey=True` (eine Achse für alle), dann eine Schleife über die
  Panels, die zuerst die grauen Linien zeichnet und das Netz des Panels zuletzt, obenauf.
- **seaborn**: <DocLink lib="seaborn" api="relplot" /> mit `col="panel"` und `col_wrap=3` beginnt nach
  jedem dritten Panel eine neue Zeile und teilt die Achsen standardmäßig. `hue="self"` färbt die Linien
  mit der `palette`, `units="net_id"` mit `estimator=None` behält eine Linie pro Netz, statt sie zu
  mitteln. seaborn zeichnet die hue-Stufen der Reihe nach, False vor True, also liegt das Netz obenauf.
- **plotly**: <DocLink lib="plotly" api="express.line" /> mit `facet_col="panel"` und
  `facet_col_wrap=3`, und `line_group="net_id"` für eine Linie pro Netz in einer Farbe. `color="self"`
  macht einen Trace pro Wert in jedem Panel, geordnet danach, wo der Wert zuerst in der Tabelle
  vorkommt. Deshalb ist die Tabelle mit False zuerst sortiert: Die grauen Traces kommen zuerst, und die
  Linie des Netzes wird obenauf gezeichnet. plotly express betitelt jedes Panel mit „panel=N01 garden“;
  die Methode <DocLink lib="plotly" api="graph_objects.Figure#for_each_annotation" /> behält nur den
  Teil nach dem „=“. Ab 1.000 Zeilen zeichnet plotly express Linien mit WebGL (`scattergl`), und
  die Tabelle hat 1.188; `render_mode="svg"` lässt zwölf kleine Panels einfaches SVG.
- **Altair**: Die grauen Linien und die Linie des Netzes sind zwei Ebenen einer Basis, jede mit ihrem
  eigenen `transform_filter`. Ein Diagramm mit Ebenen wird mit der Methode `.facet()` facettiert statt
  mit einer Kodierung: `facet="panel:N"` mit `columns=3` bricht die Panels um (siehe den
  Leitfaden <DocLink lib="altair" guide="compound_charts" />).

<LibraryPanels code={examples.libraries} />

<TryThis>

- Setz im seaborn-Panel `col_wrap=4`. N04, ein Dünennetz, beendet jetzt die erste Zeile neben den drei
  Gartennetzen, und die Schilfnetze sind auf zwei Zeilen verteilt.
- Setz im matplotlib-Panel `sharey=False`. Nichts ändert sich: Mit dem grauen Kontext enthält jedes
  Panel alle zwölf Linien, also auch die 310 von N01 im Oktober. Eine y-Achse pro Panel hilft nur ohne
  Kontext (siehe [Facetten](../../grammar/facets/)), und dann bedeutet eine Höhe nicht mehr in jedem
  Panel dieselbe Zahl.
- Lösche im plotly-Panel die Zeile `context = context.sort_values(…)`. Die erste Zeile der Tabelle ist
  jetzt N01 in seinem eigenen Panel, True kommt zuerst, und in jedem Panel wird die blaue Linie zuerst
  gezeichnet, unter den grauen.

</TryThis>

**Fazit:** Überlagere wenige Linien, wenn es darum geht, sie im selben Moment zu vergleichen. Bei vielen
Linien gib jeder ihr eigenes Panel auf einer gemeinsamen Achse, ordne die Panels so an, dass
nebeneinandersteht, was du vergleichen willst, und setz die anderen grau hinter jedes.
