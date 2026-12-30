<script>
	import Lesson from './Lesson.svelte';
	import Jobs from './Jobs.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Jede interaktive Funktion verlangt vom Leser etwas: zeigen, klicken, ziehen, auf Play drücken. Das
lohnt sich, wenn der Leser eine Frage mitbringt, die du nicht vorhersehen kannst: Welcher Vogel ist
das, an welchen Tagen waren sie da, wo ist mein Ring. Es scheitert, wenn die Botschaft deine ist und
feststeht, und überall, wo nichts auf einen Mauszeiger antwortet: in einem gedruckten Bericht, auf
einer Folie, in einem PDF, auf einem Screenshot im Chat. Ben Shneidermans Regel für interaktive
Darstellungen bringt es in eine Reihenfolge: erst der Überblick, dann zoomen und filtern, dann
Details auf Abruf. Interaktion dient den letzten beiden Schritten. Der Überblick, und der Befund,
müssen auf der Seite stehen.

## Du bist dran: der Papiertest

Die fünf unmöglichen Vögel aus dem Hover-Modul, im selben `px.scatter` aller 4.499 Fänge. Lies das
Diagramm auf dem Bildschirm, dann auf Papier, und schalte ein, was die fünf tragen soll: das
Hover-Label, einen Titel, eine Hervorhebung, eine Annotation pro Vogel. Unter dem Diagramm sagen
drei Fragen, was ein Leser von jeder Fassung hat.

<Lesson />

- **Nur das Hover-Label:** Auf dem Bildschirm nennt es Art, Ring und Zeit, aber nur für den Punkt
  unter dem Mauszeiger, der Leser muss die richtigen fünf unter 4.499 also erst finden. Auf Papier
  ist es weg. Das Label kann dem Leser sagen, was ein Punkt ist, nie, wohin er schauen soll.
- **Titel:** das Erste, was jeder liest. `title="Five of the 4,499 captures can't be right"` in
  `px.scatter` nennt den Befund statt der Achsen, und er wird mitgedruckt.
- **Hervorhebung:** Mit <DocLink lib="plotly" api="graph_objects.Figure#update_traces" /> wird die
  Markerfarbe eine Series, crimson für die fünf und darkgrey für den Rest, abgebildet aus einer
  Spalte `error`. Die Figur behält ihren einen `scattergl`-Trace, und das Auge geht zuerst zu den
  fünf. Farbe sollte nie das einzige Signal sein, ein Grund mehr für die Beschriftungen (siehe Grau
  plus eins im Farbkapitel).
- **Annotationen:** eine <DocLink lib="plotly" api="graph_objects.Figure#add_annotation" /> pro
  Vogel. `ax` und `ay` setzen den Text so viele Pixel vom Punkt entfernt (y zählt nach unten),
  `xanchor="left"` lässt ihn dort beginnen, und das Template zeichnet die Verbindung als einfache
  Linie (`arrowhead=0`). plotly platziert nichts für dich: Der Teichrohrsänger (131 g) und die
  Klappergrasmücke (126 g) liegen 5 g auseinander, also gehen ihre Versätze von Hand nach oben und
  unten, und der Text des Fitis liefe in den Gelbbrauen-Laubsänger bei denselben 63 g, also
  kommt er darunter. Das kostet Papier: Ein Hover-Label erscheint, wo der Mauszeiger ist, eine gedruckte
  Beschriftung, wo du sie hinsetzt.

Mit Titel, Hervorhebung und Annotationen macht das Diagramm seinen Punkt auf dem Bildschirm und auf
Papier. Das Hover-Label fügt für alle mit Mauszeiger noch die Fangzeit hinzu: Interaktion als
Zugabe, nicht als Träger der Botschaft. Der Leitfaden <DocLink lib="plotly" guide="text-and-annotations" /> zeigt weitere Wege, Text zu platzieren.

## Sechs Aufgaben auf der Station

Statisch oder interaktiv ist keine Geschmacksfrage, sondern eine der Aufgabe. Wähl für jede die
Form, die ihr dient. Manchmal ist die Antwort gar kein Diagramm.

<Jobs />

Interaktion gewinnt, wo die Frage vom Leser kommt: eine Saison erkunden, die du noch nicht kennst,
den eigenen Vogel nachschlagen, viele Leser mit vielen Fragen. Ein statisches Diagramm gewinnt, wo
die Frage deine ist und die Antwort bekannt, wo das Medium keinen Mauszeiger hat und wo der Leser
Zustände vergleichen muss: Nebeneinander vergleicht das Auge, eine Animation überlässt es dem
Gedächtnis.

## Die Bibliothek zeichnet es

Interaktion hat auch einen Preis in Bytes. <DocLink lib="plotly" api="graph_objects.Figure#write_html" />
schreibt die Figur in eine HTML-Datei, die ohne Python funktioniert, und legt von sich aus ganz
plotly.js hinein: 5.009 kB für ein Streudiagramm. `include_plotlyjs="cdn"` lässt die Bibliothek weg
und lädt sie stattdessen von `cdn.plot.ly`: 293 kB, aber ohne Netz bleibt das Diagramm leer. Diese
293 kB sind die Daten: jeder der 4.499 Punkte mit Art, Ring und Zeit, wer die Datei bekommt, bekommt
also die Zeilen. Altairs `chart.save` (siehe <DocLink lib="altair" guide="saving_charts" />)
schreibt eine Seite, die Vega von `cdn.jsdelivr.net` lädt, und legt den ganzen DataFrame in die
Spezifikation, alle 12 Spalten, obwohl das Diagramm fünf nutzt: 1.010 kB.

<PythonPanel code={examples.weight} />

Der Leitfaden <DocLink lib="plotly" guide="interactive-html-export" /> nennt die anderen Optionen von `include_plotlyjs`.

Die Papierfassung in matplotlib: dieselbe Hervorhebung, die Beschriftungen mit der Methode <DocLink lib="matplotlib" api="axes.Axes.annotate" />,
von Hand in Punkten von jedem Vogel aus platziert (`textcoords="offset points"`), und der Befund als
Titel. Dann schreibt <DocLink lib="matplotlib" api="figure.Figure.savefig" /> sie als PNG von deutlich
unter 100 kB, das in jeden Bericht, jede E-Mail und jede Folie passt. Unter „Gespeicherte Dateien“ zeigt
das Panel sie so, wie sie auf der Platte liegt, mit 200 dpi.

<PythonPanel code={examples.paper} />

<TryThis>

- Füg im ersten Skript nach dem zweiten `write_html` die Zeile `fig.write_image("captures.png")`
  ein. plotly antwortet mit einem `RuntimeError`: Ein statisches Bild einer plotly-Figur braucht das
  Paket Kaleido (<DocLink lib="plotly" guide="static-image-export" />), das hier nicht installiert
  ist. Altairs `chart.save("captures.png")` verlangt genauso nach `vl-convert-python`.
- Schreib im ersten Skript `alt.Chart(captures[["species", "ring", "caught_at", "wing_mm", "mass_g"]])`:
  Mit den fünf Spalten, die das Diagramm nutzt, schrumpft Altairs Datei von 1.010 auf 496 kB.
- Speicher im matplotlib-Skript stattdessen `fig.savefig("captures.svg")`. Das SVG ist etwa ein
  halbes Megabyte groß: In einer Vektordatei ist jeder der 4.499 Punkte
  ein eigenes Element.

</TryThis>

**Fazit:** Interaktion hilft, wenn der Leser die Frage mitbringt: Details auf Abruf, Filter, ein
Pinsel, die eigene Zeile. Die Botschaft selbst gehört auf die Seite, in den Titel, eine
Hervorhebung und Beschriftungen, denn eine gedruckte Seite, eine Folie oder ein Screenshot behält
nur, was gezeichnet ist. Eine interaktive Datei trägt ihre Bibliothek mit (oder braucht das Netz)
und jede Zeile, die du ihr gegeben hast.
