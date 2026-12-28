<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Ein statisches Diagramm zeigt dir, dass ein Punkt seltsam ist. Ein interaktives kann dir auch
sagen, **welche Zeile** er ist, wenn du die Angaben dieser Zeile in sein Hover-Label legst. Von sich
aus wiederholt das Label nur die Lage des Punkts, also die Spalten auf x und y. Alles andere musst
du anfordern: in plotly mit `hover_name` und `hover_data`, in Altair mit einer `tooltip`-Kodierung.

## Du bist dran: fünf Einträge zum Korrigieren

Wieder alle 4.499 Fänge, Flügel gegen Masse, mit
einem <DocLink lib="plotly" api="express.scatter" />-Aufruf ohne Farbe. Fünf Vögel können nicht
stimmen: ein Rotkehlchen, ein Teichrohrsänger und eine Klappergrasmücke bei 126 bis 192 g, ein
Gelbbrauen-Laubsänger bei 63 g und ein Fitis mit 8,2 mm Flügel. Jeder andere Vogel mit weniger als
100 mm Flügel wiegt höchstens 30,7 g. Um sie im Beringungsprotokoll zu korrigieren, brauchst du mehr
als ihr Gewicht. Wähl aus, was ins Label kommt, fahr mit der Maus über die Punkte (oder nimm die
Knöpfe der Tabelle) und finde heraus, was jeder Eintrag braucht.

<Lesson />

- **Keins von beiden:** Das Template ist `wing_mm=%{x}<br>mass_g=%{y}`. plotly.js setzt x und y
  des Punkts in die Platzhalter, `<br>` bricht die Zeile um, und `<extra></extra>` blendet das
  Seitenfeld aus, das sonst den Namen des Traces zeigen würde. Das Label sagt dir nichts, was die
  Achsen nicht schon sagen.
- **`hover_name="species"`:** px legt die Art in den `hovertext` des Traces und beginnt das Label
  damit, fett, gefolgt von einer leeren Zeile. Der 192-g-Vogel ist ein Rotkehlchen, aber in dieser
  Saison wurden 538 Rotkehlchen gefangen.
- **`hover_data=[…]`:** px kopiert diese Spalten in die `customdata` des Traces, eine Zeile pro
  Punkt, und fügt für jede eine Zeile `ring=%{customdata[0]}` an, in der Reihenfolge deiner Liste.
  Nimm `"ringer"` zuerst, dann steht es zuerst. Mit der Ringnummer zeigt das Label auf einen Vogel,
  mit der Zeit auf einen Eintrag, denn keiner der fünf teilt seine Minute mit einem anderen Fang.
- **`"ringer"`:** Die fünf stammen von drei Beringern, zweimal AK, zweimal LT und einmal EB. Solche
  Tippfehler sind nicht die Angewohnheit einer Person, die Korrektur ist also eine Frage an jeden
  von ihnen, mit der Zeit zur Hand.

Das Label wirkt nur, solange der Zeiger auf dem Punkt liegt. Daraus folgt zweierlei: Halte das, was
es hinzufügt, aus der Aussage des Diagramms heraus (das Diagramm muss ohne Label verständlich
sein), und schreib in den Text, was jemand ohne Zeiger braucht. Das Template setzt
`hovermode="closest"`, also gehört das Label zum Punkt, der dem Zeiger am nächsten liegt.

## Die Bibliothek zeichnet es

`hover_data` bestimmt beides, was die Figure enthält und was das Label zeigt. Um das Label selbst
zu schreiben, übergib die Spalten stattdessen als `custom_data`: px nimmt sie in die Figure auf,
schreibt aber keine Zeile für sie. Das erste `print` zeigt es: Das Template nennt weiterhin nur
Art, Flügel und Masse. Dann setzt <DocLink lib="plotly" api="graph_objects.Figure#update_traces" /> ein
eigenes Template. `%{y:.1f}` formatiert die Masse mit einer Nachkommastelle (in d3-format, der
Schreibweise von plotly.js), und `%{customdata[1]}` ist die zweite Spalte von `custom_data`. Das
zweite `print` zeigt die drei Werte des Rotkehlchens, die Zeile hinter dem Label. Fahr in der
gezeichneten Figure über den 192-g-Vogel: `ROBIN SK00491`, dann `73 mm, 192.0 g`, dann Zeit und
Beringer.

<PythonPanel code={examples.template} />

Die Anleitung <DocLink lib="plotly" guide="hover-text-and-formatting" /> listet die übrigen Platzhalter und Formate.

Altair geht den umgekehrten Weg: Ein Chart hat **keinen** Tooltip, bis du einen anforderst. Du
fügst ihn in `encode` hinzu wie jeden anderen Kanal, mit den Spalten in der Reihenfolge, in der der
Tooltip sie nennen soll. Hier sind es alle sechs, und <DocLink lib="altair" guide="marks/circle" /> zeichnet
gefüllte Kreise. Fahr über die Punkte: Der Tooltip nennt jedes Feld mit seinem Wert.

<PythonPanel code={examples.altair} />

<TryThis>

- Lösch im Altair-Skript die Zeile `tooltip=[…]` und führ es aus: Beim Überfahren erscheint nichts.
  Schreib dann `mark_circle(size=20, tooltip=True)`: Der Tooltip kommt zurück, mit den kodierten
  Feldern `wing_mm` und `mass_g` und sonst nichts.
- Ersetz im Altair-Skript den letzten Eintrag der Tooltip-Liste durch
  `alt.Tooltip("mass_g", format=".1f", title="mass (g)")`. <DocLink lib="altair" api="channels/Tooltip" /> nimmt
  ein Format und einen Titel, der Tooltip nennt jetzt `mass (g)` mit einer Nachkommastelle.
- Wähl in der Lektion `hover_name="species"` und kein `hover_data`. Füg im Panel
  `, hover_data={"wing_mm": False, "ring": True}` nach `hover_name="species"` ein. Ein Dict nimmt
  eine Spalte aus dem Label (`False`) oder fügt eine hinzu (`True`): Das Label lautet `ROBIN`,
  `mass_g=192`, `ring=SK00491`.

</TryThis>

**Fazit:** Ein Hover-Label zeigt, was du hineinlegst. In plotly gibt `hover_name` dem Label einen
Titel, und `hover_data` fügt Spalten hinzu, in der Reihenfolge deiner Liste (`custom_data` trägt sie
ohne Zeile mit, für ein eigenes `hovertemplate`). Altair zeigt keinen Tooltip, bis du `tooltip=`
kodierst. Nutz das Label, um die Zeile hinter einem Punkt zu finden, nicht, um die Aussage des
Diagramms zu tragen.
