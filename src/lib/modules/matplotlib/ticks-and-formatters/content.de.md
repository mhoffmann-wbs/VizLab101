<script>
	import Lesson from './Lesson.svelte';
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

**Fazit:** Ein Locator entscheidet, wo die Ticks sitzen, ein Formatter, was an ihnen steht. Labels als
Liste werden nach Position zugeordnet, also gib sie zusammen mit ihren Ticks,
`ax.set_xticks(ticks, labels=…)`, nie `set_xticklabels` allein. Sollen die Ticks weiter ausdünnen, wenn
die Figure schrumpft, lass den Locator in Ruhe und gib der Achse stattdessen einen Formatter: einen
Format-String für Zahlen, eine Funktion für Namen.
