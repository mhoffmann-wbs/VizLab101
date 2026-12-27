<script>
	import Lesson from './Lesson.svelte';
	import examples from './examples.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import DocLink from '#lib/ui/DocLink.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
</script>

Die Funktion <DocLink lib="seaborn" api="regplot" /> zeichnet die Punkte, legt nach der Methode der
kleinsten Quadrate eine Linie hindurch und schattiert ein Band um die Linie. Die Linie ist die
mittlere Masse, die die Anpassung bei jeder Flügellänge erwartet. Das Band wird leicht falsch
gelesen: Es zeigt, wie sicher die Linie ist, nicht, wo die Punkte liegen. Eine Linie aus vielen
Punkten liegt sehr genau fest, auch wenn die Punkte selbst weit streuen.

## Du bist dran: Wie sicher ist die Linie?

Vögel einer Art mit längeren Flügeln sind meist schwerer. Bei den 323 Mönchsgrasmücken hast du es im
letzten Modul gesehen. Hier stehen sie neben zwei Arten mit weniger Vögeln: 81 Gartenrotschwänze und
27 Steinschmätzer. Bei allen dreien steigt die Masse um 0,3 bis 0,45 g pro mm Flügel, und die Vögel
streuen um 1,1 bis 1,4 g um die Linie. Wechsle zwischen ihnen, nimm das Band weg, probier eine Kurve,
und zeig, woraus das Band besteht und wo die Vögel liegen.

<Lesson />

- **Das Band (`ci=95`)** ist ±0,14 g bei der mittleren Flügellänge der Mönchsgrasmücken, ±0,25 g bei
  den Gartenrotschwänzen und ±0,56 g bei den Steinschmätzern. Es schrumpft ungefähr mit der Wurzel
  aus der Zahl der Vögel, während die Streuung der Vögel um die Linie gleich bleibt. Von den 323
  Mönchsgrasmücken liegen nur 31 darin.
- **Wo die Vögel liegen**, ist ein anderes, breiteres Band: ±2,54 g bei der mittleren Flügellänge
  der Mönchsgrasmücken. Es enthält 308 der 323. seaborn zeichnet es nicht; die gestrichelten Linien
  in der Lektion schon.
- **An den Enden** wird das Band breiter, auf ±0,41 g bei der kürzesten Flügellänge der
  Mönchsgrasmücken: Eine kleine Änderung der Steigung bewegt die Linie dort am meisten, wo sie am
  weitesten von der Mitte entfernt ist.
- **`ci=None`** entfernt das Band und damit das einzige Zeichen dafür, wie viele Vögel hinter der
  Linie stehen. Die Linie der Steinschmätzer sieht so sicher aus wie die der Mönchsgrasmücken.
- **`order=2`** passt eine Kurve mit einer Zahl mehr an. Bei 27 Steinschmätzern wächst das Band bei
  der kürzesten Flügellänge von ±1,48 auf ±2,57 g. seaborns eigenes Band schwingt dort noch weiter
  aus, zwei- und mehrmals so breit: Nur ein Steinschmätzer hat einen Flügel von 92 mm, eine
  Neuziehung lässt ihn in 36 % der Fälle aus, und dann muss die Kurve von den Vögeln bei 95 aus bis
  92 mm reichen.
- **Die Neuanpassungen** zeigen, wie seaborn zum Band kommt: Es zieht so viele Vögel, wie es gibt,
  mit Zurücklegen, passt neu an und macht das 1.000-mal. Bei jeder Flügellänge sind die mittleren
  95 % der neu angepassten Linien das Band. Die Lektion zeichnet die Lehrbuchformel, um die diese
  Neuanpassungen streuen.

## Die Bibliothek zeichnet es

Zuerst die Zahlen hinter der Lektion, mit NumPys `np.polyfit`: die Steigung und wie weit die Vögel um
die Linie streuen (die Standardabweichung der Residuen). Die Streuung hängt kaum davon ab, wie viele
Vögel es sind.

<PythonPanel code={examples.spread} />

Weil seaborn das Band bootstrappt, kommt es bei jedem Lauf ein wenig anders heraus. Das Skript zeichnet
die Linie der Steinschmätzer dreimal in eine Axes, ohne die Punkte (`scatter=False`), und liest den
Umriss jedes Bands mit <DocLink lib="matplotlib" api="collections#Collection.get_paths" /> zurück.

<PythonPanel code={examples.runs} />

Drei Bänder, die sich in der zweiten Nachkommastelle unterscheiden. Für eine Abbildung, die du
veröffentlichst, setz `seed=`, damit sie jedes Mal gleich herauskommt. Das
seaborn-Tutorial <DocLink lib="seaborn" guide="tutorial/regression" /> zeigt weitere Anpassungen: logistisch, robust
und lowess, die alle statsmodels brauchen.

<TryThis>

- Ergänze im zweiten Skript `seed=0` hinter `scatter=False`. Alle drei Läufe drucken dasselbe Band.
- Wähle in der Lektion die Steinschmätzer und ergänze im Code des Panels `ci=68`. Das Band schrumpft
  auf etwa ±0,27 g in der Mitte: ein Standardfehler statt zwei. Ein schmaleres Band, dieselben Vögel.

</TryThis>

**Fazit:** Ein Regressionsband zeigt, wie sicher die Linie ist, und wird mit jedem Vogel schmaler, den
du hinzufügst. Es sagt nichts darüber, wo der nächste Vogel landet; dafür müsste das Band um ein
Vielfaches breiter sein. Behalte das Band (versteck es nicht mit `ci=None`), sag, auf wie vielen
Punkten die Linie ruht, und rechne damit, dass es an den Enden und mit jeder höheren `order` breiter
wird.
