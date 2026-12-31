<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Die meisten Diagramme tragen einen Titel, der sagt, was sie sind: „Fänge pro Monat nach Zugstrategie“. Das
ist eine Beschriftung. Sie sagt deinem Leser, was auf den Achsen steht, aber nicht, was du darin gesehen
hast. Die Aussage muss er allein finden, und er findet vielleicht eine andere oder keine.

Ein Diagramm, das andere lesen sollen, kann mehr: Sein Titel **nennt die Aussage**, in einem Satz, wie eine
Schlagzeile in der Zeitung. Die Beschriftung verschwindet nicht. Sie wandert in den Untertitel und sagt dort
weiter, was, wo und wann.

Ein Titel mit Aussage gibt aber ein Versprechen: Das Diagramm muss sie zeigen. Ein Titel, der eine Ursache
nennt, für die das Diagramm keine Daten hat, oder einer, dem die Linien widersprechen, ist schlimmer als eine
Beschriftung, denn der Leser glaubt zuerst dem Titel.

## Du bist dran: ein Diagramm, sechs Titel

Das Diagramm unten bleibt immer gleich: alle 4.499 Fänge von 2026, pro Monat gezählt, eine Linie pro
Zugstrategie. Wähle einen Titel. Bei allem außer der Beschriftung rutscht die Beschriftung als Untertitel
darunter. Lies das Urteil, dann probier den nächsten Titel.

<Lesson />

Drei der Titel sind Aussagen, und alle drei stimmen. Das Diagramm enthält mehr als eine Geschichte, und der
Titel wählt die, die dein Leser sieht: den Ansturm im Oktober, die zwei Durchzüge der Langstreckenzieher oder
den ruhigen Sommer, in dem die Standvögel in der Überzahl sind. Der Windtitel nennt eine Ursache, für die das
Diagramm keine Daten hat, und „Die Fänge steigen übers Jahr“ legt ein schneller Blick auf die Oktoberspitze
nahe, aber der Mai fällt zum Juni ab und der Oktober zum November.

## Die Bibliothek zeichnet es

Zuerst die Zahlen, auf denen ein Titel stehen sollte. Die Funktion <DocLink lib="pandas" api="crosstab" />
zählt die Fänge pro Monat und Strategie, Monate ohne einen Vogel einer Strategie als 0 mitgezählt:

<PythonPanel code={examples.numbers} />

Der Oktober hat 1.394 der 4.499 Fänge, 31 % des Jahres, und 96 % davon sind Kurzstreckenzieher. Also darf
der Titel das sagen.

Hier ist das Diagramm mit dieser Aussage als Titel und der Beschriftung als Untertitel, in allen vier
Bibliotheken. Jede Bibliothek hat einen Platz für den Titel, aber nur zwei einen für den Untertitel:

- **matplotlib** hat keinen Untertitel. Der übliche Weg sind zwei Titel:
  der der Figure, mit <DocLink lib="matplotlib" api="figure.Figure.suptitle" />, für die Aussage, und der der
  Axes, mit <DocLink lib="matplotlib" api="axes.Axes.set_title" />, für die Beschriftung. Standardmäßig
  zentriert matplotlib einen Titel (`axes.titlelocation` ist `"center"`) und setzt ihn in 12 pt und normaler
  Stärke; der Code setzt beide nach links und die Aussage fett.
- **seaborn** zeichnet auf eine matplotlib-Axes: <DocLink lib="seaborn" api="lineplot" /> gibt sie
  zurück, also sind es dieselben zwei Aufrufe, mit `ax.figure` als Figure.
- **plotly**: <DocLink lib="plotly" api="express.line" /> nimmt `title` und `subtitle`. Seine
  Standardvorlage setzt den Titel schon nah an den linken Rand (`x = 0.05`).
- **Altair**: Der `title` des Diagramms nimmt einen
  Titel <DocLink lib="altair" api="core/TitleParams" /> mit `subtitle`. Vega-Lite zentriert beide
  standardmäßig, den Titel fett in 13 px, den Untertitel in 12 px; `anchor="start"` setzt sie nach links.

<LibraryPanels code={examples.libraries} />

Warum links? Dein Leser beginnt oben links zu lesen. Ein Titel dort wird vor dem Diagramm gelesen, ein
zentrierter über einem breiten Diagramm wird leicht übersprungen.

<TryThis>

- Nimm `fontweight="bold"` aus dem matplotlib-Code und setz die `color` des Untertitels auf `"black"`. Jetzt
  sehen Titel und Untertitel gleich aus, und das Auge weiß nicht mehr, welche Zeile es zuerst lesen soll.
- Entferne `anchor="start"` aus dem Altair-Code: Titel und Untertitel rücken in die Mitte des Diagramms.
- Schreib den Titel für die Langstreckenzieher: Gib im ersten Panel `counts["long-distance"]` aus. Der Mai
  hat 356 und der August 601, dazwischen 31 im Juni, also stimmt „Langstreckenzieher kommen zweimal: im Mai
  und im August“.
- Prüf den Sommertitel in derselben Tabelle: Der Juni hat 62 Standvögel gegen 31 + 1 = 32 Zugvögel, der Juli
  82 gegen 44 + 0 = 44.

</TryThis>

**Fazit:** Schreib die Aussage in den Titel, als Satz, und schieb die Beschriftung in den Untertitel. Dann
prüf den Titel am Diagramm: Er darf nur sagen, was das Diagramm zeigt. Eine Ursache braucht ein Diagramm, in
dem die Ursache vorkommt.
