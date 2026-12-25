<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

matplotlib bietet dir zwei Wege, dieselbe Figure zu schreiben. **pyplot** (`plt.plot`, `plt.title`,
`plt.ylabel`) ist eine Sammlung von Funktionen mit Gedächtnis: Es merkt sich eine aktuelle Figure und
eine aktuelle Axes, und jede Funktion wirkt auf diese. Der **objektorientierte** Weg holt sich Figure
und Axes einmal (`fig, ax = plt.subplots()`) und ruft dann ihre Methoden auf (`ax.plot`,
`ax.set_title`). Beide landen bei denselben Objekten: Eine pyplot-Funktion sucht die aktuelle Axes
und ruft die Methode für dich auf. matplotlibs
Anleitung <DocLink lib="matplotlib" guide="users/explain/figure/api_interfaces" /> nennt sie die
implizite und die explizite Schnittstelle: pyplot ist bequem für interaktives Arbeiten und einfache
Skripte, und komplizierte Diagramme werden mit den Objekten oft einfacher.

Mit einer Axes lesen sich beide gleich. Mit zwei oder mehr entscheidet pyplots Gedächtnis, wo jede
Zeile landet, und das ist die zuletzt erzeugte Axes, nicht die, an die du denkst.

## Du bist dran: zwei Panels, zwei Skripte

Zwei Panels nebeneinander, links die Fänge pro Monat der Langstreckenzieher, rechts die der
Kurzstreckenzieher. Das pyplot-Skript zeichnet zuerst beide Linien und setzt dann die Titel und die
y-Beschriftung, so wie man es schreiben könnte. Das zweite Skript tut dasselbe mit Axes-Objekten.
Führ beide Zeile für Zeile aus.

<Lesson />

- **pyplot:** `plt.subplot(1, 2, 1)` macht die linke Axes zur aktuellen, `plt.subplot(1, 2, 2)` die
  rechte, und ab da wirkt jede Funktion auf die rechte. Beide `plt.title`-Aufrufe landen dort, der
  zweite ersetzt den ersten, und `plt.ylabel` setzt die y-Beschriftung zwischen die beiden Panels.
  Das linke Panel endet ohne Titel und ohne Beschriftung. Nichts warnt dich: Jeder Aufruf hat getan,
  was er sagt, auf der aktuellen Axes.
- **Axes-Objekte:** <DocLink lib="matplotlib" api="pyplot.subplots" /> erzeugt die Figure und beide
  Axes auf einmal und gibt sie dir als `left` und `right`. Jede Zeile nennt ihre Axes, also landet
  sie dort, in welcher Reihenfolge du die Zeilen auch schreibst. Das Skript ist sogar zwei Zeilen
  kürzer.

pyplots Funktionen sind meist die Methoden ohne `set_`. `plt.title` ruft `ax.set_title` auf der
aktuellen Axes auf und gibt zurück, was diese Methode zurückgibt:

| pyplot                     | an einer Axes                          |
| -------------------------- | -------------------------------------- |
| `plt.plot`                 | `ax.plot`                              |
| `plt.title`                | `ax.set_title`                         |
| `plt.xlabel`, `plt.ylabel` | `ax.set_xlabel`, `ax.set_ylabel`       |
| `plt.xlim`                 | `ax.set_xlim`                          |
| `plt.xticks`               | `ax.set_xticks`                        |
| `plt.legend`               | `ax.legend`                            |
| `plt.gca()`, `plt.gcf()`   | die aktuelle Axes, die aktuelle Figure |

## Die Bibliothek zeichnet es

Das pyplot-Skript, ausgeführt, mit einer Ausgabe dessen, was jede Axes am Ende hat. Es nutzt die
Funktionen <DocLink lib="matplotlib" api="pyplot.figure" />, <DocLink lib="matplotlib" api="pyplot.subplot" />,
sowie <DocLink lib="matplotlib" api="pyplot.plot" />, <DocLink lib="matplotlib" api="pyplot.title" />
und <DocLink lib="matplotlib" api="pyplot.ylabel" />. Am Ende holt der Aufruf
von <DocLink lib="matplotlib" api="pyplot.gcf" /> die aktuelle Figure, und ihre Liste
der Axes, <DocLink lib="matplotlib" api="figure.Figure.axes" />, enthält beide in der Reihenfolge, in
der sie entstanden sind.

<PythonPanel code={examples.pyplot} />

Die linke Axes: kein Titel, keine y-Beschriftung, eine Linie. Die rechte: der Titel der
Kurzstreckenzieher und die y-Beschriftung. Und die aktuelle Axes, die
von <DocLink lib="matplotlib" api="pyplot.gca" /> zurückgegebene, ist die rechte.

Dieselben Zeilen mit Axes-Objekten, mit <DocLink lib="matplotlib" api="axes.Axes.set_title" />
und <DocLink lib="matplotlib" api="axes.Axes.set_ylabel" />:

<PythonPanel code={examples.object} />

Jeder Titel auf seinem Panel, die y-Beschriftung links. Die Prüfung liest dieselben Objekte zurück,
mit <DocLink lib="matplotlib" api="axes.Axes.get_title" />
und <DocLink lib="matplotlib" api="axes.Axes.get_ylabel" />.

Um zu sehen, dass eine pyplot-Funktion ihre Arbeit nur an die aktuelle Axes weitergibt, ruf ein paar
davon an einer Figure auf, die du auch als `ax` hältst. `plt.title` gibt den Titel der Axes selbst
zurück, `ax.title`; `plt.xlim` und <DocLink lib="matplotlib" api="pyplot.xticks" /> ändern, was die
Axes über <DocLink lib="matplotlib" api="axes.Axes.get_xlim" /> und <DocLink lib="matplotlib" api="axes.Axes.get_xticks" /> meldet.
Die letzte Zeile bestätigt, dass `plt.gca()` gleich `ax` ist und `plt.gcf()` gleich `fig`.

<PythonPanel code={examples.wrappers} />

<TryThis>

- Verschieb im pyplot-Skript `plt.title("Long-distance migrants")` nach oben, direkt hinter das erste
  `plt.plot`. Jetzt ist beim Ausführen die linke Axes aktuell, und die Ausgabe gibt jedem Panel
  seinen Titel. Die y-Beschriftung landet weiterhin rechts.
- Füg dann `plt.subplot(1, 2, 1)` in die Zeile vor `plt.ylabel` ein. Mit denselben Argumenten
  erzeugt `plt.subplot` keine dritte Axes: Es macht die linke wieder zur aktuellen, und die
  y-Beschriftung geht dorthin. Die letzte Zeile der Ausgabe wird `False`. (`plt.sca(ax)` tut dasselbe
  für eine Axes, die du hältst, siehe <DocLink lib="matplotlib" api="pyplot.sca" />.)
- Ändere im Objekt-Skript `left.set_title(` zu `plt.title(`. pyplot weiß nichts von `left`: Es nimmt
  die aktuelle Axes, nach `plt.subplots` die zuletzt erzeugte, die rechte. Der Titel der
  Langstreckenzieher landet dort, und die nächste Zeile ersetzt ihn. Wer beide Stile mischt, holt
  sich pyplots Gedächtnis zurück.

</TryThis>

**Fazit:** pyplot-Funktionen wirken auf die aktuelle Axes, die zuletzt erzeugte oder gewählte, also
hängt es von den Zeilen davor ab, wo eine Zeile landet. Methoden einer Axes sagen selbst, wo sie
wirken. Die Objekte sind in beiden Stilen dieselben. Für ein schnelles einzelnes Diagramm ist pyplot
in Ordnung; sobald eine Figure mehr als eine Axes hat, hol sie dir mit `plt.subplots` und ruf ihre
Methoden auf. Jedes Modul ab hier tut das.
