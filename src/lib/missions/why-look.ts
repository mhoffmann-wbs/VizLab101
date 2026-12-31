// Chapter 0 missions: why look at the data at all.
import type { Mission } from './types.ts';

const quartet: Mission = {
	id: 'why-look-quartet',
	chapter: 'why-look',
	library: 'seaborn',
	title: { en: 'Four nets, one summary', de: 'Vier Netze, eine Zusammenfassung' },
	story: {
		en:
			'The warden has a puzzle for you. On eleven mornings, four nets (A to D) logged the wind in knots (`wind_kn`) and the birds caught per hour (`birds`). Run the table’s summary in the editor: every net has the same mean and the same variance, and the correlation between wind and birds is 0.82 at all four. So do the nets behave alike?\n\n' +
			'Draw one scatter plot per net, side by side: `wind_kn` on x, `birds` on y. Then fit a straight line in each panel. Any of the four libraries will do.',
		de:
			'Die Leiterin hat ein Rätsel für dich. An elf Morgen haben vier Netze (A bis D) den Wind in Knoten (`wind_kn`) und die Vögel pro Stunde (`birds`) notiert. Führe die Zusammenfassung im Editor aus: Jedes Netz hat denselben Mittelwert und dieselbe Varianz, und die Korrelation zwischen Wind und Vögeln ist bei allen vier 0,82. Verhalten sich die Netze also gleich?\n\n' +
			'Zeichne ein Streudiagramm je Netz, nebeneinander: `wind_kn` auf x, `birds` auf y. Lege dann in jedes Feld eine Gerade. Jede der vier Bibliotheken geht.'
	},
	setup: `import pandas as pd

quartet = pd.read_csv("quartet.csv")`,
	start: `quartet.groupby("net")[["wind_kn", "birds"]].agg(["mean", "var"]).round(2)`,
	goals: [
		{
			id: 'panels',
			label: {
				en: 'One panel per net, each a scatter plot of `birds` (y) against `wind_kn` (x)',
				de: 'Ein Feld je Netz, jedes ein Streudiagramm von `birds` (y) gegen `wind_kn` (x)'
			},
			only: true,
			solutions: {
				seaborn: 'sns.relplot(data=quartet, x="wind_kn", y="birds", col="net")',
				matplotlib:
					'fig, axes = plt.subplots(1, 4, sharey=True, figsize=(12, 3))\nfor ax, (net, d) in zip(axes, quartet.groupby("net")):\n    ax.scatter(d["wind_kn"], d["birds"])\n    ax.set_title(net)',
				plotly: 'px.scatter(quartet, x="wind_kn", y="birds", facet_col="net")',
				altair: 'alt.Chart(quartet).mark_point().encode(x="wind_kn:Q", y="birds:Q", column="net:N")'
			}
		},
		{
			id: 'fits',
			label: {
				en: 'The same panels with a straight line fitted in each',
				de: 'Dieselben Felder mit einer Geraden in jedem'
			},
			// Each library samples its line at its own points (seaborn 100, Vega two ends).
			numbers: false,
			solutions: {
				seaborn: 'sns.lmplot(data=quartet, x="wind_kn", y="birds", col="net", ci=None)',
				matplotlib:
					'import numpy as np\n\nfig, axes = plt.subplots(1, 4, sharey=True, figsize=(12, 3))\nfor ax, (net, d) in zip(axes, quartet.groupby("net")):\n    slope, intercept = np.polyfit(d["wind_kn"], d["birds"], 1)\n    ax.scatter(d["wind_kn"], d["birds"])\n    ax.plot([4, 19], [intercept + slope * 4, intercept + slope * 19])\n    ax.set_title(net)',
				altair:
					'points = alt.Chart().mark_point().encode(x="wind_kn:Q", y="birds:Q")\nline = points.transform_regression("wind_kn", "birds").mark_line()\nalt.layer(points, line, data=quartet).facet(column="net:N")'
			}
		}
	],
	hints: [
		{
			en: 'One panel per value of a column is a facet. In seaborn, the figure-level `relplot` takes it as `col="net"`.',
			de: 'Ein Feld je Wert einer Spalte ist eine Facette. In seaborn nimmt das Figure-Level-`relplot` sie als `col="net"`.'
		},
		{
			en: 'For the lines, `lmplot` is `relplot` with a regression line in every panel; it takes the same `col=`. `ci=None` leaves the band around the line out.',
			de: 'Für die Geraden ist `lmplot` ein `relplot` mit einer Regressionsgeraden in jedem Feld; es nimmt dasselbe `col=`. `ci=None` lässt das Band um die Gerade weg.'
		},
		{
			en: '`sns.relplot(data=quartet, x="wind_kn", y="birds", col="net")`, then `sns.lmplot(data=quartet, x="wind_kn", y="birds", col="net", ci=None)`.',
			de: '`sns.relplot(data=quartet, x="wind_kn", y="birds", col="net")`, danach `sns.lmplot(data=quartet, x="wind_kn", y="birds", col="net", ci=None)`.'
		}
	],
	success: {
		en: 'Four nets, four stories: a cloud around the line at A, a curve at B, a straight row with one stray morning at C, and at D one gale morning that makes the whole line on its own. The line is the same in all four panels (birds ≈ 3 + 0.5 × wind), and so is every number in the summary. Only the picture tells them apart.',
		de: 'Vier Netze, vier Geschichten: eine Wolke um die Gerade bei A, eine Kurve bei B, eine gerade Reihe mit einem Ausreißer-Morgen bei C, und bei D ein einziger Sturmmorgen, der allein die ganze Gerade macht. Die Gerade ist in allen vier Feldern dieselbe (Vögel ≈ 3 + 0,5 × Wind), und das gilt für jede Zahl der Zusammenfassung. Erst das Bild unterscheidet sie.'
	}
};

const wings: Mission = {
	id: 'why-look-wings',
	chapter: 'why-look',
	library: 'matplotlib',
	title: { en: 'A first look at the wings', de: 'Ein erster Blick auf die Flügel' },
	story: {
		en:
			'`describe()` gives the season’s wings a median of 72 mm and a mean of 78. Those numbers can’t tell you whether the wings form one heap or two, or whether someone measured them oddly.\n\n' +
			'Draw a histogram of `wing_mm` with any bins. Then draw it again with one bar per millimetre: bins 1 mm wide from 44.5 to 155.5 mm, so each whole millimetre sits in the middle of its bar.',
		de:
			'`describe()` gibt den Flügeln der Saison einen Median von 72 mm und einen Mittelwert von 78. Ob die Flügel einen Haufen bilden oder zwei, oder ob jemand seltsam gemessen hat, verraten diese Zahlen nicht.\n\n' +
			'Zeichne ein Histogramm von `wing_mm` mit beliebigen Klassen. Zeichne es dann noch einmal mit einem Balken je Millimeter: Klassen von 1 mm Breite von 44,5 bis 155,5 mm, damit jeder volle Millimeter in der Mitte seines Balkens liegt.'
	},
	setup: `import numpy as np
import pandas as pd

captures = pd.read_csv("captures.csv")`,
	start: 'captures["wing_mm"].describe()',
	goals: [
		{
			id: 'hist',
			label: {
				en: 'A histogram of `wing_mm` (any bins)',
				de: 'Ein Histogramm von `wing_mm` (beliebige Klassen)'
			},
			solutions: {
				matplotlib: 'plt.hist(captures["wing_mm"], bins=20)',
				seaborn: 'sns.histplot(data=captures, x="wing_mm")',
				plotly: 'px.histogram(captures, x="wing_mm")',
				altair: 'alt.Chart(captures).mark_bar().encode(x=alt.X("wing_mm:Q", bin=True), y="count()")'
			}
		},
		{
			id: 'millimetres',
			label: {
				en: 'A histogram of `wing_mm` in bins 1 mm wide, from 44.5 to 155.5 mm',
				de: 'Ein Histogramm von `wing_mm` in Klassen von 1 mm Breite, von 44,5 bis 155,5 mm'
			},
			bins: true,
			solutions: {
				matplotlib: 'plt.hist(captures["wing_mm"], bins=np.arange(44.5, 156))',
				seaborn: 'sns.histplot(data=captures, x="wing_mm", binwidth=1, binrange=(44.5, 155.5))',
				altair:
					'alt.Chart(captures).mark_bar().encode(\n    x=alt.X("wing_mm:Q", bin=alt.Bin(step=1, extent=[44.5, 155.5], nice=False)), y="count()"\n)'
			}
		}
	],
	hints: [
		{
			en: '`plt.hist` takes the column and draws the histogram; `bins=` sets the bins, as a number of bars or as the list of their edges.',
			de: '`plt.hist` nimmt die Spalte und zeichnet das Histogramm; `bins=` legt die Klassen fest, als Zahl der Balken oder als Liste ihrer Grenzen.'
		},
		{
			en: 'Edges from 44.5 in steps of 1 up to 155.5 are `np.arange(44.5, 156)`: `arange` stops before its end.',
			de: 'Grenzen von 44,5 in Schritten von 1 bis 155,5 sind `np.arange(44.5, 156)`: `arange` hört vor seinem Ende auf.'
		},
		{
			en: '`plt.hist(captures["wing_mm"])`, then in a second run `plt.hist(captures["wing_mm"], bins=np.arange(44.5, 156))`.',
			de: '`plt.hist(captures["wing_mm"])`, dann in einem zweiten Lauf `plt.hist(captures["wing_mm"], bins=np.arange(44.5, 156))`.'
		}
	],
	success: {
		en: 'Two heaps: the small birds from 45 to about 100 mm and the thrushes from 110 mm up, which a median of 72 hides. And with 1 mm bins a comb appears: every fifth millimetre (65, 70, 75, 80 …) stands taller than its neighbours. Birds don’t grow in steps of five; one ringer rounds. Chapter 8 finds out who, and also why one wing of 8.2 mm fell outside your bins.',
		de: 'Zwei Haufen: die kleinen Vögel von 45 bis etwa 100 mm und die Drosseln ab 110 mm, die ein Median von 72 verdeckt. Und bei Klassen von 1 mm erscheint ein Kamm: Jeder fünfte Millimeter (65, 70, 75, 80 …) ragt über seine Nachbarn. Vögel wachsen nicht in Fünferschritten; jemand am Netz rundet. Kapitel 8 findet heraus, wer, und auch, warum ein Flügel von 8,2 mm außerhalb deiner Klassen lag.'
	}
};

export default [quartet, wings];
