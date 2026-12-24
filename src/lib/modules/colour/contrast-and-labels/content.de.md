<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Eine Heatmap trägt ihre Zahlen oft in den Zellen, damit du den genauen Wert lesen kannst und
trotzdem das Muster siehst. Lesbar ist eine Zahl aber nur, wenn sie sich von ihrer Zelle abhebt, und
wie stark sie das tut, lässt sich messen. Die Web Content Accessibility Guidelines (WCAG) geben
jeder Farbe eine **relative Leuchtdichte**, von 0 für Schwarz bis 1 für Weiß, und zwei Farben ein
**Kontrastverhältnis**: (hellere + 0,05) geteilt durch (dunklere + 0,05). Es reicht von 1:1 (dieselbe
Farbe) bis 21:1 (Schwarz auf Weiß). Normaler Text braucht mindestens **4,5:1**, großer Text und die
Teile eines Diagramms, die du sehen musst, brauchen 3:1.

Eine Farbskala, die du als Reihenfolge lesen kannst, läuft von dunkel nach hell (siehe
[wahrnehmungsgleichmäßige Farbskalen](../perceptual-uniformity/)). Genau das macht Beschriftungen
schwierig: Keine einzelne Textfarbe passt auf beide Enden.

## Du bist dran: 72 Zahlen auf viridis

Die Heatmap zeigt, wie viele Vögel jedes der 12 Netze von Skerryholm pro Monat gefangen hat, von
April bis September, in viridis, mit der Zahl in jeder Zelle. Fang mit schwarzen Beschriftungen an
und probier dann die anderen Regeln aus. Ein gestrichelter Rahmen markiert jede Beschriftung unter
4,5:1. Das Diagramm rechts setzt jede Zelle auf ihre Leuchtdichte und den Kontrast ihrer
Beschriftung; fahr mit der Maus über eine Zelle oder wähl die Heatmap mit der Tastatur an und nimm
die Pfeiltasten, um eine Zelle zu lesen.

<Lesson />

In Schwarz liegen 59 der 72 Beschriftungen unter 4,5:1: Die meisten Zahlen sind klein, und viridis
ist auf dem größten Teil seiner Länge dunkel. Der einzelne Vogel in N04 im Juli steht auf dem
dunkelsten Violett, mit 1,38:1. In Weiß wandert das Problem ans helle Ende: 12 Beschriftungen fallen
durch, und die 169 Vögel von N01 im September kommen auf Gelb nur auf 1,26:1. Die Textfarbe muss sich
nach der Zelle richten.

seaborn und plotly erledigen das für dich, jedes nach seiner eigenen Regel, und keine erreicht immer
4,5:1. seaborn schreibt dunkelgrau (`#262626`), wo die Leuchtdichte der Zelle über 0,408 liegt, sonst
weiß. Dieser Wechsel kommt spät: Auf den grünen Zellen bleibt es zu lange bei Weiß, und die 118 Vögel
von N01 im April bekommen 2,37:1. Acht Beschriftungen liegen unter 4,5:1, vier davon unter 3:1.
plotly.js nimmt weiß oder dunkelgrau (`#444444`), je nachdem, was stärker mit der Zelle kontrastiert.
Es wählt nie das Falsche, aber `#444444` ist nicht Schwarz: In der Mitte der Skala erreicht keine der
beiden Farben 4,5:1 (bestenfalls 3,12:1, bei einer Leuchtdichte von 0,286). Neun Beschriftungen
reichen nicht, keine liegt unter 3:1.

Das Bessere von **Schwarz und Weiß** für jede Zelle braucht nur eine Zahl: schwarz über einer
Leuchtdichte von 0,179, darunter weiß. Bei 0,179 geben beide √21 ≈ 4,58:1, und auf jeder anderen
Farbe gibt eine von beiden mehr. Diese Regel schafft 4,5:1 also auf jedem Hintergrund, nicht nur auf
viridis. Hier kommt N01 im Mai am knappsten weg, 74 Vögel in Schwarz, mit 4,60:1.

## Die Bibliothek zeichnet es

Der Code berechnet beide Maße mit NumPy. `image.cmap(image.norm(...))` liefert die Farbe jeder
Zelle, so wie matplotlib sie zeichnet; `luminance()` macht daraus Leuchtdichten, `contrast()`
Verhältnisse gegen Schwarz (0) und Weiß (1). Er gibt aus, wie sich jede Wahl schlägt, und schreibt
dann jede Zahl mit <DocLink lib="matplotlib" api="axes.Axes.text" /> in der besseren Farbe.

<PythonPanel code={examples.contrast} />

Die Funktion <DocLink lib="seaborn" api="heatmap" /> von seaborn schreibt die Werte mit `annot=True`
und wählt ihre Farbe selbst. Gib ihr für Zählwerte `fmt="d"` mit: Ihr Standard, `".2g"`, schreibt
118 als `1.2e+02`. Bei plotly schreibt <DocLink lib="plotly" api="express.imshow" /> die Werte mit
`text_auto=True`, und plotly.js wählt die Farbe im Browser. matplotlib hat keine solche Option: Der
Code läuft über die Zellen und nennt die Regel. Altair auch nicht. Es legt eine Textebene über die
Rechtecke (siehe die Anleitungen <DocLink lib="altair" guide="marks/text" />
und <DocLink lib="altair" guide="compound_charts" />), einmal aggregiert
mit <DocLink lib="altair" guide="transform/aggregate" />, damit beide Ebenen dieselbe Zahl kennen, und
färbt den Text mit <DocLink lib="altair" api="api/condition" />. Die Bedingung fragt Vega nach der
Leuchtdichte der Zellfarbe: Seine
[Ausdruckssprache](https://vega.github.io/vega/docs/expressions/#luminance) kennt `luminance()` und
`contrast()`, und `scale('color', …)` liefert die Farbe, die ein Wert bekommt.

<LibraryPanels code={examples.libraries} />

<TryThis>

- Wähl in der Lektion seaborn und such seine dunkelgrauen Beschriftungen. Es sind vier. Welche
  Zellen bekommen trotzdem Weiß, obwohl Schwarz besser wäre?
- Wähl plotly und folge den beiden Kurven rechts: Wo kontrastieren Weiß und Dunkelgrau gleich stark,
  und wie hoch liegt dieser Punkt?
- Ändere im ersten Python-Panel `cmap="viridis"` in `cmap="magma"`. Schwarz und Weiß scheitern jetzt
  an anderen Zellen, aber das Bessere von beiden lässt immer noch keine unter 4,5:1: Das kann es nicht.
- Lösche im seaborn-Panel `, fmt="d"`. Was schreibt seaborn für N01 im April?
- Füge im seaborn-Panel hinter `fmt="d"` noch `annot_kws={"color": "black"}` ein. Deine Farbe ersetzt
  die Regel von seaborn in jeder Zelle, auch in den dunklen.

</TryThis>

**Fazit:** Eine Beschriftung auf einer farbigen Zelle braucht ihre eigene Farbe, gewählt nach der
Leuchtdichte der Zelle: schwarz über 0,179, weiß darunter erreicht auf jedem Hintergrund mindestens
4,5:1. seaborn und plotly wählen für dich, aber nach Regeln, die bei mittleren Tönen zu kurz greifen;
bei matplotlib und Altair schreibst du die Regel selbst.
