<script>
	import Lesson from './Lesson.svelte';
	import Fat from './Fat.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Ein Mark zeichnet eine Tabelle: einen Punkt pro Zeile, einen Balken pro Zeile, eine Linie durch die
Zeilen. Oft ist das nicht deine Tabelle. Die Balken eines Histogramms kommen aus einer Tabelle von
Klassen und Anzahlen, eine Mittelwertlinie aus einer Tabelle von Mittelwerten, und eine Trendlinie aus
zwei Zahlen. Der Schritt, der diese neue Tabelle macht, ist die **Statistik** (englisch _stat_, kurz
für _statistical transformation_). Sie sitzt zwischen den Daten und dem Mark, und jedes Diagramm hat
eine. Ohne Statistik geht die Tabelle unverändert an das Mark.

In Altair stehen die üblichen Statistiken in der Kodierung: `bin=` auf einem Kanal teilt eine Spalte
in Intervalle, und `count()` oder `mean(mass_g)` fasst pro Intervall oder Kategorie zusammen.
Statistiken, die eine ganze Rechnung brauchen, sind `transform_…`-Methoden des Diagramms, etwa
`transform_regression` oder `transform_loess`. In beiden Fällen bleibt dein DataFrame, wie er ist:
Altair schreibt die Statistik in die Spezifikation, und Vega rechnet sie im Browser aus.

## Du bist dran: 421 Wintergoldhähnchen über den Tag

Wintergoldhähnchen sind die kleinsten Vögel, die auf Skerryholm gefangen werden, etwa 5 bis 7 g.
Vögel fressen tagsüber, also sollte ein am Nachmittag gefangenes Wintergoldhähnchen etwas schwerer
sein als eines aus der Morgendämmerung. Die Lektion hat die 421 Wintergoldhähnchen des Jahres, mit
ihrer Masse (`mass_g`) und der Tageszeit, zu der sie gefangen wurden (`hour`, in Stunden UTC: 8:30 ist
8,5). Wähl eine Statistik und sieh dir die Tabelle an, die das Mark bekommt.

<Lesson />

- **Keine:** 421 Zeilen, 421 Punkte. Die Massen sind auf 0,1 g gewogen, darum liegen die Punkte in
  Reihen. Sie streuen um etwa 0,46 g (die Standardabweichung), so viel, wie der ganze Tag hinzufügt,
  und der Anstieg ist kaum zu sehen.
- **Klassen + Anzahl:** Die Statistik teilt `hour` in 14 Klassen von einer Stunde und zählt die
  Vögel in jeder. Die y-Achse zeigt jetzt `count`, eine Spalte, die deine Tabelle nicht hat, und das
  Diagramm beantwortet eine andere Frage: wann Wintergoldhähnchen gefangen werden, nicht wie schwer
  sie sind. 85 kamen zwischen 7 und 8 Uhr.
- **Klassen + Mittelwert:** dieselben Klassen, aber der y-Wert ist die mittlere Masse der Vögel in
  jeder. Jetzt zeigt sich der Anstieg: 5,67 g um 4 Uhr, 6,31 g um 14 Uhr. Ein Mittelwert ist nur so
  gut wie die Zahl der Vögel dahinter: Die Klassen um 3 und um 16 Uhr enthalten je einen Vogel, und
  die Delle um 15 Uhr sind sieben Vögel.
- **Lineare Anpassung:** die Gerade der kleinsten Quadrate, `mass_g = 5,50 + 0,0454 · hour`, ergibt
  0,58 g mehr vom ersten Vogel bis zum letzten. 421 Zeilen gehen hinein, zwei Zahlen kommen heraus.
  Sieh aber auf die y-Achse: Ohne die Punkte reicht sie nur von 5,65 bis 6,3 g, und die Linie wirkt
  steil. Eine Anpassung zeigt den Trend und verbirgt die Streuung, darum kommt sie meist über die
  Punkte. Das ist eine zweite Ebene, und das nächste Modul fügt sie hinzu.

## Die Bibliothek zeichnet es

matplotlib rechnet selbst kaum Statistiken aus (`hist` ist eine Ausnahme): Du rechnest die Tabelle
mit pandas oder NumPy aus, und matplotlib zeichnet, was du ihm gibst. So wird jede Statistik als
Tabelle sichtbar. Das Snippet nutzt <DocLink lib="pandas" api="DataFrame.groupby" /> und
dann <DocLink lib="pandas" api="api.typing.DataFrameGroupBy.agg" /> für die Klassen und `polyfit`
aus NumPy für die Linie. Jede Tabelle geht an ein Mark: <DocLink lib="matplotlib" api="axes.Axes.bar" /> für
die Klassen, <DocLink lib="matplotlib" api="axes.Axes.plot" /> für die Linie.

<PythonPanel code={examples.tables} />

`hour // 1` rundet jede Uhrzeit auf ihre Stunde ab: 8,5 wird 8, also bilden 8:00 bis 8:59 eine
Klasse. Mehr ist eine Klasse nicht. Die Ausgabe ist die Tabelle, die die beiden Balkendiagramme
zeichnen: 14 Klassen, die Anzahlen und die Mittelwerte. Die Anpassung erscheint als
`mass_g = 5.50 + 0.0454 * hour`.

Hier ist der Mittelwert pro Stunde in den Bibliotheken, die ihn zeichnen. Jede rechnet die
Statistik an einer anderen Stelle aus. matplotlib bekommt sie von pandas, plotly express rechnet sie
mit `histfunc="avg"` in <DocLink lib="plotly" api="express.histogram" /> aus (siehe die
Seite <DocLink lib="plotly" guide="histograms" />), und Altair schreibt sie
mit <DocLink lib="altair" api="core/BinParams" /> und `mean(mass_g)` in die Kodierung (siehe die
Anleitungen <DocLink lib="altair" guide="transform/bin" /> und <DocLink lib="altair" guide="transform/aggregate" />).
seaborn fehlt hier: Sein `histplot` zählt die Zeilen in jeder Klasse oder summiert eine Spalte mit
`weights=`, mittelt aber keine. Für die Anpassung hat es <DocLink lib="seaborn" api="regplot" />, das
plotly express nur als `trendline` eines Streudiagramms anbietet (und das braucht statsmodels).

<LibraryPanels code={examples.libraries} start="altair" />

## Ein Mittelwert und die Anzahl, auf der er ruht

Ein Mittelwert ist eine Zahl für eine ganze Gruppe, und sein Balken ist für zwei Vögel so hoch wie für
sechzig. Die Statistik, die den Mittelwert bildet, hat die Gruppe aber nebenbei gezählt: Ein `groupby`
gibt dir beides. Die Anzahl ist also eine zweite Spalte derselben Tabelle, und du kannst sie neben der
Höhe des Mittelwerts auf einen Kanal legen. Die Statistik hier ist „mittleres `mass_g` pro Fettstufe“
für die 184 Gartengrasmücken des Jahres. Die Fettstufe sagt, wie viel Fett ein Vogel trägt, von 0 bis 6,
und eine Grasmücke kurz vor dem Flug über das Meer legt es an, die mittlere Masse sollte also mit ihr
steigen.

## Du bist dran: über wie viele Vögel geht ein Mittelwert?

Zeig die Anzahl als Tönung, als Zahl oder beides, und such die Balken, denen du nicht trauen würdest.

<Fat />

- **Versteckt:** sieben Balken, und der Mittelwert steigt von 17,78 g bei Stufe 0 auf 23,30 g bei
  Stufe 6. Jeder Balken wirkt gleich solide.
- **Tönung:** Die Deckkraft ist die Anzahl, von 0,15 (kein Vogel) bis 1 (70 Vögel oder mehr). Stufe 0
  hat 6 Vögel und Stufe 6 hat 2, beide sind also blass. Sie sind zusätzlich gestrichelt umrandet: Die
  schwachen Balken hängen nicht an einer Tönung allein.
- **Zahl:** dieselben Anzahlen als Text über den Balken: 6, 19, 50, 63, 32, 12 und 2. Die Stufen 1 bis 5
  haben 176 der 184 Vögel, die beiden Enden nur 8. Der niedrigste Mittelwert (17,78 g) ruht auf 6
  Vögeln und der höchste (23,30 g), den du mit „fette Grasmücken wiegen 23 g“ zitieren würdest, auf 2.

## Die Bibliothek zeichnet es

`groupby("fat")["mass_g"].agg(["count", "mean"])` ist die Statistik als Tabelle: eine Spalte mit
Anzahlen, eine mit Mittelwerten. Altair schreibt beides als Aggregate in die Kodierung: `mean(mass_g)`
auf y und `count()` auf die Deckkraft (<DocLink lib="altair" api="channels/Opacity" />), mit einer Skala
(<DocLink lib="altair" api="core/Scale" />), die sagt, welche Anzahl welche Deckkraft bekommt. Eine zweite
Ebene mit dem Mark <DocLink lib="altair" guide="marks/text" /> schreibt die Anzahl über jeden Balken, und
`+` legt die Ebenen auf ein Diagramm (siehe <DocLink lib="altair" api="api/layer" />).

<PythonPanel code={examples.fat} />

<TryThis>

- Wähl in der Lektion „Klassen + Mittelwert“ und führe den Altair-Code aus. Ändere `mean(mass_g)`
  in `median(mass_g)`. Bei Massen in Schritten von 0,1 g sind die Mediane gröber: 5,6 g um 4 Uhr,
  6,5 g um 14 Uhr.
- Ändere im matplotlib-Snippet `// 1` in `// 2 * 2`: Klassen von zwei Stunden. Die Tabelle
  schrumpft auf 8 Zeilen, und der Mittelwert steigt bei jedem Schritt, von 5,74 g (4–6 Uhr) bis
  6,12 g (14–16 Uhr). Mit mehr Vögeln pro Klasse bleibt weniger vom Auf und Ab übrig.
- Wähl in der Lektion „lineare Anpassung“ und führe den Altair-Code aus. Ändere
  `transform_regression` in `transform_loess` (siehe <DocLink lib="altair" guide="transform/loess" />):
  eine Kurve, die den lokalen Mittelwerten folgt und sich mit ihnen biegt.
- Lösche im plotly-Panel `, histfunc="avg"`. Die Balken springen in die Hunderte: Mit einem `y` und
  ohne `histfunc` summiert plotly die Massen pro Klasse (496,3 zwischen 7 und 8 Uhr, 85 × 5,84 g). Der
  Achsentitel, den du gesetzt hast, sagt weiter `mass_g`.
- Ändere im Gartengrasmücken-Panel `"GARWA"` in `"SONTH"` (Singdrossel). Die Tabelle hat sechs Stufen, 0 bis 5,
  mit 38, 42, 56, 29, 11 und 4 Vögeln, und wieder gehört der höchste Mittelwert (83,70 g) zu den
  wenigsten Vögeln.
- Ändere im Gartengrasmücken-Panel `range=[0.15, 1]` in `range=[0.5, 1]`. Der Balken über zwei Vögel ist jetzt halb
  deckend (0,51) und kaum noch vom Balken über 63 Vögel (0,95) zu unterscheiden: Der Abstand
  schrumpft von 0,74 auf 0,44. Eine Tönung, die zu hoch beginnt, versteckt, was sie zeigen soll.

</TryThis>

**Fazit:** Zwischen den Daten und dem Mark steht immer eine Statistik, auch wenn sie „keine“ heißt.
Klassen bilden, zählen, mitteln und anpassen machen jeweils eine neue, kleinere Tabelle, und das Mark
zeichnet diese Tabelle. Jede beantwortet ihre eigene Frage, und jede lässt etwas weg: die Anzahl die
Masse, der Mittelwert die Streuung, die Linie alles außer zwei Zahlen. Und eine Statistik liefert oft mehr als die Zahl, die du zeichnest: Zum Mittelwert gehört eine Anzahl, leg sie also auf einen Kanal (Tönung, Beschriftung), und ein Mittelwert über zwei Vögel sieht so schwach aus, wie er ist.
