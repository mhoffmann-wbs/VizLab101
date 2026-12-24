<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Das Auge sieht Farbe mit drei Arten von Zapfen, empfindlich für lange, mittlere und kurze
Wellenlängen (grob Rot, Grün und Blau). Etwa jeder zwölfte Mann und jede zweihundertste Frau (in
Bevölkerungen nordeuropäischer Herkunft) haben Lang- oder Mittelwellenzapfen, die anders reagieren
als bei allen anderen, oder eine Art fehlt ganz. Für sie rücken Rot, Orange, Gelb und Grün näher
zusammen. Die meisten haben eine leichtere Form; in der stärksten fehlt eine ganze Zapfenart:
**Protanopie** (keine Langwellen-, „Rot“-Zapfen) und **Deuteranopie** (keine Mittelwellen-,
„Grün“-Zapfen).

Ein Diagramm, das Gruppen nur über die Farbe unterscheidet, verliert dann seinen Schlüssel: Die
Legende sagt, Grün ist die eine Gruppe und Orange die andere, aber die beiden Linien sehen gleich
aus.

## Du bist dran: drei Strategien, drei Farben

Das Diagramm zeigt die Fänge pro Tag über die Saison, eine Linie pro Zugstrategie (die
7-Tage-Mittel aus [Veränderung über die Zeit](../../choosing/change-over-time/)). Die Farben sind die
ersten drei der Standardpalette einer Bibliothek, in sortierter Reihenfolge an die Strategien
vergeben, wie es jede Bibliothek tut. Schalte das Farbsehen um, um sie wie bei Protanopie oder
Deuteranopie zu sehen. Die Simulation ist das Modell von Machado, Oliveira & Fernandes (2009) in
voller Stärke. Unter dem Diagramm bekommt jedes Farbpaar eine Zahl: ΔE, den Farbabstand nach
CIEDE2000, bei dem etwa 1 der kleinste Unterschied ist, den du bei zwei Flächen nebeneinander
bemerkst.

<Lesson />

Mit normalem Farbsehen ist jede Palette in Ordnung: Das ähnlichste Paar liegt 25 oder mehr
auseinander. Bei Protanopie werden Orange (Standvögel) und Grün (Kurzstrecke) von matplotlib zum
selben Oliv, beide mit Helligkeit L\* 60: ΔE 1,4. Die Legende kann dir nicht mehr sagen, ob der
Oktobergipfel den Kurzstreckenziehern oder den Standvögeln gehört. „deep“ von seaborn scheitert bei
beiden Formen (4,8 und 9,6). Es ist immer dasselbe Paar, Orange und Grün (in Altair Orange und Rot),
denn Rot, Orange und Grün unterscheiden sich vor allem entlang der Rot-Grün-Achse, genau der, die
diese Farbsehschwächen wegnehmen. Die blaue Linie bleibt weit weg von beiden.

Die Palette „colorblind“ von seaborn (Blau, Orange, Blaugrün, nah an der Palette von Okabe & Ito)
hält jedes Paar bei allen drei Arten des Farbsehens mindestens 16 auseinander. Die Standardpalette
von plotly hält bei diesen drei zufällig auch. Die sichere Lösung hängt aber nicht von der Palette
ab: Stell die Beschriftung auf „An den Linien“. Ein Name neben jeder Linie funktioniert für alle, in
jeder Palette und in Grau.

## Die Bibliothek zeichnet es

Der Code berechnet die 7-Tage-Mittel wie in
[Veränderung über die Zeit](../../choosing/change-over-time/) und zeichnet die drei Linien dreimal.
`simulate()` wendet die Matrix von Machado auf jede Farbe an: Es macht die sRGB-Kurve rückgängig (wie
`lightness()` in [Wahrnehmungsgleichmäßigkeit](../perceptual-uniformity/)), multipliziert Rot, Grün
und Blau mit der Matrix und setzt die Kurve wieder auf. Die
Funktionen <DocLink lib="matplotlib" api="colors.to_rgb" /> und <DocLink lib="matplotlib" api="colors.to_hex" />
von matplotlib machen aus Farben Zahlen und zurück. Die Farben stehen im Code, statt aus dem
Standardzyklus zu kommen, damit die oberen Axes zur Lektion passen.

<PythonPanel code={examples.seen} />

Jede Bibliothek hat ihre eigene Standardpalette: „tab10“ von matplotlib (die auch seaborn nutzt, bis
`sns.set_theme()` auf „deep“ umschaltet), die eigene von plotly, „tableau10“ von Vega in Altair. Alle
beginnen mit einem Blau und lassen zwei aus Orange, Rot und Grün folgen. Der Code unten gibt den
Strategien die Farben von „colorblind“ aus seaborn vor, als Dict in matplotlib, seaborn und plotly
(`color_discrete_map`, siehe <DocLink lib="plotly" guide="discrete-color" />) und als Skala mit
`domain` und `range` in Altair (<DocLink lib="altair" api="core/Scale" />).

<LibraryPanels code={examples.libraries} />

<TryThis>

- Wähl in der Lektion „deep“ von seaborn mit Deuteranopie und klick dich dann durch die Tabelle:
  Welche Paletten halten bei beiden Farbsehschwächen?
- Ersetz im ersten Python-Panel die Liste `palette` durch die Farben von „colorblind“ aus seaborn,
  `["#0173b2", "#de8f05", "#029e73"]`. Die Ansicht für Protanopie gibt jetzt ein dunkleres Orange
  (`#aa9500`) und ein Graugrün (`#9a9271`) aus, ΔE 16,3.
- Ersetz im selben Panel `ax.legend(title="strategy")` durch Beschriftungen am Gipfel jeder Linie:
  `for name in smooth.columns: ax.annotate(name, (smooth[name].idxmax(), smooth[name].max()))` (auf
  zwei Zeilen). Die Methode <DocLink lib="matplotlib" api="axes.Axes.annotate" /> setzt den Text an
  eine Datenposition, auch an ein Datum.
- Ersetz im seaborn-Panel das Dict `palette={…}` durch `palette="colorblind"`. Die Standvögel werden
  blau und die Langstreckenzieher grün: seaborn verteilt die Farben einer benannten Palette in der
  Reihenfolge, in der die Gruppen zuerst in den Daten auftauchen, und im März gibt es keinen
  Langstreckenzieher. Ein Dict (oder `hue_order=`) bindet jede Farbe an ihre Gruppe
  (<DocLink lib="seaborn" api="color_palette" /> listet die benannten Paletten).

</TryThis>

**Fazit:** Lass die Farbe nie das einzige Mittel sein, Gruppen zu unterscheiden. Beschrifte die
Linien direkt (oder nimm Formen oder Linienstile dazu), und wenn du Farben wählst, nimm eine Palette,
die für Farbsehschwächen gemacht ist, etwa „colorblind“ von seaborn, und prüf sie in einer
Simulation. Zwei Farben gleicher Helligkeit verschmelzen zuerst.
