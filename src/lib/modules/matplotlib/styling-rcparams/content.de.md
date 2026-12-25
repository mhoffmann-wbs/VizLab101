<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Jede Farbe, Linienbreite und Schriftgröße in einer matplotlib-Figure, die du nicht als Argument
übergeben hast, kommt aus einer Tabelle: `mpl.rcParams`, einem dict mit matplotlibs Einstellungen
(`"axes.facecolor"`, `"lines.linewidth"`, `"font.size"` und über 300 weitere). Ein **Style-Sheet**
ist ein kleineres dict mit denselben Schlüsseln. <DocLink lib="matplotlib" api="style#use" /> schreibt
es in die `rcParams`, und von da an zeichnet matplotlib mit diesen Werten. Der
Guide <DocLink lib="matplotlib" guide="users/explain/customizing" /> beschreibt alle drei Wege:
Style-Sheets, von Hand gesetzte `rcParams` und eine `matplotlibrc`-Datei.

Zwei Regeln entscheiden, was du bekommst. **Der zuletzt gesetzte Wert gewinnt**: rcParams, die du nach
einem Style setzt, ersetzen die des Styles. Und **ein Artist liest die `rcParams`, wenn er entsteht**.
`plt.subplots` legt die Figure und die Axes an, mit Hintergrund, Spines, Gitter, Farbzyklus, Ticks und
Achsenbeschriftungen. `ax.plot` legt eine Linie an, `ax.set_title` setzt den Titel, `ax.legend` legt
die Legende an. Änderst du die `rcParams` nach `plt.subplots`, hat die Axes schon gelesen, was sie
braucht.

## Du bist dran: eine Figure, vier Styles

Die Fänge pro Monat der drei Strategien aus dem Figure-Kapitel, in vier der Style-Sheets, die
matplotlib mitbringt. Fünf eigene rcParams können obendrauf: keine obere und rechte Spine, 11 pt
Text, 2,5 pt breite Linien, der Titel links. Dann verschieb beides hinter `plt.subplots`. Die Tabelle
sagt, was jeder Teil der Figure bekommen hat, woher der Wert kam und welcher Aufruf ihn gelesen hat.

<Lesson />

- **Vor `plt.subplots`:** Der Style erreicht alles. fivethirtyeight setzt eine graue Figure und Axes
  (`#f0f0f0`), ein Gitter, einen eigenen Farbzyklus, 14 pt Text, 4 pt breite Linien und keine
  Tick-Striche, und er rückt die Axes auf 8 % und 95 % der Breite der Figure. ggplot gibt die graue
  Axes mit weißem Gitter, seaborn-v0_8-whitegrid, der Look von seaborn 0.8, ein helles Gitter und
  eine Legende ohne Rahmen.
- **Deine rcParams obendrauf:** Sie werden nach dem Style gesetzt, also gewinnen deine, wo beide einen
  Schlüssel setzen. Mit fivethirtyeight sinkt der Text von 14 auf 11 pt, die Linien von 4 auf
  2,5 pt, und der Titel, 1,44 × 11 = 15,84 pt, rückt nach links. Der graue Hintergrund bleibt der des
  Styles: Diesen Schlüssel hast du nicht gesetzt.
- **Nach `plt.subplots`:** Mit fivethirtyeight behalten 8 der 12 Teile matplotlibs Voreinstellung:
  eine weiße Axes, kein Gitter, das voreingestellte Blau, Orange und Grün, 10 pt große Tick-Labels.
  Linien, Titel und Legende entstehen danach, sie bekommen den Style: 4 pt breite Linien in den
  voreingestellten Farben unter einem 20,16 pt großen Titel. Der Style default ändert nichts, seine
  Figure sieht so oder so gleich aus. Ein Teil gerät aus dem Takt: Wie viele Ticks passen, rechnet
  matplotlib erst beim Zeichnen aus, mit den 14 pt dieses Moments, also bekommen die 10 pt großen
  Labels nur 4 Ticks (4, 6, 8, 10) statt 9.

## Die Bibliothek zeichnet es

Ein Style-Sheet ist ein dict, das du lesen kannst. `mpl.style.library` enthält jeden Style, den
matplotlib kennt, und ggplot setzt 22 der 322 rcParams. <DocLink lib="matplotlib" api="style#context" />
setzt einen Style nur für einen `with`-Block und stellt an seinem Ende die alten Werte wieder her. Die
Figure darin ist in ggplot gezeichnet, danach ist `axes.facecolor` wieder weiß.

<PythonPanel code={examples.library} />

Die Werte kommen so zurück, wie die Style-Datei sie schreibt (`'#E5E5E5'`, `'white'`), nicht als
Farben, die matplotlib aufgelöst hat. Was ein Artist wirklich bekommen hat, fragst du den Artist. Dieses
Skript setzt fivethirtyeight nach `plt.subplots`, wie die Lektion oben, und liest die Werte zurück:
mit <DocLink lib="matplotlib" api="axes.Axes.get_facecolor" />, die Gitterlinien
aus <DocLink lib="matplotlib" api="axis.Axis.get_gridlines" />, Farbe und Breite der ersten Linie
aus <DocLink lib="matplotlib" api="lines.Line2D#get_color" />
und <DocLink lib="matplotlib" api="lines.Line2D#get_linewidth" />, die Schriftgrößen
mit <DocLink lib="matplotlib" api="text#Text.get_fontsize" />.
Mit <DocLink lib="matplotlib" api="colors.to_hex" /> steht jede Farbe in derselben Schreibweise da.

<PythonPanel code={examples.late} />

Eine weiße Axes ohne Gitter, das voreingestellte Blau, 10 pt große Tick-Labels: alles von
`plt.subplots` angelegt. Aber die Linie ist 4 pt breit und der Titel 20,16 pt groß (`x-large`,
1,44 × 14): später entstanden, aus dem Style.

Drei Wege, die Werte zu setzen, von der größten Reichweite zur kleinsten:

| wie                                              | erreicht                                             |
| ------------------------------------------------ | ---------------------------------------------------- |
| `plt.style.use(…)`, `mpl.rcParams[…] = …`        | jeden Artist, der danach entsteht, bis du es änderst |
| `with plt.style.context(…)`, `mpl.rc_context(…)` | die Artists, die im `with`-Block entstehen           |
| ein Keyword: `ax.plot(…, linewidth=1.5)`         | diesen einen Artist; es schlägt jeden rcParam        |

In einem Notebook gilt `plt.style.use` für jede spätere Zelle, bis du den Kernel neu startest oder
`plt.style.use("default")` aufrufst. Hier beginnt jeder Lauf mit matplotlibs Voreinstellungen, wie ein
frischer Kernel. <DocLink lib="matplotlib" api="matplotlib_configuration#rc_context" /> tut für
einzelne rcParams, was `plt.style.context` für einen Style tut. Die
Galerie <DocLink lib="matplotlib" guide="gallery/style_sheets/style_sheets_reference" /> zeigt jedes
Style-Sheet an denselben Diagrammen.

<TryThis>

- Verschieb im zweiten Skript `plt.style.use("fivethirtyeight")` in die Zeile vor `plt.subplots`. Jetzt
  liest auch die Axes den Style: Hintergrund `#f0f0f0`, Gitter `True`, die erste Linie im
  `#008fd5` von fivethirtyeight, Tick-Labels 14 pt. Der Titel bleibt bei 20,16 pt.
- Ergänze dann `linewidth=1.5` im Aufruf von `ax.plot`. Ein Keyword schlägt den rcParam: Die erste
  Linie ist 1,5 pt breit, in der Farbe des Styles.
- Ersetz den Namen des Styles durch eine Liste,
  `plt.style.use(["fivethirtyeight", "tableau-colorblind10"])`. Styles werden der Reihe nach
  angewandt, und tableau-colorblind10 setzt nur den Farbzyklus: Der Hintergrund bleibt grau, die
  erste Linie wird `#006ba4`.

</TryThis>

**Fazit:** Das Aussehen von matplotlib ist eine Tabelle von Voreinstellungen, die `rcParams`, und ein
Style-Sheet ist ein Satz davon. Spätere Einstellungen gewinnen über frühere, und ein Keyword gewinnt
über beide. Jeder Artist liest die Tabelle, wenn er entsteht. Setz einen Style also vor
`plt.subplots`, oder pack die ganze Figure in `with plt.style.context(…)`, und heb dir die Keywords
für die eine Linie auf, die anders aussehen soll.
