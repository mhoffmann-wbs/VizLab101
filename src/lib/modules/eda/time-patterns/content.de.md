<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Jeder Fang hat einen Zeitstempel, und ein Zeitstempel enthält mehrere Uhren. Eine läuft geradeaus
durchs Jahr: das Datum, die Woche, der Monat. Andere drehen sich und kommen wieder: die Stunde des
Tages und der Tag der Woche. Jede Uhr, nach der du zählst, sortiert dieselben 4.499 Fänge in andere
Fächer, und jede zeigt ein anderes Muster. Manche Muster sind echt. Eines entsteht durch einen
einzigen Tag.

Zuerst eine Entscheidung darüber, was gezählt wird. Ein Tag zählt, wenn mindestens ein Netz offen
war: Er hat eine Zeile in `effort.csv`. Es gibt 240 solcher Fangtage. An zweien davon, am 23. Juni und
am 9. Juli, waren die Netze offen und fingen nichts, also zählen sie als 0. An sechs Tagen der Saison
blieb jedes Netz geschlossen (Wind, Regen), also zählen diese Tage gar nicht. Eine Null ist ein Tag,
an dem die Netze nichts fingen. Ein geschlossener Tag ist ein Tag ohne Antwort.

## Du bist dran: fünf Uhren

Das Diagramm zeigt die Vögel pro Fangtag für jedes Fach der Uhr, die du wählst: das Mittel oder den
Median über die Fangtage im Fach. Das Fach mit dem 14. Oktober, dem Massenfall aus dem ersten Modul
dieses Kapitels, ist markiert. Beginne mit dem Wochentag und probiere dann die anderen Uhren, den
Median und den 14. Oktober wegzulassen.

<Lesson />

**Der Wochentag.** Der Mittwoch sieht nach dem besten Vogeltag aus: im Mittel 23,3 Vögel pro Fangtag,
gegen 16,5 bis 19,4 an den anderen Tagen. Wechsle zum Median, und der Mittwoch fällt mit 12 ans Ende.
Ein Mittel wird von einem großen Wert gezogen, und dieser Wert ist hier der 14. Oktober, ein Mittwoch
mit 286 Vögeln. Lass den Tag weg, und das Mittel des Mittwochs fällt auf 15,6, das niedrigste der
Woche. Vögel kennen keinen Kalender, und die Netze waren an jedem Wochentag etwa gleich lange offen. Übrig bleibt
eine Spanne von 3,9 Vögeln zwischen dem höchsten und dem niedrigsten Wochentag.

Ist diese Spanne ein Muster? Die Aufstellung stellt die Frage als Diagramm. Fünf der sechs Diagramme
entstehen, indem die Wochentage zufällig über die Tage gemischt werden, ihre Unterschiede sind also
reiner Zufall. Wenn du das echte Diagramm nicht von den fünf gemischten unterscheiden kannst, zeigt
das echte nichts, was der Zufall nicht auch zeigt. Lass den 14. Oktober weg und probiere ein paar
Aufstellungen. Nimm ihn dann wieder hinein. Auch die gemischten Diagramme bekommen einen hohen
Balken, wohin auch immer das Mischen den 14. gelegt hat, und in den meisten ist dieser Balken höher
als der echte Mittwoch.

**Der Monat und die Woche.** Der Oktober hat das höchste Mittel, 45,0 Vögel pro Fangtag, und 36,9
ohne den 14.: Der Monat ist auch ohne seinen stärksten Tag voll. Der Median (32) bewegt sich gar nicht.
Woche 42 (12. bis 18. Oktober) sticht mit einem Mittel von 92,4 heraus. Ihr Median ist nur 47,
weniger als in Woche 40, ein Tag hebt also die ganze Woche. März und November haben je nur 15
Fangtage, und die erste Woche (Woche 11) hat einen einzigen Tag. Ein Mittel pro Fangtag macht solche
Fächer vergleichbar, eine Summe nicht.

**Die Stunde.** Über die Saison kommen die Vögel in einer Welle, die um 7 Uhr UTC ihren Gipfel hat,
etwa 3 Vögel pro Fangtag in dieser Stunde. Doch diese Welle ist eine Mischung aus Jahreszeiten. Die
Vögel kommen in der Dämmerung, und die Dämmerung wandert durchs Jahr. Das Python unten zeigt Stunde
und Monat zugleich.

## Die Bibliothek zeichnet es

- Die Liste der Fangtage kommt aus `effort.csv`, als `DatetimeIndex`
  (<DocLink lib="pandas" api="DatetimeIndex" />). Die Methode reindex
  (<DocLink lib="pandas" api="Series.reindex" />) legt die Zählungen auf diese Tage, sodass ein Tag mit
  offenen Netzen und ohne Vogel zu 0 wird und ein Tag mit lauter geschlossenen Netzen draußen bleibt.
- `day_name()` (<DocLink lib="pandas" api="DatetimeIndex.day_name" />) benennt den Wochentag jedes
  Tages, und `agg(["mean", "median"])` (<DocLink lib="pandas" api="api.typing.SeriesGroupBy.agg" />)
  liefert beide Zusammenfassungen nebeneinander. `reindex(weekdays)` bringt sie in
  Kalenderreihenfolge statt in alphabetische.
- Das Mischen ist die Aufstellung in Zahlen. `rng.permutation` mischt die Namen der Wochentage
  tausendmal über die Tage ohne den 14. Oktober, und der Code zählt, wie oft die gemischten Mittel
  mindestens so weit auseinanderliegen wie die echten.
- `crosstab` (<DocLink lib="pandas" api="crosstab" />) zählt die Fänge pro Stunde und Monat, und
  seaborns <DocLink lib="seaborn" api="heatmap" /> zeichnet die Tabelle. Jede Spalte ist ein Monat,
  jede Zeile eine Stunde, mit 2 Uhr oben.

<PythonPanel code={examples.clocks} />

Die gemischten Wochentage liegen in 98 % der Durchläufe mindestens so weit auseinander wie die echten.
Die echte Spanne ist, was der Zufall liefert. In der Heatmap zeichnet die hellste Zelle jedes Monats die
Dämmerung nach: 5 Uhr im März, 3 Uhr im Mai und Juni, 7 Uhr im Oktober, 8 Uhr im November. Fast die Hälfte
der Vögel von 7 Uhr sind Oktobervögel, aus dem Monat mit den meisten Fängen. Die Stunde in UTC mischt
die Tageszeit mit der Jahreszeit, wie im letzten Modul. Stunden nach Sonnenaufgang würden beides
trennen.

<TryThis>

- Füge `print(no_fall.groupby(no_fall.index.day_name()).mean().round(1))` hinzu. Ohne den 14. Oktober hat der Mittwoch das niedrigste Mittel der Woche, 15,6.
- Ändere `"Monday"` in `weekdays` zu `"Mon"`. `reindex` findet keinen Tag dieses Namens, und die Zeile
  wird `NaN`: reindex behält die Beschriftungen, die du ihm gibst, ob sie passen oder nicht.
- Ersetze `rng.permutation(no_fall.index.day_name())` durch `no_fall.index.day_name()`. Jedes
  „Mischen“ ist jetzt die echte Reihenfolge, also sind alle 1.000 Spannen gleich der echten, und der
  Anteil ist 100 %.

</TryThis>

**Fazit:** Ein Zeitstempel enthält mehrere Uhren, und jede sortiert dieselben Zeilen zu einem anderen
Muster. Zähle pro Tag, an dem die Netze offen waren, damit eine Null „keine Vögel“ heißt und ein
geschlossener Tag „keine Daten“. Vergleiche Mittel und Median: Wenn sie sich widersprechen, macht ein
einzelner Tag die Arbeit. Und bevor du einem Muster auf einer Uhr glaubst, die sich dreht, prüfe, ob
du es aus einer Aufstellung gemischter Muster herausfinden könntest.
