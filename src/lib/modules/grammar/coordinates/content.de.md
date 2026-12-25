<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import LibraryPanels from '#lib/python/LibraryPanels.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Die Skalen machen aus einem Wert eine Position auf einer Achse. Das **Koordinatensystem** entscheidet,
wo diese Position auf dem Blatt landet. Jedes Diagramm bisher hatte kartesische Koordinaten: x läuft
von links nach rechts, y von unten nach oben, im rechten Winkel. Tauschst du die beiden, liegen die
Balken auf der Seite (horizontale Balken). Biegst du x um einen Kreis und lässt y vom Mittelpunkt aus
nach außen wachsen, hast du **Polarkoordinaten**: Jeder Balken wird ein Keil. Daten, Mark, Statistik
und Skalen bleiben gleich. Nur die Ebene, auf der sie gezeichnet werden, ändert sich.

Das bekannteste Beispiel ist das Tortendiagramm. Es ist ein einziger gestapelter Balken in
Polarkoordinaten: Die Längen der Segmente werden zu Winkeln. Hier bleiben die Balken getrennt, einer
pro Kategorie, also bekommt jeder denselben Winkel, und sein Wert wird die Länge des Keils.

Altair hat kein Koordinatensystem zum Umschalten. Stattdessen hat es zwei polare Kanäle, `theta`
(den Winkel) und `radius` (den Abstand vom Mittelpunkt), und das Arc-Mark, das sie nutzt.

## Du bist dran: 365 Tage Wind

Die Tabelle weather hat eine Zeile pro Tag des Jahres 2026, und `wind_dir` sagt, woher der Wind kam,
in acht Richtungen. Zähle die Tage pro Richtung, zeichne die Zahlen als Balken oder als Keile und
wähle die Reihenfolge der acht Richtungen.

<Lesson />

- **Kartesisch, alphabetisch:** Jede Bibliothek sortiert Text nach dem Namen, also kommt E zuerst und
  N als zweites. Die Höhen stimmen, aber nur 3 der 8 Paare benachbarter Richtungen (N–NE, NE–E, …,
  NW–N) stehen nebeneinander.
- **Kartesisch, Kompass:** N bis NW. Jetzt stehen 7 der 8 Paare nebeneinander. NW und N, am Himmel
  45° auseinander, stehen an den beiden Enden der Achse: Eine gerade Achse muss den Kreis irgendwo
  aufschneiden. Die Winde aus Südwest und West bilden den Buckel, 168 der 365 Tage.
- **Polar, alphabetisch:** Im Kreis berührt die letzte Kategorie die erste, also hat jeder Keil zwei
  Nachbarn. In alphabetischer Reihenfolge sind es meist die falschen: weiter 3 von 8, und E zeigt nach
  oben, wo Norden hingehört. In einer Rose sieht der Winkel wie eine Richtung aus, also führt eine
  falsche Reihenfolge hier mehr in die Irre als bei den Balken.
- **Polar, Kompass:** Alle 8 Paare berühren sich, NW und N eingeschlossen. Der Winkel ist die
  Richtung des Windes selbst, und die Rose zeigt, woher der Wind kam: aus Südwest und West. Das ist
  eine **Windrose**, und die eine Art von Daten, bei der Polarkoordinaten klar gewinnen: Die
  Kategorien sind Richtungen, und sie gehen im Kreis.

Eines wird in Polarkoordinaten schlechter. Die Länge eines Keils zeigt die Anzahl, aber seine Fläche
wächst mit dem Quadrat der Länge. SW (95 Tage) ist 6,8-mal so lang wie N (14 Tage) und hat die
46-fache Fläche, und das Auge liest gern die Fläche. Eine Rose lässt die großen Kategorien noch
größer wirken.

## Die Bibliothek zeichnet es

In matplotlib gehört das Koordinatensystem zur Axes: Du wählst es, wenn du sie anlegst, mit
`projection="polar"` in <DocLink lib="matplotlib" api="figure.Figure.add_subplot" />
(oder `subplot_kw=dict(projection="polar")` in `plt.subplots`). Das Snippet legt je eine Axes jeder
Art an und ruft auf beiden dasselbe <DocLink lib="matplotlib" api="axes.Axes.bar" /> auf, mit den
acht Winkeln im Bogenmaß als x.

<PythonPanel code={examples.sameCall} />

Die Ausgabe nennt zuerst die Anzahlen in Kompass-Reihenfolge. Dann die Grenzen: Auf der kartesischen
Axes läuft x von −0,71 bis 6,20, die Balken plus ein Rand. Auf der polaren Axes läuft es von 0 bis
6,28, der volle Kreis (2π), also trifft die Kante des letzten Balkens auf die des ersten. y läuft auf
beiden von 0 bis 99,75: die höchste Anzahl, 95, plus matplotlibs Rand von 5 %. Auf einer polaren Axes
ist y der Radius. matplotlibs polarer Winkel beginnt rechts und läuft gegen den Uhrzeigersinn, wie in
der Mathematik. Zwei Aufrufe machen daraus einen
Kompass: <DocLink lib="matplotlib" api="projections.polar#PolarAxes.set_theta_zero_location" />
und <DocLink lib="matplotlib" api="projections.polar#PolarAxes.set_theta_direction" /> (siehe auch
das Beispiel <DocLink lib="matplotlib" guide="gallery/pie_and_polar_charts/polar_bar" />).

Hier ist die Kompassrose in drei Bibliotheken. matplotlib verteilt die Kategorien selbst über den
Kreis. plotlys <DocLink lib="plotly" api="express.bar_polar" /> nimmt eine Kategorienspalte als
`theta` und beginnt von sich aus im Norden, im Uhrzeigersinn; `category_orders` gibt die
Kompass-Reihenfolge vor
(siehe <DocLink lib="plotly" guide="wind-rose-charts" />). Altair legt die Richtungen
auf <DocLink lib="altair" api="channels/Theta" /> und die Anzahl
auf <DocLink lib="altair" api="channels/Radius" /> eines Arc-Marks
(siehe <DocLink lib="altair" guide="marks/arc" />). Vega-Lite lässt den ersten Keil im Norden
beginnen, statt ihn dort zu zentrieren, also dreht der Code den Bereich um einen halben Sektor
zurück. Polare Achsen zeichnet es gar nicht, also benennt eine Text-Ebene die Keile. seaborn fehlt
hier: Seine Funktionen zeichnen nur auf kartesischen Achsen.

<LibraryPanels code={examples.libraries} start="altair" />

<TryThis>

- Lösche im ersten Snippet die beiden Zeilen, die mit `right.set_theta` beginnen. matplotlibs eigener
  polarer Winkel setzt N nach rechts und E nach oben und läuft gegen den Uhrzeigersinn: Die Rose ist
  an ihrer Diagonale SW–NE gespiegelt. Nur SW und NE bleiben, wo sie hingehören.
- Ändere im Altair-Panel den Radius zu
  `radius=alt.Radius("count():Q", scale=alt.Scale(type="sqrt"))` (siehe <DocLink lib="altair" api="core/Scale" />).
  Jetzt wächst die Fläche eines Keils mit seiner Anzahl: SW ist 2,6-mal so lang wie N statt 6,8-mal.
- Lösche im plotly-Panel das Argument `category_orders`. plotly nimmt die Richtungen dann in der
  Reihenfolge der Daten, die `groupby` alphabetisch sortiert hat: E zeigt nach Norden.

</TryThis>

**Fazit:** Das Koordinatensystem ist der Ort, an dem die Grammatik Positionen aufs Blatt bringt:
dieselben Balken in kartesischen Koordinaten, auf die Seite gekippt oder zu polaren Keilen gebogen.
Polarkoordinaten passen zu Kategorien, die im Kreis gehen, wie Windrichtungen, und dann nur in ihrer
echten Reihenfolge: Im Kreis berührt die letzte Kategorie die erste. Der Preis ist die Fläche, die mit
dem Quadrat der Länge eines Keils wächst.
