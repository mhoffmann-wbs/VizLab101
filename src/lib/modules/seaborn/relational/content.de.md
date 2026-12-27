<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Ein Streudiagramm zeigt zwei Spalten, eine auf x und eine auf y. Die
Funktion <DocLink lib="seaborn" api="scatterplot" /> nimmt bis zu drei weitere: `hue` (Farbe), `size`
(Fläche des Markers) und `style` (Form des Markers). Jede braucht eine Regel, wie aus einer Spalte
Farben, Flächen oder Formen werden, und seaborn wählt die Regel nach dem Typ der Spalte. Eine
**Zahl** wird zu einer Spanne: sortiert, ihr kleinster Wert an einem Ende und ihr größter am anderen.
Eine **Kategorie** wird zu einer Liste: eine Farbe, Fläche oder ein Marker pro Stufe, in der
Reihenfolge, in der die Stufen zuerst in den Daten auftauchen.

## Du bist dran: Sind schwere Mönchsgrasmücken größer oder fetter?

Die Beringer wiegen jede Mönchsgrasmücke, messen ihren Flügel (ein guter Anhalt für die
Körpergröße) und bewerten ihr Fett von 0 bis 8. Über die Saison wurden auf Skerryholm 323
Mönchsgrasmücken gefangen, mit Flügeln von 69 bis 80 mm und Massen von 15,8 bis 23,8 g. Die Masse
steigt mit der Flügellänge (r = 0,54), aber bei jeder Flügellänge streuen die Vögel immer noch über
mehrere Gramm. Leg `fat`, `sex` oder `age` auf die drei Kanäle und sieh, was noch mit der Masse
zusammenhängt und was seaborn aus jeder Spalte macht.

<Lesson />

- **`hue="fat"`:** `fat` ist eine Zahl (int64), also färbt seaborn sie auf einer Spanne, seiner
  eigenen Cubehelix-Colormap von hell (fat 0) nach dunkel (fat 5). Bei jeder Flügellänge sitzen die
  dunklen Vögel oben: Fett hängt mit der Masse zusammen (r = 0,70) und hat nichts mit der
  Flügellänge zu tun (r = 0,01). Schwere Mönchsgrasmücken sind größer _und_ fetter. Aber die 54
  mageren Vögel bei fat 0 bekommen `#edd1cb`, mit einem Kontrast von 1,44:1 gegen die weißen Axes,
  und verschwinden fast.
- **`hue="sex"` oder `"age"`:** Eine Kategorie bekommt eine Farbe pro Stufe aus matplotlibs
  Farbzyklus, erst Blau, dann Orange, in der Reihenfolge, in der die Datei sie nennt. Die erste
  Mönchsgrasmücke in der Datei ist ein altes Männchen, also bekommen Männchen und Altvögel Blau.
- **`size="fat"`:** Flächen von 18 pt² (fat 0) bis 72 pt² (fat 5), auf einer Geraden vom kleinsten
  Wert zum größten. Die Gerade beginnt nicht bei 0, also bekommt ein Vogel mit fat 0 trotzdem einen
  Marker, und einer mit fat 5 die vierfache Fläche, egal, wie die Zahlen lauten.
- **`size="sex"` oder `"age"`:** Auch eine Kategorie bekommt Flächen: die erste Stufe in der Datei
  die größte (72 pt²), die letzte die kleinste (18 pt²). Die Männchen wirken viermal so groß wie die
  Weibchen, die Altvögel wie die Diesjährigen. Nichts in den Daten sagt das; es ist die Reihenfolge
  der Zeilen.
- **`style`:** ein Marker pro Stufe, erst ein Kreis, dann ein Kreuz. Leg dieselbe Spalte auf `hue`
  und `style`, und die Gruppen unterscheiden sich in Form und Farbe, so liest sich das Diagramm auch
  in Graustufen und für alle, die Blau und Orange nicht auseinanderhalten.
- **Alle drei auf verschiedenen Spalten:** 6 × 2 × 2 = 24 Kombinationen aus Farbe, Fläche und Form,
  und eine Legende mit 13 Einträgen, um sie nachzuschlagen.

## Die Bibliothek zeichnet es

seaborn speichert die Zuordnung in den Punkten selbst. Das Skript legt `fat` auf `hue` und `size`
und liest dann die Farbe jedes Punkts
mit <DocLink lib="matplotlib" api="collections#Collection.get_facecolor" /> und seine Fläche
mit <DocLink lib="matplotlib" api="collections#PathCollection.get_sizes" /> und druckt eine Zeile
pro Fettstufe.

<PythonPanel code={examples.mapping} />

Sechs Farben von `#edd1cb` bis `#2d1e3e` und sechs Flächen von 18 bis 72 pt², je 10,8 pt²
auseinander.

Die Lösung für beide Probleme lässt jede Spalte auf einem Kanal, der zu ihr passt. `fat` bleibt auf
`hue`, mit dunklerem hellem Ende der Cubehelix-Colormap: `palette="ch:light=.55"` gibt fat 0
`#b77495`, mit 3,53:1, über den 3:1, die Grafiken brauchen. `sex` wandert von `size` zu `style`, wo
eine Kategorie Formen bekommt und keine Rangfolge. Das seaborn-Tutorial
zu Paletten, <DocLink lib="seaborn" guide="tutorial/color_palettes" />, zeigt die anderen
Schreibweisen für eine Palette.

<PythonPanel code={examples.better} />

<TryThis>

- Ergänze im ersten Skript `sizes=(20, 200)` hinter `size="fat"`. Die Flächen reichen jetzt von 20
  bis 200 pt²: fat 5 ist zehnmal so groß wie fat 0 statt viermal. Das Verhältnis ist, was die
  Spanne sagt.
- Wähle im Panel der Lektion `size="sex"` und ergänze `size_order=["F", "M"]`. Jetzt sind die
  Weibchen die großen (72 pt²) und die Männchen die kleinen.
- Ändere im zweiten Skript die Palette zu `"viridis"`. fat 0 wird dunkles Lila (`#440154`), und das
  helle Ende wandert zu den fettesten Vögeln: fat 5 ist gelb, `#fde725`, mit 1,26:1 auf Weiß.

</TryThis>

**Fazit:** seaborn macht aus einer Zahl eine Spanne und aus einer Kategorie eine Liste, in der
Reihenfolge deiner Zeilen. Prüf, was jeder Kanal bekommen hat: Die hellste Farbe einer Spanne muss auf
dem Hintergrund sichtbar bleiben, und eine Größenspanne beginnt bei ihrem kleinsten Wert, nicht bei 0.
Leg eine Kategorie auf `hue` oder `style`, nicht auf `size`, wo sie wie eine Menge aussieht. Das
Tutorial <DocLink lib="seaborn" guide="tutorial/relational" /> zeigt dieselben Kanäle bei
Liniendiagrammen.
