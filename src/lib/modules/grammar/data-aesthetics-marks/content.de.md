<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Jedes Diagramm in dieser App hatte bisher dieselben drei Teile, wie auch immer eine Bibliothek sie
nennt:

- **Daten**: eine Tabelle mit einer Zeile pro Beobachtung, hier einer Zeile pro gefangenem Vogel;
- ein **Mark**: die Form, die für die Zeilen steht, etwa ein Punkt, eine Linie oder ein Balken;
- **Kodierungen**: welche Spalte welchen visuellen Kanal des Marks steuert: seine Position auf x
  und y, seine Farbe und später seine Größe, Form oder Facette.

Diese Aufteilung ist die **Grammatik der Grafik** (nach dem Buch „The Grammar of Graphics“ von
Leland Wilkinson). ggplot2 in R baut darauf auf, ebenso Vega-Lite, die Grammatik unter Altair.
Deshalb braucht Altair keine „Streudiagramm-Funktion“ und keine „Balkendiagramm-Funktion“: Marks
und Kodierungen lassen sich frei kombinieren. Tausche einen Teil, und die anderen bleiben.

Eine Kodierung muss außerdem wissen, welche Art von Spalte sie bekommt. Altair schreibt den Typ
hinter einen Doppelpunkt: `Q` für quantitativ (Zahlen, bei denen Differenzen etwas bedeuten), `N`
für nominal (Namen ohne Reihenfolge), `O` für ordinal (geordnete Kategorien) und `T` für temporal
(Datum und Uhrzeit). Der Typ wählt die Skala: eine Zahlenachse oder ein Band pro Kategorie, eine
Palette aus verschiedenen Farbtönen oder aus Abstufungen eines einzigen.

## Du bist dran: eine Tabelle, drei Teile

Die Tabelle enthält die 1.100 Fänge von drei Arten: Wintergoldhähnchen (`GOLDC`), Mönchsgrasmücke
(`BLACA`) und Rotdrossel (`REDWI`). Wähle ein Mark und je eine Spalte für x, y und Farbe. `count()`
ist keine Spalte: Es zählt die Zeilen, die dasselbe x (und dieselbe Farbe) haben. Das Diagramm und
der Altair-Code darunter folgen jeder Wahl, und der Code lässt sich sofort ausführen.

<Lesson />

Fang beim Streudiagramm an und ändere immer nur einen Teil:

- **Tausche das Mark** gegen Linie. Die Kodierungen bleiben, und der Altair-Code ändert sich um ein
  Wort: Aus `mark_point` wird `mark_line`. Das Diagramm wird allerdings unsinnig. Eine Linie verbindet
  ihre Punkte von links nach rechts, und durch 1.100 einzelne Vögel ergibt das ein Zickzack. Eine
  Linie will ein y pro x.
- **Tausche y** gegen `count()`. Jetzt gibt es ein y pro x: wie viele Vögel jede Flügellänge hatten.
  Die Linie zeigt drei Buckel, einen pro Art, und sie berühren sich nie: Wintergoldhähnchen haben
  Flügel von 50–58 mm, Mönchsgrasmücken 69–80 mm und Rotdrosseln 108–123 mm.
- **Tausche x** gegen `species` und das Mark gegen Balken: ein Balken pro Art, 421
  Wintergoldhähnchen, 323 Mönchsgrasmücken und 356 Rotdrosseln. Färbe nach `age`, und jeder Balken
  teilt sich in zwei. Vögel im ersten Lebensjahr (`first-year`) sind bei allen drei Arten in der Überzahl.

Manche Kombinationen ergeben kein Diagramm: Punkte auf einer Kategorie stapeln sich, eine Linie über
Kategorien erfindet Werte dazwischen, und ein Balken braucht eine Zahl pro Kategorie. Die Lektion
sagt, was du ändern kannst. Altair selbst würde einige davon zeichnen (probier eine im Code aus). Die
Grammatik lässt dich jede Kombination schreiben; eine zu wählen, die etwas zeigt, ist deine Aufgabe.

## Die Bibliothek zeichnet es

In Altair sind die drei Teile drei Aufrufe. `alt.Chart(df)` nimmt die Daten, `mark_point()` wählt
das Mark (siehe den Leitfaden <DocLink lib="altair" guide="marks/index" />), und `encode()` legt die
Spalten auf die Kanäle (<DocLink lib="altair" guide="encodings/index" />). Gezeichnet ist damit noch
nichts. Das Diagramm ist eine Beschreibung, eine Vega-Lite-Spezifikation, und `to_dict()` zeigt sie
(siehe <DocLink lib="altair" guide="internals" />). Vega zeichnet sie im Browser, wenn die Zelle mit
dem Diagramm endet.

<PythonPanel code={examples.grammar} />

Die Ausgabe ist das ganze Diagramm: ein Mark, drei Kodierungen mit je einem Feld und einem Typ, und
die 1.100 Zeilen. Die Schlüssel kommen sortiert heraus, deshalb steht `color` vorn.

Die anderen Bibliotheken legen Spalten auch auf Kanäle, aber mit einer Funktion pro Mark statt
einem Mark, das du austauschst. Bei seaborn heißt der Farbkanal
in <DocLink lib="seaborn" api="scatterplot" /> `hue=`, bei plotly
in <DocLink lib="plotly" api="express.scatter" /> `color=`. matplotlib hat überhaupt keine Kodierungen:
Es zeichnet Marks aus den Arrays, die du ihm gibst. Eine Farbe pro Art ist eine Schleife über die
Gruppen, ein Aufruf von <DocLink lib="matplotlib" api="axes.Axes.scatter" /> pro Art, plus eine
Legende, um die du bittest.

<LibraryPanels code={examples.libraries} start="altair" />

<TryThis>

- Wähle in der Lektion das Mark Linie mit `mass_g` auf y und färbe nach Art: drei Zickzacklinien,
  eine pro Art. Schalte y auf `count()`. Wie viele verschiedene Flügellängen hat jede Art?
- Ändere im Python-Panel `mark_point()` in `mark_line()`. Die Ausgabe sagt jetzt `'type': 'line'`,
  die Kodierungen sind dieselben, und das Diagramm zeigt drei Zickzacklinien.
- Ändere `"species:N"` in `"species:O"`. Eine ordinale Farbskala nutzt Abstufungen eines Farbtons:
  drei Blautöne statt Blau, Orange und Rot, als hätten die Arten eine Reihenfolge (hier die
  alphabetische).
- Ändere `"wing_mm:Q"` in `"wing_mm:N"`. Jede Flügellänge wird zu einer eigenen Kategorie: 35 Bänder,
  alle gleich breit, also verschwinden die Lücken zwischen den Arten (58 bis 69 mm, 80 bis 108 mm).
- Ersetze im seaborn-Panel `scatterplot` durch `lineplot`. seaborn zeichnet kein Zickzack: Bei jeder
  Flügellänge zeichnet es die mittlere Masse der Vögel, mit einem 95-%-Konfidenzband. Füge
  `estimator=None` hinzu, um einen Punkt pro Vogel zu bekommen, wie in Altair.

</TryThis>

**Fazit:** Ein Diagramm besteht aus Daten, einem Mark und Kodierungen. Wähle das Mark danach, wie
eine Zeile (oder eine Gruppe) aussehen soll, lege jede Spalte mit dem richtigen Typ auf einen Kanal
und ändere immer nur einen Teil.
