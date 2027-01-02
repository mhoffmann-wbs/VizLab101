<script>
	import Lesson from './Lesson.svelte';
	import Lines from './Lines.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	const libs = { plotly: examples.lines, altair: examples.linesAltair };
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

## Drei Linien, ein Datum: welche Box?

Ein Label im Streudiagramm gehört zu einem Punkt. Bei einem Liniendiagramm fragt man etwas anderes:
Was tat jede Linie an diesem Datum? Die Fänge der Station pro Tag, aufgeteilt nach der Zugstrategie
der Art, ergeben drei Linien: 1.523 Langstreckenzieher, 352 Standvögel und 2.624 Kurzstreckenzieher.
Am 14. Oktober springt die Linie der Kurzstreckenzieher auf 278 Fänge, während die beiden anderen bei
8 und 0 bleiben. Der Ausschlag verdeckt die kleinen Linien, ein Label für eine Linie reicht also
nicht, um den Tag zu lesen.

plotly hat dafür eine Einstellung: `layout.hovermode`. Der Standard der Vorlage, `"closest"`, zeigt die
Box des einen Punkts, der dem Zeiger am nächsten ist. `"x"` zeigt eine Box pro Linie am Datum unter dem
Zeiger, und `"x unified"` fasst alle Linien in einer Box unter dem Datum zusammen.

## Du bist dran: eine Box oder drei

Wähl einen hovermode und wander dann durch die Saison: Zeig auf das Diagramm oder nimm den Regler, den
du mit den Pfeiltasten bewegen kannst. In `"closest"` gehört die Box zu einer Linie, die du mit dem
letzten Schalter wählst oder indem du auf sie zeigst. Der zweite Schalter ändert das Label: das
Standardlabel von px oder ein Datumsformat. Der Text unter dem Diagramm sagt, was die Box sagt, und die
letzten Zeilen sind das Python dazu.

<Lines />

- **`"closest"`:** eine Box, für die Linie am nächsten am Zeiger. Am 14. Oktober steht dort 278 für
  short-distance und nichts über die anderen zwei Linien, die sich kaum vom Boden abheben.
- **`"x"`:** plotly.js zeichnet eine Box pro Linie und eine fürs Datum. Mit dem Standardlabel von px
  wiederholt jede Box `strategy=…`, `day=…` und `captures=…`: neun Zeilen Text für drei Zahlen.
- **`"x unified"`:** eine Box, oben das Datum und darunter eine Zeile pro Strategie. Schmal wird die
  Box nur, wenn du das Label kürzt: Mit `hovertemplate="%{y}"` lautet jede Zeile `name : wert`.
- **Das Datum:** Eine Datumsachse zeigt standardmäßig `Oct 14, 2026`, englisch, egal in welcher Sprache die
  Seite steht. Ein d3-Zeitformat ändert das: `%{x|%d %b}` in einem `hovertemplate` ergibt `14 Oct`, und
  `hoverformat="%d %b"` an der x-Achse ändert das Datum in der Überschrift (und im `%{x}` des
  Standardlabels von px).

## Die Bibliothek zeichnet es: hovermode und Datumsformate

Das Skript zählt die Fänge pro Tag und Strategie mit <DocLink lib="pandas" api="crosstab" /> (die
`strategy` wird in der Tabelle der Arten nachgeschlagen). Eine Strategie, die an einem Tag nichts gefangen
hat, bekommt also eine 0 statt einer Lücke in der Linie. Gezeichnet wird mit <DocLink lib="plotly" api="express.line" />, dessen `line_dash` den drei Linien drei Strichmuster gibt, damit
nicht allein die Farbe unterscheidet. Die ersten beiden `print`s zeigen, dass die Figur keinen eigenen
`hovermode` hat (es gilt das `"closest"` der Vorlage), und das Standardlabel. <DocLink lib="plotly" api="graph_objects.Figure#update_layout" /> setzt den Modus, <DocLink lib="plotly" api="graph_objects.Figure#update_traces" /> und <DocLink lib="plotly" api="graph_objects.Figure#update_xaxes" /> setzen Label und Datumsformat der
Überschrift. Fahr über das Diagramm: Die Box trägt als Überschrift das Datum, auf das du zeigst, zum
Beispiel `14 Oct`, und hat eine Zeile pro Strategie.

Altair hat keinen hovermode. Ein Tooltip gehört zu der einen Marke unter dem Zeiger, das ist näher an
`"closest"`. Deshalb setzt `mark_line(point=True)` auf jeden Tag einen Punkt, und jeder Punkt trägt den
Tooltip seiner Linie. Alle drei Strategien zugleich zu zeigen braucht eine Auswahl und eine Ebene aus
Linien, wie im Leitfaden <DocLink lib="altair" guide="interactions/index" />. Das Datum ist ein Feld vom Typ
`:T`; <DocLink lib="altair" api="channels/Tooltip" /> nimmt dasselbe d3-Zeitformat `"%d %b"`.

<LibraryPanels code={libs} start="plotly" />

### Die Zeitzonenfrage

`caught_at` hat keine Zeitzone: Die Datei sagt `2026-03-15 08:32:00`, und `floor("D")` behält ein einfaches
Datetime. plotly.js zeigt den Text, wie er ankommt. Vega-Lite (Altair) liest ihn erst ein, und ein Datum
ohne Zone könnte sich um den UTC-Versatz der Betrachterin verschieben. Was passiert, hängt davon ab, wie
das Datum ankommt:

- Altair schreibt `"2026-03-15T00:00:00"` in die Spezifikation. Ein Browser liest diese Form als Ortszeit
  und Vega-Lite formatiert sie als Ortszeit, also steht im Tooltip überall `15 Mar`.
- Ein Datum ohne Uhrzeit wie `"2026-03-15"` (eine Spalte `day`, die du mit `strftime` in Text verwandelt hast)
  wird als **UTC**-Mitternacht gelesen und in der Zone der Betrachterin gezeigt: `15 Mar` in Berlin oder Tokio,
  aber `14 Mar` in Los Angeles.
- Eine `utc`-Zeiteinheit (`timeUnit="utcyearmonthdate"`) liest die lokale Mitternacht, als wäre sie UTC: In Tokio
  oder Berlin kommt der erste Tag als `14 Mar` heraus. Lass sie bei Daten ohne Zone weg.

Also: Lass die Spalte ein Datetime ohne Zone bleiben (`parse_dates`) und nimm `utc` nur, wenn die Zeitstempel
wirklich UTC sind. Die beiden Labelformate sind in beiden Bibliotheken derselbe String. Wir haben die
Laufzeit von Vega-Lite, die auch vega-embed nutzt, mit der Uhr auf vier Zonen laufen lassen; plotly.js haben
wir in Chrome mit der Uhr auf Los Angeles und auf Tokio geprüft.

<TryThis>

- Ändere im plotly-Skript `"x unified"` in `"closest"` und fahr über die Spitze: eine Box, 278. Ändere es in `"x"`:
  drei Boxen mit dem langen Standardlabel von px und eine vierte fürs Datum.
- Ersetze bei `"closest"` `hovertemplate="%{y}"` durch
  `hovertemplate="%{x|%d %b}: %{y}<extra>%{fullData.name}</extra>"`. Die Box lautet `14 Oct: 278`, und der
  Name der Linie steht daneben (dafür ist `<extra>` da).
- Lösch die Zeile `fig.update_xaxes(hoverformat="%d %b")`. Die Überschrift der vereinten Box lautet wieder
  `Oct 14, 2026`.
- Ändere im Altair-Skript das Format in `"%d %b %H:%M"`: Jeder Tooltip endet auf `00:00`, denn die Daten haben
  keine Uhrzeit. Füg dann `daily["day"] = daily["day"].dt.strftime("%Y-%m-%d")` über `chart =` ein: dasselbe
  Diagramm, aber ein Browser in mitteleuropäischer Zeit liest jetzt `15 Mar 01:00` und einer in
  US-Pazifikzeit `14 Mar 17:00`.

</TryThis>

**Fazit:** Ein Hover-Label zeigt, was du hineinlegst. In plotly gibt `hover_name` dem Label einen
Titel, und `hover_data` fügt Spalten hinzu, in der Reihenfolge deiner Liste (`custom_data` trägt sie
ohne Zeile mit, für ein eigenes `hovertemplate`). Altair zeigt keinen Tooltip, bis du `tooltip=`
kodierst. Nutz das Label, um die Zeile hinter einem Punkt zu finden, nicht, um die Aussage des
Diagramms zu tragen. Bei einem Liniendiagramm beantwortet `hovermode="x unified"` die Frage „Was tat alles an
diesem Datum?“ in einer Box, wenn du das Label kürzt; das Datum setzt du mit einem d3-Zeitformat
(`%{x|%d %b}` im `hovertemplate`, `hoverformat` an der Achse, `alt.Tooltip(..., format=…)` in Altair). Lass
Daten Datetimes ohne Zone bleiben: Ein Datum ohne Uhrzeit oder eine `utc`-Option kann den Tag in einer
anderen Zone verschieben.
