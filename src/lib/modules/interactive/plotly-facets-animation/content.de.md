<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Wie verändert sich die Saison von Monat zu Monat? In px beantwortet ein Argument mehr das auf zwei
Arten. `facet_col="month"` setzt jeden Monat in ein eigenes Panel, alle in einer Figure: Small
Multiples, wie im Kapitel zur Grammatik der Grafik. `animation_frame="month"` gibt der Figure
stattdessen einen **Frame** pro Monat, mit Schieberegler und Abspielknopf, und zeigt sie
nacheinander. Beides sieht nach derselben Idee aus, aber plotly baut sie sehr unterschiedlich, und
der Unterschied entscheidet, was du zu sehen bekommst.

## Du bist dran: Wo sind die Langstreckenzieher?

Alle 4.499 Fänge, Flügel gegen Masse, gefärbt nach Zugstrategie, der Monat aus `caught_at`. Sieh
dir zuerst die Panels an, dann wechsle zur Animation und spiel sie ab. Folge den grünen
Langstreckenziehern: 1.523 von ihnen wurden zwischen April und November gefangen.

<Lesson />

- **`facet_col="month"`:** neun Panels auf gemeinsamen Achsen, der März oben links
  (`facet_col_wrap=3` beginnt nach drei eine neue Zeile). px macht einen Trace pro Strategie und
  Monat mit Vögeln: 25, denn der März hat keinen Langstreckenzieher und der Juli keinen
  Kurzstreckenzieher. Nur der erste Trace jeder Strategie kommt in die Legende, sie hat also alle
  drei. Die Langstreckenzieher kommen im April, gipfeln im August mit 601 Vögeln und sind im
  November fast weg.
- **`animation_frame="month"`:** px baut einen Frame pro Monat, jeden mit einem Trace pro
  Strategie, _die dieser Monat hat_. Die Figure selbst, `fig.data`, ist der erste Frame: der März,
  nur mit short-distance und resident. Spielt plotly.js einen Frame ab, gibt es den ersten Trace des
  Frames an den ersten Trace der Figure, den zweiten an den zweiten und hat keinen Platz für einen
  dritten. Ab April fallen die Langstreckenzieher also in jedem Frame außer dem des Juli weg. Die Legende erwähnt sie
  nie.
- **Juli:** kein Kurzstreckenzieher, also ist der erste Trace des Frames der der Standvögel und der
  zweite der der Langstreckenzieher. Die zwei Traces der Figure übernehmen ihre Punkte und Farben,
  rot und grün, während die Legende weiter short-distance und resident sagt. Die einzigen
  Langstreckenzieher, die die Animation je zeigt, sind die 44 des Juli, in einer Farbe, die die
  Legende nicht erklärt.
- **Die Achsen:** px setzt keinen Bereich, also passt plotly.js die Achsen dem ersten Frame an und
  behält sie. Die Vögel des März reichen bis 135 mm und 112,6 g. Im Oktober liegen 59 Vögel
  darüber hinaus: 39 Wacholderdrosseln und 7 Amseln darüber, 9 Wintergoldhähnchen und 4
  Zaunkönige darunter, am Rand des Plots oder außerhalb. `range_x=[0, 160], range_y=[0, 200]` fasst
  die ganze Saison.
- **Eine Zeile für jeden Monat und jede Strategie:** Hat jeder Monat eine Zeile für jede Strategie
  (eine leere, wo keiner gefangen wurde), hat jeder Frame dieselben drei Traces in derselben
  Reihenfolge. Die Legende bekommt alle drei, und jede Farbe bleibt bei ihrer Strategie.

Die Panels brauchten nichts davon: Jeder Monat ist gleichzeitig zu sehen, und du vergleichst mit den
Augen statt mit dem Gedächtnis. Eine Animation zeigt gut, dass sich etwas bewegt. Um Monate zu
vergleichen, sind Small Multiples meist besser.

## Die Bibliothek zeichnet es

Das Panel der Lektion führt den Code jeder Wahl aus. Dieses Skript druckt, woraus die Animation
besteht: die Traces in `fig.data`, dann jeden Frame mit seinen Traces und deren Größe. Der Lauf
zeichnet die Figure auch; drück auf Abspielen und beobachte die Legende.

<PythonPanel code={examples.frames} />

`fig.data` hat zwei Traces; es folgen neun Frames, sieben davon mit einem dritten. Die Anleitung <DocLink lib="plotly" guide="animations" /> rät, `range_x` und `range_y` zu setzen. Die Anleitung <DocLink lib="plotly" guide="facet-plots" /> zeigt die übrigen Facetten-Optionen.

Um die Lücken zu füllen, baut der Code der Lektion jedes Paar aus Monat und Strategie
mit <DocLink lib="pandas" api="MultiIndex.from_product" />, macht daraus einen DataFrame
mit <DocLink lib="pandas" api="MultiIndex.to_frame" /> und führt die Fänge
mit <DocLink lib="pandas" api="DataFrame.merge" /> (`how="left"`) hinein. Ein Paar ohne Vögel behält
eine Zeile, deren Flügel und Masse NaN sind, und die zeichnet plotly als nichts.

<TryThis>

- Füg im Skript oben `category_orders={"strategy": ["long-distance", "resident", "short-distance"]}`
  zum `px.scatter`-Aufruf hinzu. Die Traces ändern ihre Reihenfolge, aber der März hat weiter zwei
  davon, und die Langstreckenzieher haben weiter keinen Platz.
- Wähl in der Lektion `facet_col="month"` und ändere im Panel `facet_col_wrap=3` in
  `facet_col_wrap=5`: zwei Zeilen, März bis Juli oben.
- Füg bei `facet_col="month"` vor der letzten Zeile `fig.update_yaxes(matches=None)` ein. Dann
  trennt <DocLink lib="plotly" api="graph_objects.Figure#update_yaxes" /> die y-Achsen, und jedes
  Panel passt sich seinen Vögeln an. Der schwerste Vogel des Juni wiegt 26,7 g, sein Panel endet
  also dort in der Nähe, und seine kleinen Vögel reichen so hoch wie die Drosseln des Oktober: Lies
  die Achsenbeschriftung vor den Höhen.

</TryThis>

**Fazit:** `facet_col` zeichnet jede Stufe nebeneinander auf gemeinsamen Achsen, `animation_frame`
zeigt sie einzeln nacheinander. px baut die Animation aus ihrem ersten Frame: Eine Stufe, die dort
fehlt, fehlt in der ganzen Animation, und die Achsen passen zum ersten Frame, solange du nicht
`range_x` und `range_y` übergibst. Gib jedem Frame jede Stufe, leg die Bereiche fest und frag
zuerst, ob Panels es besser zeigen würden.
