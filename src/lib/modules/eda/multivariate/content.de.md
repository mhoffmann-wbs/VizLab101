<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Das letzte Modul endete mit einer Spalte, die zwei Spalten zugleich nicht sehen: Die früh am Tag
gefangenen Vögel tragen mehr Fett, und Fett hängt mit der Masse zusammen. Um das zu erfassen, musst
du viele Spalten zugleich ansehen.

Fünf Spalten der Fänge sind Zahlen, die zusammenhängen könnten: der Flügel, die Masse, der Fettwert,
die Stunde des Fangs (UTC) und der Tag des Jahres. Fünf Spalten ergeben zehn Paare. Zwei Diagramme
zeigen sie alle. Eine **Korrelations-Heatmap** gibt jedem Paar eine Zelle, gefärbt nach Pearsons r,
von −1 (rot) über 0 (weiß) bis 1 (blau). Ein **Paardiagramm** (pair plot) zeichnet das
Streudiagramm hinter jeder Zelle. Die Heatmap überblickst du schnell, und das Paardiagramm zeigt,
was die Zahl weglässt.

## Du bist dran: die Heatmap und die Wolken dahinter

Klicke auf eine Zelle oder wechsle mit den Pfeiltasten zwischen den Zellen. Das Diagramm neben der
Heatmap zeichnet das Paar hinter der Zahl (auf der Diagonale das Histogramm der Spalte). Beginne mit
den Spalten wie gemessen und wechsle dann zu „jeder Vogel an seiner Art“: Dort teilen
`relative_wing` und `relative_mass` Flügel und Masse jedes Vogels durch den Median seiner Art, wie
im letzten Modul. Färbe die Vögel dann nach der Zugstrategie ihrer Art. Die fünf Fehler bleiben
durchweg weggelassen.

<Lesson />

**Wie gemessen überdeckt eine Zelle den Rest.** Flügel und Masse: r = 0,95, dunkelblau. Jedes andere
Paar mit Masse oder Flügel bleibt bei 0,19 oder darunter, und so scheint die Heatmap zu sagen: Die
Masse hängt mit dem Flügel zusammen und mit nichts sonst. Doch die 0,95 ist vor allem der Abstand
zwischen den Arten, Drosseln gegen Laubsänger, und sie sagt wenig über Vögel einer Art.

**Jeder Vogel an seiner Art gemessen, und das Bild ändert sich.** Flügel und Masse fallen auf 0,54:
Innerhalb einer Art ist ein Vogel mit längeren Flügeln schwerer, aber viel weniger streng als von
Art zu Art. Fett und Masse, die nichts miteinander zu tun zu haben schienen, steigen auf 0,62. Stunde
und Masse bleiben klein (0,16), und Fett und Stunde sind leicht negativ (−0,10). Drei Zellen bilden
ein Dreieck: Fett geht mit der Masse, die Stunde geht mit der Masse, und Fett und Stunde gehen ein
wenig gegeneinander. Behalte dieses Dreieck für das Python unten im Kopf.

**Eine Zelle verbirgt eine Kurve.** Stunde und Tag: r = 0,38, eine schwache Gerade, sagt die Zelle.
Klicke sie an. Die frühesten Fänge geben der Wolke einen Rand, der sich biegt: Die ersten Vögel des Tages kommen
in der Dämmerung, im Juni vor 3 Uhr UTC, im November nach 7:30 Uhr. Der Rand ist der
Sonnenaufgang. Die Gerade steigt nur, weil die stärksten Monate, September und Oktober, spät im
Jahr liegen, wenn die Sonne spät aufgeht. r misst, wie gut eine Gerade passt, und so kann eine starke
Kurve eine kleine Zahl bekommen. Die Heatmap sagt dir, wo du hinsehen sollst, und die Wolke, was dort
ist.

**Die Zugstrategien teilen zwei Spalten.** Färbe die Vögel nach Zugstrategie und wähle die
Diagonalzelle von `fat`. Die Langstreckenzieher tragen das meiste Fett, im Mittel einen Wert von
2,77, gegen 1,69 bei den Kurzstreckenziehern und 1,09 bei den Standvögeln: Ein Flug nach Afrika
braucht mehr Treibstoff. Wähle dann die Diagonale von `hour`. Die Kurzstreckenzieher werden später am
Tag gefangen (im Mittel um 8,67 h, gegen 6,60 h bei den Langstreckenziehern), weil sie im
Oktober und April durchziehen, wenn die Dämmerung in UTC spät kommt. Die Stunde mischt also die
Tageszeit mit der Jahreszeit.

## Die Bibliothek zeichnet es

Die Notebook-Seite zeichnet die Heatmap und das Paardiagramm und passt dann Fett und Stunde
zusammen an:

- `merge` (<DocLink lib="pandas" api="DataFrame.merge" />) holt die Zugstrategie jeder Art aus
  `species.csv`. Ein Aufruf von `transform("median")`
  (<DocLink lib="pandas" api="api.typing.DataFrameGroupBy.transform" />) liefert den Median von
  Flügel und Masse der Art jedes Vogels, und `dt.dayofyear`
  (<DocLink lib="pandas" api="Series.dt.dayofyear" />) liefert den Tag.
- Die Methode <DocLink lib="pandas" api="DataFrame.corr" /> gibt die ganze Matrix zurück, und
  seaborns <DocLink lib="seaborn" api="heatmap" /> zeichnet sie. `vmin=-1, vmax=1` legt die Farben
  fest, sodass Weiß immer 0 bedeutet. Ohne die beiden streckt seaborn die Farben über die Werte, die
  in der Matrix stehen. `annot=True` schreibt jedes r in seine Zelle, weiß auf den dunklen Zellen und
  dunkelgrau auf den hellen.
- Die Funktion <DocLink lib="seaborn" api="pairplot" /> zeichnet für jedes Paar ein Streudiagramm
  und auf der Diagonale für jede Spalte eine gefüllte Dichtekurve, mit `hue="strategy"` eine pro
  Zugstrategie. `corner=True` lässt das obere Dreieck weg, das das untere nur spiegelt.
- `np.linalg.lstsq` passt `relative_mass` an Fett und Stunde zugleich an.

<PythonPanel code={examples.many} />

Die letzte Zeile ist der Lohn des Dreiecks. Allein bringt die Stunde 0,47 % pro Stunde (die Gerade
des letzten Moduls). Zusammen mit dem Fett angepasst, bringt sie 0,66 %. Die früh gefangenen Vögel
tragen mehr Fett, und dieses Fett macht sie schwer, also war ein Teil des Anstiegs über den Tag
verdeckt. Beim Fett ändert sich wenig, 3,83 % pro Klasse statt 3,70 %. Erzeugt wurden die Daten mit
0,7 % pro Stunde nach Sonnenaufgang. Nur die Anpassung mit beiden Spalten kommt dem nahe.

<TryThis>

- Zeichne die Heatmap der Spalten wie gemessen: Ersetze die fünf Namen in `corr = …` durch
  `["wing_mm", "mass_g", "fat", "hour", "day"]`. Die dunkelblaue Zelle von Flügel und Masse (0,95)
  erscheint, und Fett und Masse fallen auf −0,07.
- Lösche `vmin=-1, vmax=1, ` aus `heatmap`. Die Farben spannen sich jetzt über die Werte: Das
  dunkelste Rot ist −0,10, das kleinste r der Matrix, und es sieht so stark aus wie ein echter
  negativer Zusammenhang.
- Füge `print(captures.corr(numeric_only=True).round(2))` hinzu. Jede Zahlenspalte kommt hinein,
  auch `capture_id` und `recapture`. Die ID korreliert mit dem Tag zu 0,94: Sie zählt die Fänge in
  Datumsreihenfolge, ein Zusammenhang, der in der Tabelle steckt, nicht in den Vögeln. Wähle die
  Spalten für die Heatmap selbst.

</TryThis>

**Fazit:** Eine Korrelations-Heatmap zeigt das r jedes Paars auf einen Blick, und ein Paardiagramm
zeigt die Wolken dahinter. Nutze die Heatmap, um die Paare zu finden, die einen Blick lohnen, und das
Paardiagramm, um sie zu prüfen, denn r sieht nur Geraden. Eine Mischung aus Gruppen kann einen
Zusammenhang verbergen oder einen vortäuschen, also vergleiche jede Zeile mit ihrer eigenen Gruppe.
Und wenn zwei Spalten beide mit einer dritten zusammenhängen, passe sie gemeinsam an, um zu trennen,
was jede beiträgt.
