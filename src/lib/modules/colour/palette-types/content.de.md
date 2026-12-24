<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Wenn Farbe für Daten steht, behauptet die Palette etwas über diese Daten, bevor irgendwer eine Zahl
liest. Es gibt drei Arten von Behauptung und deshalb drei Arten von Palette:

- **Kategorial** (auch qualitativ): Die Werte sind verschiedene Dinge ohne Reihenfolge. Jeder bekommt
  einen eigenen Farbton, am besten von ähnlicher Helligkeit, sodass keiner nach „mehr“ aussieht.
- **Sequenziell**: Die Werte reichen von niedrig bis hoch. Die Farbe reicht von hell nach dunkel (oder
  dunkel nach hell), also trägt die Helligkeit die Reihenfolge.
- **Divergierend**: Die Werte entfernen sich von einer Mitte, die etwas bedeutet, etwa 0, ein
  Durchschnitt oder ein Zielwert. Zwei Farbtöne treffen sich in einer hellen Mitte und werden zu beiden
  Enden dunkler.

Welche Art passt, entscheiden die Daten, nicht der Geschmack. Leg eine Palette der falschen Art auf eine
Spalte, und das Diagramm zeigt eine Reihenfolge, die es nicht gibt, versteckt eine, die es gibt, oder
erfindet eine Mitte.

## Du bist dran: drei Kalender, drei Paletten

Das Diagramm ist die Beringungssaison als Kalender: eine Zeile pro Monat, eine Zelle pro Tag, vom 15. März bis 15. November. Schalte zwischen drei Dingen um, die die Farbe zeigen kann: die Fänge pro
Tag, den Ost-West-Anteil des Winds (negativ aus Westen, positiv aus Osten) und die Gruppe von Zugvögeln,
die den Großteil der Vögel des Tages stellte. Finde für jedes den passenden Palettentyp. Fahr mit der
Maus über eine Zelle, um ihren Wert zu sehen.

<Lesson />

Die Fänge sind Anzahlen, also brauchen sie eine sequenzielle Palette: heller heißt mehr. Der Wind hat
eine Mitte, auf die es ankommt, Windstille, und zwei Richtungen davon weg, also braucht er eine
divergierende Palette mit ihrer hellen Mitte bei 0. Die Gruppen sind drei Namen, also brauchen sie drei
gleichrangige Farbtöne. Jede falsche Paarung sagt etwas Falsches: tab10 auf den Anzahlen macht aus 286
Vögeln einen Farbton, der nicht größer wirkt als jeder andere, viridis auf den Gruppen ordnet sie nach
dem Alphabet, und eine divergierende Palette auf den Anzahlen legt ihr Weiß auf 143,5 Vögel, eine
„Mitte“, nach der keine Frage fragt.

Achte auf den sequenziellen Fall. Er ist der richtige Typ und zeigt trotzdem wenig: Der Fall am 14. Oktober (286 Vögel, 157 am Tag danach) nimmt das obere Ende der Skala ein, und 199 der 238 Tage
landen in ihrem dunkelsten Zehntel. Der Palettentyp stimmte; die Skala ist eine andere Frage (siehe die
erste Aufgabe unten).

## Die Bibliothek zeichnet es

Hier sind die drei Kalender in matplotlib, gezeichnet
mit <DocLink lib="matplotlib" api="axes.Axes.imshow" />. `calendar()` macht aus einer Serie mit Datumsindex
eine Tabelle mit einer Zeile pro Monat und einer Spalte pro Tag, und imshow malt jeden Wert mit der
Colormap, die es bekommt. Ein Tag ohne Wert (kein Fang, oder ein 31. April) bleibt leer. Die drei
Paletten sind die von matplotlib: `"viridis"` (sequenziell), `"RdBu"` (divergierend) und drei Farben
aus `"tab10"`, dem Standard-Farbzyklus, als <DocLink lib="matplotlib" api="colors.ListedColormap" /> (kategorial).
matplotlibs Anleitung <DocLink lib="matplotlib" guide="users/explain/colors/colormaps" /> ordnet sie nach
genau diesen Arten.

<PythonPanel code={examples.three} />

Zwei Details zählen. Eine divergierende Colormap braucht ihre Mitte dort, wo die Mitte der Daten liegt.
Standardmäßig streckt imshow jede Colormap vom kleinsten bis zum größten Wert;
die Norm <DocLink lib="matplotlib" api="colors.CenteredNorm" /> setzt die Grenzen auf ±19 kn, den größten
Abstand von 0, also bekommen windstille Tage das Weiß in der Mitte. Und eine kategoriale Colormap braucht
eine Farbe pro Kategorie: `vmin=-0.5, vmax=2.5` gibt den Codes 0, 1 und 2 je eine Farbe, und die
Farbleiste bekommt die Gruppennamen als Tick-Beschriftungen ihrer eigenen Axes (`.ax`, mit <DocLink lib="matplotlib" api="axes.Axes.set_yticks" />).
`idxmax(axis=1)` wählt pro Tag die Gruppe mit den meisten Vögeln; bei Gleichstand nimmt es die erste
Spalte, und crosstab sortiert die Spalten, also gewinnt long-distance vor resident und resident vor
short-distance. Das ergibt 103 Tage mit Kurzstreckenziehern vorn, 95 mit Langstreckenziehern und 40 mit
Standvögeln.

Jede Bibliothek hat ihre eigene sequenzielle Voreinstellung, und sie stimmen nicht überein. Bei
matplotlib ist es viridis. seaborns <DocLink lib="seaborn" api="heatmap" /> nimmt sein eigenes „rocket“,
plotlys <DocLink lib="plotly" api="express.imshow" /> nimmt „plasma“, und Altairs Rect-Mark nimmt Vegas
„yellowgreenblue“, das andersherum läuft: hell für wenige, dunkel für viele. Deshalb nennt der Code
unten in allen vier viridis (`cmap=`, `color_continuous_scale=`, `alt.Scale(scheme=)`), und die vier
Heatmaps passen zu der auf dieser Seite. Sie zeigen die Fänge pro Netz und Monat von April bis
September, als alle zwölf Netze offen waren; die hellste Zelle, 169 Vögel, ist das Gartennetz N01 im
September. plotlys imshow würde die Monatszahlen auf einen Zahlenstrahl legen, deshalb ergänzt sein
Code `type="category"` mit <DocLink lib="plotly" api="graph_objects.Figure#update_xaxes" />.

<LibraryPanels code={examples.libraries} />

<TryThis>

- Leg in der Lektion die divergierende Palette auf die Fänge und finde die zwei Zellen über der weißen
  Mitte. Leg dann die sequenzielle Palette auf den Wind und such die windstillen Tage.
- Ergänze im ersten Python-Panel `norm="log"` im oberen `imshow`. Die Skala wird logarithmisch, von 1
  bis 286 Vögeln: Das dunkelste Zehntel enthält jetzt nur noch die 11 Tage mit einem einzigen Vogel, und
  die Form der Saison wird sichtbar, mit dem Fall weiterhin ganz oben.
- Lösch im mittleren Kalender `, norm=CenteredNorm()`. imshow streckt RdBu jetzt von −19 bis 18 kn,
  also rutscht das Weiß auf −0,5 kn, und die 45 windstillen Tage werden zart blau. Hier ist der Wind
  fast symmetrisch, also ist die Verschiebung klein; bei Werten von 0 bis 60 läge das Weiß bei 30.
- Lösch im seaborn-Panel `cmap="viridis", `: Du bekommst „rocket“, von fast Schwarz bis Creme. Lösch im
  plotly-Panel `color_continuous_scale="viridis", ` für „plasma“. Lösch im Altair-Panel
  `scale=alt.Scale(scheme="viridis"), `, und die vollen Zellen werden dunkelblau statt gelb.

</TryThis>

**Fazit:** Wähl den Palettentyp nach den Daten. Namen ohne Reihenfolge bekommen unterschiedliche
Farbtöne (kategorial), Mengen bekommen einen Verlauf in der Helligkeit (sequenziell), und Werte um eine
bedeutsame Mitte bekommen zwei Farbtöne, die sich in einer hellen Mitte genau dort treffen
(divergierend). Und nenn die Palette im Code: Die Voreinstellungen der Bibliotheken unterscheiden sich.
