<script>
	import Lesson from './Lesson.svelte';
	import Dates from './Dates.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';

	// Braces in prose would be Svelte expressions: the format strings go in as strings.
	const comma = 'set_major_formatter("{x:,.0f}")';
	const commaY = 'ax.yaxis.set_major_formatter("{x:,.0f}")';
</script>

Jede Achse in matplotlib gibt ihre Ticks an zwei Objekte ab. Ein **Locator** entscheidet, wo die
Ticks sitzen, und ein **Formatter**, was an jedem steht. Von Haus aus bekommen beide Achsen einen
`AutoLocator`, der einen runden Schritt wählt, der zur Länge der Achse passt (das Figure-Kapitel hat
gezeigt, wie er die Ticks auf einer kleinen Figure ausdünnt), und einen `ScalarFormatter`, der die
Zahlen schreibt. Der Guide <DocLink lib="matplotlib" guide="users/explain/axes/axes_ticks" /> geht
beide durch.

Was an den Ticks steht, änderst du auf eine von zwei Arten. Du kannst matplotlib eine Liste von Labels
geben oder der Achse einen Formatter, der aus dem Wert jedes Ticks sein Label macht. Die Liste hat
einen Haken: Sie wird den Ticks nach Position zugeordnet, und der Locator liefert mehr Ticks, als du
siehst.

## Du bist dran: Monate benennen

Die Fänge pro Monat der drei Strategien, mit den Monaten 3 bis 11 auf der x-Achse. Gib ihnen auf drei
Arten Namen oder lass die Zahlen stehen, und ändere die Breite der Figure. Gestrichelte Ticks außerhalb
der Axes sind Ticks, die der Locator jenseits der Enden der Ansicht geliefert hat: matplotlib zeichnet
sie nicht, aber sie zählen mit.

<Lesson />

- **Nur `set_xticklabels`:** Bei 6,4 in liefert der Locator elf Ticks, 2 bis 12, für eine Ansicht von
  2,6 bis 11,4. Die neun Namen landen auf den ersten neun davon: „Mar“ auf der versteckten 2, „Apr“ auf
  3 und so weiter bis „Nov“ auf 10. Der Tick bei 11 bekommt nichts. Jeder Monat trägt den Namen des
  Monats danach. Von 2,8 bis 4,8 in geht der Locator in Zweierschritten und liefert 2 bis 12 in Zweiern, also
  landet „Apr“ zufällig auf April, „May“ auf Juni, „Jun“ auf August, „Jul“ auf Oktober. matplotlib warnt
  (`set_ticklabels() should only be used with a fixed number of ticks`), aber die Figure sieht gut aus,
  solange du die Monate nicht nachprüfst.
- **`set_xticks(months.index, labels=names)`:** ein Tick auf jedem Monat, jeder mit seinem eigenen
  Namen, bei jeder Breite. <DocLink lib="matplotlib" api="axes.Axes.set_xticks" /> tauscht den Locator
  gegen einen `FixedLocator`, also dünnt nichts die neun Ticks aus. Bei 2,8 und 2,4 in laufen die Namen
  ineinander.
- **Ein Formatter:** <DocLink lib="matplotlib" api="axis.Axis.set_major_formatter" /> nimmt eine
  Funktion des Tick-Werts (und seiner Position, `pos`), und der Locator bleibt, wie er war. Die Namen
  dünnen mit den Ticks aus, und jeder gehört zu seinem Tick. Bei 2,4 in wählt der Locator einen Schritt
  von 2,5 Monaten, und die Funktion hat für den Tick bei 7,5 keinen Namen, er bleibt leer.

Auf der y-Achse genügt ein Format-String: <code>{comma}</code> erzeugt
einen <DocLink lib="matplotlib" api="ticker#StrMethodFormatter" />, der 1,000 statt 1000 schreibt (mit dem
Komma als Tausendertrennzeichen, wie Python es formatiert). Aus einer Funktion wird
ein <DocLink lib="matplotlib" api="ticker#FuncFormatter" />. Und der voreingestellte `ScalarFormatter` gibt
jedem Label so viele Nachkommastellen, wie das feinste braucht: Bei 2,4 in steht auf der x-Achse 5.0,
7.5, 10.0.

## Die Bibliothek zeichnet es

Die voreingestellte Figure und was ihre Achsen
enthalten: <DocLink lib="matplotlib" api="axis.Axis.get_major_locator" />
und <DocLink lib="matplotlib" api="axis.Axis.get_major_formatter" /> geben die beiden Objekte
zurück, <DocLink lib="matplotlib" api="axes.Axes.get_xticks" /> die Ticks, die der Locator gesetzt hat. Die
y-Labels kommen aus <DocLink lib="matplotlib" api="axes.Axes.get_yticklabels" />, der Text von jedem
aus <DocLink lib="matplotlib" api="text#Text.get_text" />. Gesetzt werden die Ticks erst, wenn die
Figure angeordnet wird, deshalb ruft das Skript zuerst `fig.draw_without_rendering()` auf.

<PythonPanel code={examples.objects} />

Elf x-Ticks für eine Ansicht von 2,6 bis 11,4 und zehn y-Labels von −200 bis 1600 für eine Ansicht,
die knapp unter 0 beginnt: Auf beiden Achsen liefert der Locator einen Tick jenseits jedes Endes.

Jetzt die Namen nach Position, mit <DocLink lib="matplotlib" api="axes.Axes.set_xticklabels" />. Das
Skript druckt jeden Tick mit dem Label, das er
laut <DocLink lib="matplotlib" api="axes.Axes.get_xticklabels" /> bekommen hat, und markiert die zwei
außerhalb der Ansicht (<DocLink lib="matplotlib" api="axes.Axes.get_xlim" />). Die Warnung steht über
der Ausgabe.

<PythonPanel code={examples.shifted} />

„Mar“ auf 2, außerhalb der Ansicht. Ab 3 trägt jeder Monat den Namen des nächsten.

Die Galerien <DocLink lib="matplotlib" guide="gallery/ticks/tick-locators" />
und <DocLink lib="matplotlib" guide="gallery/ticks/tick-formatters" /> zeigen jeden Locator und
Formatter, den matplotlib hat, darunter <DocLink lib="matplotlib" api="ticker#MultipleLocator" />, der
auf jedes Vielfache eines Schritts einen Tick setzt. Du setzt ihn
mit <DocLink lib="matplotlib" api="axis.Axis.set_major_locator" />.

<TryThis>

- Ersetz im zweiten Skript `ax.set_xticklabels(names)` durch
  `ax.set_xticks(months.index, labels=names)`. Jetzt ist 3 „Mar“ und 11 „Nov“, es gibt neun Ticks und
  keine außerhalb der Ansicht, und die Warnung ist weg.
- Ergänze im ersten Skript <code>{commaY}</code> in der Zeile vor
  `fig.draw_without_rendering()`. Der y-Formatter wird ein `StrMethodFormatter`, und die Labels lauten
  `1,000`, `1,200`, `1,400`.
- Ergänze dann `from matplotlib.ticker import MultipleLocator` bei den Imports und
  `ax.yaxis.set_major_locator(MultipleLocator(500))` vor der Formatter-Zeile. Die y-Ticks rücken auf
  jedes Vielfache von 500: `−500`, `0`, `500`, `1,000`, `1,500`, wieder einer jenseits jedes Endes.

</TryThis>

## Datum auf der Achse

Für eine Achse ist ein Datum eine Zahl: matplotlib zählt die Tage seit dem 1. Januar 1970, der

1. April 2026 ist also 20544.0. Gibst du ihr eine Datumsspalte, setzt sie ein Paar auf die Achse, das den
   Kalender kennt. Ein <DocLink lib="matplotlib" api="dates#AutoDateLocator" /> wählt die Ticks nach dem
   Bereich, den die Ansicht abdeckt (Tage, Wochen, den Ersten jedes Monats), und ein <DocLink lib="matplotlib" api="dates#AutoDateFormatter" /> schreibt so viel vom Datum, wie dieser Bereich
   braucht. Keiner von beiden schaut auf die Breite der Figure. Wird die Figure schmal, bleiben die Ticks
   also, wo sie sind, und ihre Labels laufen ineinander. Jedes Zeitdiagramm der Station hat diese Achse:
   die Fänge pro Tag der Saison 2026, 246 Tage vom 15. März bis zum 15. November, 4499 Vögel, der
   fangreichste Tag der 14. Oktober mit 286.

## Du bist dran: der Kalender auf der Achse

Ändere, wie die x-Labels geschrieben werden, welchen Bereich die Ansicht zeigt und wie breit die Figure
ist. Labels, die in ein Nachbarlabel laufen, werden rot und fett, und die Zeile unter der Skizze zählt
sie. Die zweite Wahl für die y-Achse zeichnet den Anteil der bisherigen Fänge an der Saison, mit
Prozent-Labels.

<Dates />

- **Die Voreinstellung, ganze Saison:** acht Ticks, vom Ersten im April bis zum Ersten im November (die
  Ansicht beginnt am 2. März, der 1. März liegt also außerhalb), geschrieben `2026-04` bis `2026-11`.
  Jedes Label ist 41,5 pt breit, und bei 6,4 in liegen die Ticks 39,8 bis 41,1 pt auseinander, die
  Labels stoßen also aneinander. Sie laufen bei jeder Breite bis 6,4 in ineinander und passen ab
  6,8 in. Nichts dünnt die Ticks aus: Es sind dieselben acht bei 2,4 in.
- **`tick_params(rotation=45)`:** derselbe Text, gedreht. Ein Label braucht jetzt etwa 36 pt entlang der
  Achse statt 41,5, und die Labels passen ab 6,0 in statt ab 6,8. Das Drehen kostet Platz unter den
  Axes: Die Standardränder von matplotlib lassen dort 28,5 pt frei, die gedrehten Labels ragen also aus
  der Figure heraus. Die Skizze zeichnet sie außerhalb ihres Rands. `layout="constrained"` schafft
  Platz für sie, und das Panel darunter schneidet sein Bild auf die Labels zu.
- **`MonthLocator` + `"%b"`:** dieselben acht Ticks, geschrieben `Apr` bis `Nov`, jedes 12 bis 21 pt
  breit. Sie passen ab 3,2 in. Aber das Paar kennt nur Monate. Zoome auf den Oktober, und dem Locator
  bleiben zwei Ticks, der Erste im Oktober und im November. Zoome auf eine Woche, 12. bis 19. Oktober,
  und in der Ansicht liegt kein Monatserster, also weicht `MonthLocator` auf die beiden Enden der
  Ansicht aus, und beide werden `Oct` geschrieben.
- **`ConciseDateFormatter`:** dieselben Ticks wie die Voreinstellung, und für die Saison dieselben Namen
  wie `%b`, aber das Jahr steht nicht an jedem Tick: `2026` steht einmal am rechten Ende, als
  Offset-Text der Achse. Anders als das feste Paar folgt er dem Bereich. Im Oktober lauten die Labels
  `Oct`, `05`, `09` … `29`, `Nov`, mit `2026-Nov` rechts, in der Woche `12` bis `19` mit `2026-Oct`, und in
  der Woche passen die Labels bei jeder Breite.
- **Die Voreinstellung im Oktober und in der Woche:** Der Formatter schreibt den ganzen Tag,
  `2026-10-01` (57,7 pt breit) alle vier Tage und dann `2026-11-01` drei Tage später, in der Woche
  eins pro Tag. Im Oktober laufen sie bei jeder Breite bis 9,6 in ineinander, gedreht bis 8,8 in. In
  der Woche laufen sie bis 7,2 in ineinander, gedreht bis 6,0 in.

## Die Bibliothek zeichnet es: Datum auf der Achse

Drei Axes mit derselben Linie, jede mit einem eigenen Paar aus Locator und Formatter. Das Skript druckt
die Klassen und den Text jedes Labels, wie im ersten Beispiel. Den Offset-Text liefert <DocLink lib="matplotlib" api="axis.Axis.get_offset_text" />. Die Fänge pro Tag kommen
aus <DocLink lib="pandas" api="DataFrame.resample" />: `resample("D").size()` zählt die Zeilen jedes
Tages und gibt einem Tag ohne Fang eine 0. <DocLink lib="matplotlib" api="dates#MonthLocator" /> und <DocLink lib="matplotlib" api="dates#DateFormatter" /> nehmen den Platz eines Monats und ein
`strftime`-Format (`%b` ist der abgekürzte Monatsname),
der <DocLink lib="matplotlib" api="dates#ConciseDateFormatter" /> den Locator, dem er folgt. Der Guide <DocLink lib="matplotlib" guide="gallery/ticks/date_concise_formatter" /> zeigt ihn an weiteren
Bereichen.

<PythonPanel code={examples.dates} />

Die Voreinstellung sind ein `AutoDateLocator` und ein `AutoDateFormatter`, die `2026-04` bis `2026-11`
schreiben. `MonthLocator` mit `DateFormatter("%b")` schreibt `Apr` bis `Nov`, und `ConciseDateFormatter`
schreibt dieselben Namen mit `'2026'` im Offset-Text. Der erste Tick ist die Zahl 20544.0,
und <DocLink lib="matplotlib" api="dates#num2date" /> macht daraus wieder 2026-04-01.

Das zweite Skript zeichnet den Anteil der bisherigen Fänge an der Saison: die laufende Summe der Tage
(<DocLink lib="pandas" api="Series.cumsum" />) geteilt durch ihre Gesamtzahl
(<DocLink lib="pandas" api="Series.sum" />), eine Zahl von 0 bis 1. Ein <DocLink lib="matplotlib" api="ticker#PercentFormatter" /> mit `xmax=1` schreibt 1.0 als `100%`. Mit dem
Standardrand reicht die Ansicht ein Stück über 0 und 1 hinaus, und die Ticks des Locators bei −20% und
120% liegen außerhalb. Das Skript dreht auch die x-Labels
mit <DocLink lib="matplotlib" api="axes.Axes.tick_params" /> und misst das erste Label
mit <DocLink lib="matplotlib" api="artist.Artist.get_window_extent" /> davor und danach.

<PythonPanel code={examples.share} />

Die y-Labels lauten `−20%`, `0%` … `100%`, `120%`. Das x-Label ist flach 41.4 pt breit und gedreht
36.4 pt. Bis zum 30. September waren 66,4 % der Fänge der Saison gemacht, die Hälfte schon bis zum 8. September. Ein Drittel der Fänge, 32,8 %, kam nach dem 1. Oktober, als der Anteil bei 67,2 % stand.

<TryThis>

- Ergänze im ersten Skript `for ax in axs: ax.set_xlim(pd.Timestamp("2026-10-12"), pd.Timestamp("2026-10-19"))`
  in eigenen Zeilen vor `fig.draw_without_rendering()`
  (<DocLink lib="matplotlib" api="axes.Axes.set_xlim" />, <DocLink lib="pandas" api="Timestamp" />).
  Die Voreinstellung schreibt jetzt für jeden Tag ein Label, `2026-10-12` bis `2026-10-19`,
  `MonthLocator` schreibt zweimal `Oct`, und `ConciseDateFormatter` schreibt `12` bis `19` mit
  `'2026-Oct'` im Offset-Text.
- Ändere im ersten Skript `MonthLocator()` in `MonthLocator(interval=2)` und `"%b"` in `"%d %b"`. Die
  mittlere Axes hat Ticks auf jedem zweiten Monat, `01 Apr`, `01 Jun`, `01 Aug`, `01 Oct`.
- Ändere im zweiten Skript `PercentFormatter(xmax=1)` in `PercentFormatter(xmax=1, decimals=1)`. Die
  Labels lauten `20.0%`, `100.0%`.

</TryThis>

**Fazit:** Ein Locator entscheidet, wo die Ticks sitzen, ein Formatter, was an ihnen steht. Labels als
Liste werden nach Position zugeordnet, also gib sie zusammen mit ihren Ticks,
`ax.set_xticks(ticks, labels=…)`, nie `set_xticklabels` allein. Sollen die Ticks weiter ausdünnen, wenn
die Figure schrumpft, lass den Locator in Ruhe und gib der Achse stattdessen einen Formatter: einen
Format-String für Zahlen, eine Funktion für Namen. Eine Datumsachse sind Zahlen mit einem Locator und einem Formatter, die den Kalender kennen. Sie lesen
den Bereich der Ansicht, nicht die Breite der Figure, also laufen lange Labels wie `2026-10-01`
ineinander, wenn die Figure schmal wird. Schreib kurze (`MonthLocator` mit `"%b"` oder
`ConciseDateFormatter`, der das Jahr ans Ende setzt und dem Bereich folgt) oder dreh sie mit
`tick_params(rotation=45)`. Das feste Paar passt zu einem Bereich und ist für einen anderen falsch.
`PercentFormatter(xmax=1)` schreibt Anteile als Prozent.
