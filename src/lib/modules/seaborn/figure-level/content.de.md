<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Jede seaborn-Funktion bisher hat in eine Axes gezeichnet: `histplot`, `boxplot`, `scatterplot`,
`regplot`. seaborn nennt sie **Axes-Level**. Jede hat eine **Figure-Level**-Partnerin, die die ganze
Figure selbst macht, mit einem Panel pro Stufe einer Spalte (`col=`, `row=`), und in jedem Panel die
Axes-Level-Funktion zeichnet, die du mit `kind=` wählst:

| Figure-Level | zeichnet mit `kind=`                                 |
| ------------ | ---------------------------------------------------- |
| `relplot`    | `"scatter"`, `"line"`                                |
| `displot`    | `"hist"`, `"kde"`, `"ecdf"`                          |
| `catplot`    | `"strip"`, `"swarm"`, `"box"`, `"violin"`, `"bar"` … |
| `lmplot`     | immer `regplot`                                      |

Die Übersicht <DocLink lib="seaborn" guide="tutorial/function_overview" /> listet sie alle. Weil die
Funktion die Figure besitzt, gibst du ihr keine `figsize` mehr. Du gibst ihr die Größe **eines
Panels**, `height` in Zoll und `aspect` (Breite ÷ Höhe), und seaborn multipliziert.

## Du bist dran: eine Figure, wie viele Panels?

Die 323 Mönchsgrasmücken der letzten beiden Module, Flügel gegen Masse,
mit <DocLink lib="seaborn" api="relplot" />. Teil sie nach Geschlecht, Monat oder Alter, falte die
Monate mit `col_wrap` in Zeilen und ändere die Panelgröße. Die Zeichnung hält die Figure maßstäblich:
Schrift und Marker schrumpfen mit, wie beim PNG, wenn eine Seite es auf ihre Breite einpasst.

<Lesson />

- **Ein Panel** ist mit den Standardwerten 5 × 5 Zoll groß: `height=5`, `aspect=1`.
- **`col="sex"`:** zwei Panels, 10 × 5 Zoll. Die Männchen kommen zuerst, weil die erste
  Mönchsgrasmücke in der Datei ein Männchen ist. Facetten folgen bei Text der Reihenfolge der Zeilen
  und sortieren Zahlen. Mit `col_order=` setzt du deine eigene.
- **`col="month"`:** 8 Panels, nicht 9. Im Juli wurde keine Mönchsgrasmücke gefangen, und seaborn
  macht Panels nur für die Werte, die es findet. In der Standardgröße ist die Figure 40 × 5 Zoll
  groß, mit `aspect=1.5` 60 Zoll breit: 6.000 Pixel bei matplotlibs 100 dpi. Vier Monate haben nur
  einen einzigen Vogel.
- **`col_wrap=4`:** die 8 Monate in 2 Zeilen zu 4, 20 × 10 Zoll. `col_wrap` legt die Zahl der
  Spalten fest, egal wie viele Panels es gibt: Zwei Geschlechter mit `col_wrap=3` bekommen trotzdem
  eine 15 Zoll breite Figure mit einem leeren dritten Platz. Mit `col_wrap` ist `g.axes` ein flaches
  Array der Form `(8,)`, kein Raster.
- **`row="age"`:** Altvögel über Diesjährigen. Mit `col="month"` sind das 16 Panels, und 4 davon sind
  leer: kein Altvogel im November, kein Diesjähriger im März, Juni oder August.
- **Geteilte Achsen:** Jedes Panel bekommt dieselben Grenzen, deshalb stehen Tick-Beschriftungen und
  Achsentitel nur an den äußeren Panels: y in der ersten Spalte, x an jedem Panel, unter dem keins
  mehr kommt.
- **Zwei Absagen:** `col_wrap` mit `row` löst ``Cannot use `row` and `col_wrap` together`` aus, und
  `col_wrap` ohne `col` löst `Number of rows must be a positive integer, not 0` aus, was nicht sagt,
  was schiefging.

## Die Bibliothek zeichnet es

Eine Figure-Level-Funktion gibt ein <DocLink lib="seaborn" api="FacetGrid" /> zurück, keine Axes. Du
beschriftest es über seine eigenen Methoden: <DocLink lib="seaborn" api="FacetGrid.set_titles" />
nimmt eine Vorlage mit dem Wert der Facette, <DocLink lib="seaborn" api="FacetGrid.set_axis_labels" />
beschriftet die äußeren Achsen einmal für alle Panels. Mit `hue` kommt die Legende nach rechts
außen, und die Figure wird um ihre Breite größer. Das meldet
dir <DocLink lib="matplotlib" api="figure.Figure.get_size_inches" />.

<PythonPanel code={examples.facetgrid} />

`FacetGrid (1, 2)` und 10,59 × 5 Zoll: zwei Panels zu 5 Zoll plus 0,59 Zoll für die Legende. Gibst du
einer Figure-Level-Funktion ein `ax=`, warnt sie, dass sie keins annimmt, und zeichnet trotzdem ihre
eigene Figure; deine Axes bleibt leer.

Die Funktion <DocLink lib="seaborn" api="pairplot" /> baut ein Raster anderer Art: eine Zeile und eine Spalte pro
Zahlenspalte, ein Streudiagramm für jedes Paar und ein Histogramm auf der Diagonale. Welche Spalten?
Es nimmt jede Zahlenspalte, die es im DataFrame findet.

<PythonPanel code={examples.pairplot} />

Fünf Spalten, also 25 Panels auf einem Quadrat von 12,5 Zoll (je 2,5 Zoll, die Standard-`height` von
pairplot). Zwei davon sind keine Messungen: `capture_id` ist eine laufende Nummer, und `recapture` ist
True/False, was seaborn als Zahl zählt und als zwei Streifen zeichnet. Das Tutorial <DocLink lib="seaborn" guide="tutorial/axis_grids" />
zeigt die Raster hinter beiden Funktionen.

<TryThis>

- Wähle in der Lektion `col="sex"` und ergänze im Code des Panels `col_order=["F", "M"]`: Die
  Weibchen kommen zuerst.
- Lösche im ersten Skript `, hue="fat"`. Die Legende verschwindet, und die Figure ist 10 × 5 Zoll
  groß. Ändere dann `relplot` in <DocLink lib="seaborn" api="lmplot" />: dasselbe FacetGrid, mit der
  Regressionslinie aus dem letzten Modul in jedem Panel.
- Schreib im zweiten Skript `sns.pairplot(blackcaps, vars=["wing_mm", "mass_g", "fat"], corner=True)`.
  Drei Spalten deiner Wahl, und `corner=True` lässt das obere Dreieck weg, das das untere nur spiegelt:
  6 Panels auf 7,5 × 7,5 Zoll.

</TryThis>

**Fazit:** Eine Figure-Level-Funktion ist eine Figure, kein Diagramm in einer. Bemiss sie pro Panel
mit `height` und `aspect`, und prüf, was die Panels zusammen ergeben, bevor eine Spalte mit vielen
Werten auf `col` kommt; `col_wrap` faltet sie. Die Panels folgen der Reihenfolge deiner Zeilen, ein
fehlender Wert bekommt kein Panel, und `pairplot` zeichnet jede Zahl im DataFrame, also wähl seine
`vars`.
