<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

seaborn hat drei Funktionen für die Verteilung einer Spalte: <DocLink lib="seaborn" api="histplot" />
zählt die Werte in Bins, <DocLink lib="seaborn" api="kdeplot" /> zeichnet eine glatte Dichtekurve,
und <DocLink lib="seaborn" api="ecdfplot" /> zeichnet den laufenden Anteil. Welche der drei welche
Frage beantwortet, zeigt [Eine Verteilung ansehen](../../choosing/distribution/). In diesem Modul geht
es darum, was seaborn tut, wenn du eine gewählt hast, und um `hue=`, das eine Verteilung pro Gruppe
in eine Axes zeichnet. Zwei Entscheidungen legen fest, was die Höhe eines Balkens oder einer Kurve
bedeutet: die **Bins** und der **stat** mit **`common_norm`**, der sagt, wodurch jede Anzahl geteilt
wird.

## Du bist dran: zwei Laubsänger, ein Flügellineal

Zilpzalp und Gelbbrauen-Laubsänger sind zwei kleine Laubsänger, und ihre Flügel überlappen sich. Der
Zilpzalp ist auf Skerryholm im Frühling und Herbst häufig. Der Gelbbrauen-Laubsänger brütet in
Sibirien und taucht im Herbst auf, immer nur ein paar: 264 Zilpzalpe gegen 34 Gelbbrauen-Laubsänger.
Du hast einen Vogel mit 55 mm Flügel in der Hand. Zeichne die Flügel beider Arten mit
`hue="species"` und ändere dann die Funktion, die Bins, den stat und `common_norm`. Die Achse und die
Linie bei 55 mm bleiben, wo sie sind, und nur die Höhen ändern sich.

<Lesson />

- **Die Bins:** seaborns Standard `bins="auto"` fragt NumPy nach Bins für die Flügel als
  Dezimalzahlen und bekommt 14 Bins von 0,857 mm Breite, von 51 bis 63 mm. Die Flügel sind ganze
  Millimeter, 13 Werte in 14 Bins, also enthält ein Bin, 56,14 bis 57,00 mm, keinen ganzen Millimeter
  und bleibt leer: eine Delle mitten in den Zilpzalpen, die nicht in den Vögeln steckt.
  `discrete=True` gibt einen Bin pro Millimeter, auf ihn zentriert.
- **`stat="count"`:** 11 Zilpzalpe und 15 Gelbbrauen-Laubsänger bei 55 mm. `"percent"` und
  `"density"` mit dem Standard `common_norm=True` teilen jede Anzahl durch alle 298 Vögel, das Bild
  bleibt also gleich, und nur die Achse ändert sich: 3,7 % und 5,0 %, weiter 1,36-mal so hoch. Das
  beantwortet „Welche Art ist ein Vogel mit 55 mm wahrscheinlich?“: Von den 26 Vögeln mit 55 mm
  waren 15 Gelbbrauen-Laubsänger.
- **`common_norm=False`:** Jede Art wird durch ihre eigenen Vögel geteilt, die Balken jeder Art
  ergeben also 100 %. Jetzt ist der Balken des Gelbbrauen-Laubsängers bei 55 mm 44,1 % seiner Art
  und der des Zilpzalps 4,2 %, 10,6-mal so hoch. Das beantwortet eine andere Frage: „Wie typisch ist
  ein 55-mm-Flügel für jede Art?“ Beide Antworten stimmen. Sie beantworten verschiedene Fragen, und die
  Achsenbeschriftung („Percent“) ist bei beiden dieselbe.
- **`kdeplot`** normiert standardmäßig auch gemeinsam: Die Kurve des Gelbbrauen-Laubsängers hat die
  Fläche 0,114, ein flacher Buckel (Spitze 0,032) neben der des Zilpzalps mit 0,152. Mit
  `common_norm=False` hat jede Kurve die Fläche 1, und die schmalere des Gelbbrauen-Laubsängers
  ragt höher (0,282 gegen 0,171). Bei 55 mm liegt in den gemeinsamen Kurven der Zilpzalp etwas höher
  (0,82-mal), wo die Balken den Gelbbrauen-Laubsänger höher zeigen (1,36): Die Glättung verteilt
  dessen 15 Vögel bei 55 mm auf die Nachbarn.
- **`ecdfplot`** hat kein `common_norm`: Jede Linie ist der Anteil ihrer eigenen Vögel und endet bei
  1 (oder mit `stat="count"` bei ihrer eigenen Anzahl). 74 % der Gelbbrauen-Laubsänger haben einen
  Flügel von 55 mm oder weniger, und 6 % der Zilpzalpe.

## Die Bibliothek zeichnet es

Woher der leere Bin kommt. Die Kanten, nach denen seaborn NumPy fragt, ausgegeben, und für jeden Bin
die ganzen Millimeter darin; dann beide Histogramme nebeneinander.

<PythonPanel code={examples.bins} />

Die Bins sind 0,857 mm breit, und die Zeile `56.14 to 57.00: []` ist der leere: 56 fällt in den Bin
davor, und 57 liegt auf der linken Kante des nächsten. Bei ganzen Zahlen hält NumPy einen Bin
mindestens 1 breit, aber seaborn gibt NumPy die Werte als Dezimalzahlen, auch aus einer Spalte mit
ganzen Zahlen, also greift diese Regel nie. Mit `discrete=True` steht jeder Balken auf einem
Millimeter.

Die beiden Anteile hinter `common_norm`, von Hand berechnet mit Hilfe
von <DocLink lib="pandas" api="crosstab" /> (Vögel pro Millimeter und Art), dann mit
`stat="percent"` auf beide Arten gezeichnet. Die Balken bei 55 mm passen zur ausgegebenen Tabelle.

<PythonPanel code={examples.shares} />

Bei 55 mm 3,7 % und 5,0 % aller 298 Vögel, aber 4,2 % der Zilpzalpe und 44,1 % der
Gelbbrauen-Laubsänger. Links teilen sich beide Arten ein 100 %, rechts hat jede ihr eigenes. Das
seaborn-Tutorial <DocLink lib="seaborn" guide="tutorial/distributions" /> zeigt mehr zu
`stat`, `common_norm` und `multiple`.

<TryThis>

- Ersetze im ersten Skript `discrete=True` im zweiten `histplot` durch `binwidth=1`. Du bekommst 12
  Balken, nicht 13: Die Kanten laufen von 51 bis 63, und NumPys letzter Bin schließt seine rechte
  Kante ein, also enthält der letzte Balken die 19 Zilpzalpe mit 62 mm und die 7 mit 63, zusammen 26.
- Wähle im Panel der Lektion `kdeplot` und ergänze `bw_adjust=0.5`. Mit der halben Bandbreite bekommt
  die Kurve des Zilpzalps einen Buckel bei jedem ganzen Millimeter von 55 bis 63 (und einen bei 53):
  Die KDE zeigt jetzt, dass die Flügel auf den Millimeter gemessen wurden, keine zweite Form.
- Ergänze im zweiten Skript `multiple="stack"` im ersten `histplot`. Die Balken der beiden Arten
  werden gestapelt, und der Stapel bei 55 mm reicht bis 8,7 %: die beiden Anteile an allen Vögeln
  zusammen, der Anteil aller 298 Vögel mit einem 55-mm-Flügel.

</TryThis>

**Fazit:** Frag dich bei `hue=` zuerst, was die Höhe bedeutet, bevor du vergleichst. Standardmäßig
normieren `histplot` und `kdeplot` alle Gruppen gemeinsam (`common_norm=True`), eine seltene Gruppe
bleibt also klein, und das beantwortet „Wie viele von allen Vögeln?“. Setz `common_norm=False`, um die
Formen der Gruppen zu vergleichen, wie es `ecdfplot` immer tut. Gib ganzen Zahlen `discrete=True`
(oder eine `binwidth`, die zu ihnen passt), sonst lassen die Standard-Bins vielleicht Lücken, die
nicht in den Daten stecken.
