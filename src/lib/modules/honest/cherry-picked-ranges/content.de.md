<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

„Um das 60-Fache gestiegen“, „um 96 % gesunken“: Eine prozentuale Veränderung vergleicht zwei
Zeitpunkte, und jemand hat sie ausgesucht. Nimm den ersten aus einem Tief und den letzten aus einem
Hoch, und alles wächst. Tausch sie, und es bricht ein. Das Diagramm zur Schlagzeile zeigt meist nur
das Fenster dazwischen, mit Achsen, die daran angepasst sind. Was davor und danach kam, sieht dein
Leser nicht. Jede Zahl in so einer Schlagzeile kann stimmen. Die Lüge steckt in der Wahl des Fensters.

## Du bist dran: fünf Schlagzeilen, eine Saison

Das Diagramm zählt die Fänge pro Woche: je 7 Tage ab dem 15. März, so wie pandas'
`resample("7D")` sie schneidet. Jede Schlagzeile vergleicht ihre letzte Woche mit ihrer ersten.
Beginne mit „Einbruch“ und schalte das Diagramm dann auf die ganze Saison. Probier die anderen
Schlagzeilen aus, oder zieh an den beiden Reglern und bau dir deine eigene.

<Lesson />

Dieselben 36 Wochen ergeben fünf Schlagzeilen. Von der Woche ab dem 5. Juli (11 Vögel) bis zur Woche
ab dem 11. Oktober (655) stiegen die Fänge um 5.855 %. Vom 11. Oktober bis zur Woche ab dem 8. November (25) fielen sie um 96 %. Vom 17. Mai (125) bis zum 25. Oktober (124) änderte sich nichts,
obwohl das Sommerloch mit 9 Vögeln pro Woche und der Oktobergipfel beide dazwischen liegen. Erste
gegen letzte Woche ergibt +32 %. Und die allerletzte Woche fiel um 92 %, von 25 Vögeln auf 2, weil sie
nur einen Tag lang ist. Die Saison läuft bis zum 15. November, also enthält der letzte Block von
7 Tagen einen einzigen Tag. Ein Zeitraum, der noch nicht vorbei ist oder den der Kalender abschneidet,
sieht immer wie ein Rückgang aus.

Keine der fünf sagt, was die Saison gemacht hat. Der Vogelzug kommt und geht jeden Frühling und
Herbst, also unterscheiden sich zwei beliebige Wochen, und die Schlagzeile verrät nur, welche zwei
Wochen jemand ausgesucht hat. Ob Skerryholm mehr Vögel gefangen hat als sonst, bräuchte dieselben
Wochen aus einem anderen Jahr, und die Tabelle der Station enthält ein Jahr. Ein Vergleich zweier
Wochen kann diese Frage nicht beantworten.

Sieh dir „nur das Fenster“ noch einmal an. Die Achse von „Einbruch“ reicht von unter null bis 687, so
wie matplotlib jede Linie einpasst, mit 5 % Rand auf jeder Seite. Der Absturz füllt dann den ganzen
Rahmen. Es ist derselbe Griff wie bei einer abgeschnittenen Achse (`honest/truncated-axes`), diesmal
auf der x-Achse: Abgeschnitten wird Zeit, nicht die Null.

Ehrlich zeigst du eine Veränderung also so: Zeichne die ganze Reihe, die du hast, schattiere das
Fenster, über das du sprichst, und sag im Titel, welche Wochen du verglichen hast und warum sich die
Zahl ändert. Dann kann dein Leser es prüfen: Der Absturz nach dem Gipfel ist das Ende des Herbstzugs,
kein Einbruch des Vogelbestands. Lass einen unvollständigen Zeitraum weg, oder markier ihn.

## Die Bibliothek zeichnet es

Zuerst die Zahlen. `captures.resample("7D", on="caught_at").size()` zählt die Fänge in Blöcken von
7 Tagen ab dem ersten Tag
(siehe <DocLink lib="pandas" api="DataFrame.resample" />). Das ergibt 36 Blöcke, und der letzte enthält
2 Vögel von einem Tag. Jede Schlagzeile ist `weekly[last] / weekly[first] - 1`:

<PythonPanel code={examples.numbers} />

Das Diagramm zur Schlagzeile: nur das Fenster, `weekly.loc["2026-10-11":"2026-11-08"]`, fünf Wochen
mit angepassten Achsen. Der Titel nennt die Zahl und sonst nichts.

<PythonPanel code={examples.window} />

Das ehrliche Diagramm in vier Bibliotheken: jede volle Woche, das Fenster schattiert, der Befund und
sein Grund im Titel. Der letzte Block mit nur einem Tag fällt mit `weekly.iloc[:-1]` weg, und die
Achsenbeschriftung sagt, wie die Wochen geschnitten sind. matplotlib und seaborn schattieren mit <DocLink lib="matplotlib" api="axes.Axes.axvspan" />,
plotly mit <DocLink lib="plotly" api="graph_objects.Figure#add_vrect" /> und Altair mit einer
`mark_rect`-Ebene, die ihre eigene einzeilige Tabelle mitbringt
(<DocLink lib="altair" guide="marks/rect" />). Alle vier zeichnen dieselben 35 Wochen.

<LibraryPanels code={examples.libraries} />

<TryThis>

- Wähl in der Lektion „Ganze Saison“ und schalte zwischen den beiden Diagrammen hin und her. +32 %
  von März bis November stimmt, und es verdeckt beide Zugzeiten.
- Füg im ersten Panel `print(change("2026-05-10", "2026-06-28"))` hinzu: Der Frühling „bricht“ um
  94 % ein, von 163 Vögeln auf 9. Es ist dasselbe Muster wie im Herbst: Die Zugvögel sind durch.
- Ändere im zweiten Panel das Fenster zu `"2026-05-17":"2026-10-25"`. Der Titel sagt „Captures
  down 1 %“, und das Diagramm zeigt das Sommerloch und den Oktobergipfel.
- Lösch im matplotlib-Panel der vier die Zeile `weekly = weekly.iloc[:-1]`. Der letzte Punkt fällt
  auf 2 Vögel: eine Woche mit einem Tag.

</TryThis>

**Fazit:** Eine prozentuale Veränderung ist die Wahl zweier Zeitpunkte. Zeig die ganze Reihe,
schattiere das Fenster, das du vergleichst, und nenn es, und sag, warum sich die Zahlen ändern. Lass
einen unvollständigen Zeitraum weg, oder markier ihn.
