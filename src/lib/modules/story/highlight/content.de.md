<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Ein Diagramm mit allen Balken in einer Farbe enthält die Antworten auf viele Fragen und zeigt keine
davon. Eine Hervorhebung wählt eine aus: Die Balken, um die es geht, bekommen eine Farbe, der Rest wird
grau. In [Grau plus eins](../../colour/grey-plus-one/) hast du das Rezept für eine Linie unter zwölf
kennengelernt. In diesem Modul geht es um den Schritt davor: **welche** Balken aufleuchten. Das
entscheidet nicht das Diagramm, sondern deine Frage, und dasselbe Diagramm bekommt für jede Frage eine
andere Hervorhebung.

Eine Hervorhebung kann ein Balken sein, eine Gruppe von Balken mit einer gemeinsamen Eigenschaft oder
jeder Balken, dessen Zahl eine Bedingung erfüllt. Im Code ist es immer dasselbe: eine True/False-Spalte,
aus der Frage berechnet.

## Du bist dran: ein Diagramm, drei Fragen

Das Diagramm zeigt, wie oft jede der 25 Arten 2026 auf Skerryholm gefangen wurde, die häufigste zuerst.
Wähle eine Frage und sieh, welche Balken aufleuchten. Dann klicke einen beliebigen Balken an, um nach
dieser Art zu fragen.

<Lesson />

Die drei Fragen lassen im selben Diagramm drei verschiedene Mengen von Balken aufleuchten. Bei der
ersten macht die Hervorhebung kaum einen Unterschied: Das Rotkehlchen steht schon oben, weil die Balken
nach Anzahl sortiert sind. Die Sortierung beantwortet „Was ist am größten?“ von selbst. Bei der zweiten
Frage verdient sich die Hervorhebung ihren Platz. Die elf Langstreckenzieher stehen auf den Plätzen 3
bis 25, zwischen den anderen, und keine Sortierung nach Anzahl kann sie zusammenbringen. Die Farbe
gruppiert sie, ohne einen Balken zu verschieben. So siehst du sofort, dass nur einer von ihnen, der
Fitis, unter den ersten sechs ist und dass auch die zwei seltensten Arten Langstreckenzieher sind. Die
dritte Frage wählt Balken nach ihrer Zahl, nicht nach ihrem Namen: Ändere die Schwelle, und die Menge
ändert sich.

In jedem Fall tragen die hervorgehobenen Balken auch ihre Zahlen, und der Titel nennt die Antwort. Die
Farbe zeigt hin, Zahlen und Titel sagen, worauf. Die Farbe ist nie das einzige Signal, und wer dein Blau
nicht von deinem Grau unterscheiden kann, bekommt die Aussage trotzdem.

## Die Bibliothek zeichnet es

Zuerst die drei Antworten, aus einer Tabelle von Zahlen: eine Zeile pro Art mit Namen, Zugstrategie
und Fängen (<DocLink lib="pandas" api="DataFrame.join" /> stellt die Zahlen
aus <DocLink lib="pandas" api="Series.value_counts" /> neben die Artentabelle, verbunden über den
Artcode).

<PythonPanel code={examples.numbers} />

Jetzt das Diagramm zur zweiten Frage. Die Hervorhebung ist eine Zeile pandas,
`counts["highlight"] = counts["strategy"] == "long-distance"`, und der Titel wird aus derselben Spalte
berechnet, also können die beiden nicht auseinanderlaufen. Eine zweite Spalte, `label`, enthält die
Zahl jedes hervorgehobenen Balkens und für die anderen einen leeren Text. Jede Bibliothek macht aus der
True/False-Spalte auf ihre Art zwei Farben:

- **matplotlib**: <DocLink lib="pandas" api="Series.map" /> macht aus True und False eine Farbe pro
  Balken, und <DocLink lib="matplotlib" api="axes.Axes.barh" /> nimmt die Liste als `color=`. barh
  zeichnet den ersten Balken unten, also setzt <DocLink lib="matplotlib" api="axes.Axes.invert_yaxis" />
  das Rotkehlchen nach oben. Die Methode <DocLink lib="matplotlib" api="axes.Axes.bar_label" /> schreibt
  die Spalte `label` neben die Balken.
- **seaborn**: `hue="highlight"` mit einer `palette`, die für True und für False je eine Farbe nennt.
  Die Funktion <DocLink lib="seaborn" api="barplot" /> entsättigt ihre Farben standardmäßig
  (`saturation=0.75`), aus `#1f77b4` wird ein matteres `#3274a1`; mit `saturation=1` bleibt die Farbe,
  die du angegeben hast. Das Grau hat keine Sättigung zu verlieren. `legend=False`, weil der Titel sagt,
  was die Farbe bedeutet. seaborn zeichnet eine Gruppe von Balken pro hue-Wert, False zuerst, also
  enthält `ax.containers[1]` die hervorgehobenen Balken zum Beschriften.
- **plotly**: <DocLink lib="plotly" api="express.bar" /> mit `color="highlight"` und einer
  `color_discrete_map` teilt die Balken in zwei Traces, einen pro Wert. Jeder Trace bringt seine
  Kategorien in seiner eigenen Reihenfolge mit, also hält `category_orders` die Sortierung nach Anzahl;
  plotly express dreht diese Liste auf einer y-Achse um, damit die erste Art oben steht.
  `showlegend=False` blendet die Legende aus („highlight: False, True“), die nur den Titel wiederholen
  würde. `text="label"` mit `textposition="outside"` schreibt die Zahlen hinter die Enden der Balken.
- **Altair**: gar keine Farbskala. <DocLink lib="altair" api="api/when" /> setzt die Farbe jedes Balkens
  aus einer Bedingung an seine Zeile, `alt.datum.highlight`, mit festen Farben
  aus <DocLink lib="altair" api="api/value" />. `sort=None` auf y behält die Reihenfolge der Zeilen, die
  pandas schon sortiert hat. Die Zahlen sind eine Textebene auf denselben Daten, mit der Spalte `label`
  als Text.

<LibraryPanels code={examples.libraries} />

<TryThis>

- Stell im matplotlib-Panel die dritte Frage: `counts["highlight"] = counts["count"] < 60`. Die vier
  Balken ganz unten leuchten auf, aber der Titel spricht noch von Langstreckenziehern. Schreib ihn aus
  `lit` neu: `title = f"{len(lit)} species with fewer than 60 captures each"`.
- Frag nach einer Art: `counts["highlight"] = counts["name"] == "Robin"`. Das Rotkehlchen ist schon der
  oberste Balken: Hier hat die Sortierung die Arbeit gemacht, und die Hervorhebung bestätigt sie nur.
- Lösche im seaborn-Panel `saturation=1,`. Das Blau wird matter (`#3274a1`); das Grau bleibt, wie es
  ist.
- Lösche im plotly-Panel die Zeile mit `category_orders`. Jeder Trace bringt jetzt seine eigenen
  Kategorien mit, Grau zuerst: Das Rotkehlchen rutscht nach unten, und die elf blauen Balken stapeln sich
  als Block über den grauen, der Steinschmätzer ganz oben.
- Lösche im Altair-Panel `sort=None, `. Altair sortiert die Namen von A bis Z, und die hervorgehobenen
  Balken sind auf eine neue Art verstreut, die nichts bedeutet.

</TryThis>

**Fazit:** Entscheide, was dein Diagramm beantwortet, bevor du entscheidest, was du einfärbst. Schreib
die Hervorhebung als Bedingung an die Daten (ein Balken, eine Gruppe, eine Schwelle), berechne den
Titel aus derselben Bedingung und gib den hervorgehobenen Balken ihre Zahlen, damit die Farbe nie das
einzige Signal ist.
