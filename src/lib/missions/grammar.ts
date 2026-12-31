// Chapter 4 missions: the grammar of graphics.
import type { Mission } from './types.ts';

const farAndLong: Mission = {
	id: 'grammar-far-and-long',
	chapter: 'grammar',
	library: 'plotly',
	title: { en: 'How far, how long', de: 'Wie weit, wie lange' },
	story: {
		en:
			'Sixty Skerryholm rings came back this year from somewhere else. `recoveries` has how far each was found from the island (`distance_km`) and how many days after ringing (`days`). One was found on the island itself, at 0 km, and a log scale has no place for 0; the setup leaves it out.\n\n' +
			'Draw `days` against `distance_km` as a scatter plot. Then draw it again with a log scale on the distance axis: most birds are found within a few hundred kilometres, and a few in West Africa squash them into a corner.',
		de:
			'Sechzig Ringe aus Skerryholm kamen dieses Jahr von woanders zurück. `recoveries` hat, wie weit von der Insel jeder gefunden wurde (`distance_km`) und wie viele Tage nach der Beringung (`days`). Einer wurde auf der Insel selbst gefunden, bei 0 km, und eine logarithmische Skala hat keinen Platz für 0; das Setup lässt ihn weg.\n\n' +
			'Zeichne `days` gegen `distance_km` als Streudiagramm. Zeichne es dann noch einmal mit einer logarithmischen Skala auf der Entfernungsachse: Die meisten Vögel werden innerhalb einiger hundert Kilometer gefunden, und ein paar in Westafrika drücken sie in eine Ecke.'
	},
	setup: `import pandas as pd

recoveries = pd.read_csv("recoveries.csv")
recoveries = recoveries[recoveries["distance_km"] > 0]`,
	start: 'recoveries.describe()',
	goals: [
		{
			id: 'linear',
			label: {
				en: 'A scatter plot of `days` (y) against `distance_km` (x), both on linear scales',
				de: 'Ein Streudiagramm von `days` (y) gegen `distance_km` (x), beide auf linearen Skalen'
			},
			solutions: {
				plotly: 'px.scatter(recoveries, x="distance_km", y="days")',
				seaborn: 'sns.scatterplot(data=recoveries, x="distance_km", y="days")',
				matplotlib: 'plt.scatter(recoveries["distance_km"], recoveries["days"])',
				altair: 'alt.Chart(recoveries).mark_point().encode(x="distance_km:Q", y="days:Q")'
			}
		},
		{
			id: 'log',
			label: {
				en: 'The same scatter plot with a log scale on x',
				de: 'Dasselbe Streudiagramm mit einer logarithmischen Skala auf x'
			},
			solutions: {
				plotly: 'px.scatter(recoveries, x="distance_km", y="days", log_x=True)',
				seaborn: 'sns.scatterplot(data=recoveries, x="distance_km", y="days")\nplt.xscale("log")',
				matplotlib: 'plt.scatter(recoveries["distance_km"], recoveries["days"])\nplt.xscale("log")',
				altair:
					'alt.Chart(recoveries).mark_point().encode(\n    x=alt.X("distance_km:Q", scale=alt.Scale(type="log")), y="days:Q"\n)'
			}
		}
	],
	hints: [
		{
			en: '`px.scatter` takes the table and the two columns by name.',
			de: '`px.scatter` nimmt die Tabelle und die zwei Spalten beim Namen.'
		},
		{
			en: 'plotly express has a switch for each axis’ scale: `log_x=True` and `log_y=True`.',
			de: 'plotly express hat für die Skala jeder Achse einen Schalter: `log_x=True` und `log_y=True`.'
		},
		{
			en: '`px.scatter(recoveries, x="distance_km", y="days")`, then `px.scatter(recoveries, x="distance_km", y="days", log_x=True)`.',
			de: '`px.scatter(recoveries, x="distance_km", y="days")`, danach `px.scatter(recoveries, x="distance_km", y="days", log_x=True)`.'
		}
	],
	success: {
		en: 'On the linear axis, two thirds of the birds crowd into the left fifth, and the nine found on Skerryholm itself, 1 or 2 km from where they were ringed, sit on the y axis. On the log axis every factor of ten gets the same room, and the distances fall apart into groups: the island, the coasts around the North Sea at 200 to 900 km, France, Iberia and Morocco at 1,300 to 3,000 km, West Africa beyond 4,500 km. The data didn’t change; the scale between the data and the position did.',
		de: 'Auf der linearen Achse drängen sich zwei Drittel der Vögel im linken Fünftel, und die neun, die auf Skerryholm selbst gefunden wurden, 1 oder 2 km vom Beringungsort, liegen auf der y-Achse. Auf der logarithmischen Achse bekommt jeder Faktor zehn gleich viel Platz, und die Entfernungen zerfallen in Gruppen: die Insel, die Küsten rund um die Nordsee bei 200 bis 900 km, Frankreich, Iberien und Marokko bei 1.300 bis 3.000 km, Westafrika jenseits von 4.500 km. Die Daten sind dieselben; geändert hat sich die Skala zwischen den Daten und der Lage.'
	}
};

const strategyPanels: Mission = {
	id: 'grammar-strategy-panels',
	chapter: 'grammar',
	library: 'altair',
	title: { en: 'A panel per strategy', de: 'Ein Feld je Strategie' },
	story: {
		en:
			'Three strategies, nine months: as stacked bars, only the bottom layer sits on a common baseline. Facets give each strategy its own panel with the same axes, so every bar starts at zero.\n\n' +
			'`months` holds the captures of each `strategy` in each `month`. Draw a bar per month (as categories on x, height `birds`), one panel per strategy side by side.',
		de:
			'Drei Strategien, neun Monate: Als gestapelte Balken steht nur die unterste Schicht auf einer gemeinsamen Grundlinie. Facetten geben jeder Strategie ihr eigenes Feld mit denselben Achsen, sodass jeder Balken bei null beginnt.\n\n' +
			'`months` enthält die Fänge jeder `strategy` in jedem `month`. Zeichne einen Balken je Monat (als Kategorien auf x, Höhe `birds`), ein Feld je Strategie nebeneinander.'
	},
	setup: `import pandas as pd

captures = pd.read_csv("captures.csv")
species = pd.read_csv("species.csv")
birds = captures.merge(species, left_on="species", right_on="code")
birds["month"] = pd.to_datetime(birds["caught_at"]).dt.month
months = pd.crosstab(birds["month"], birds["strategy"]).stack().reset_index(name="birds")`,
	start: 'alt.Chart(months).mark_bar().encode(x="month:O", y="birds:Q", color="strategy:N")',
	goals: [
		{
			id: 'panels',
			label: {
				en: 'One panel per strategy, each with a bar per month as tall as its captures',
				de: 'Ein Feld je Strategie, jedes mit einem Balken je Monat, so hoch wie seine Fänge'
			},
			solutions: {
				altair:
					'alt.Chart(months).mark_bar().encode(x="month:O", y="birds:Q", column="strategy:N")',
				seaborn: 'sns.catplot(data=months, kind="bar", x="month", y="birds", col="strategy")',
				matplotlib:
					'fig, axes = plt.subplots(1, 3, sharey=True, figsize=(12, 3))\nfor ax, (strategy, d) in zip(axes, months.groupby("strategy")):\n    ax.bar(d["month"].astype(str), d["birds"])\n    ax.set_title(strategy)',
				plotly:
					'px.bar(months, x="month", y="birds", facet_col="strategy").update_xaxes(type="category")'
			}
		}
	],
	hints: [
		{
			en: 'The start code stacks the strategies in one panel by colour. A facet is one more channel: `column=`.',
			de: 'Der Startcode stapelt die Strategien in einem Feld nach Farbe. Eine Facette ist ein Kanal mehr: `column=`.'
		},
		{
			en: 'Put `strategy` on `column` instead of `color`: `column="strategy:N"`.',
			de: 'Lege `strategy` auf `column` statt auf `color`: `column="strategy:N"`.'
		},
		{
			en: '`alt.Chart(months).mark_bar().encode(x="month:O", y="birds:Q", column="strategy:N")`',
			de: '`alt.Chart(months).mark_bar().encode(x="month:O", y="birds:Q", column="strategy:N")`'
		}
	],
	success: {
		en: 'Now each strategy’s season reads on its own: the long-distance migrants in two waves (May, then August–September), the short-distance migrants in April and in a towering October, and the residents a low, flat line. In the stack, the residents’ bars floated on the others and you couldn’t see that they barely change.',
		de: 'Jetzt liest sich die Saison jeder Strategie für sich: die Langstreckenzieher in zwei Wellen (Mai, dann August–September), die Kurzstreckenzieher im April und in einem riesigen Oktober, die Standvögel als niedrige, flache Linie. Im Stapel schwebten die Balken der Standvögel auf den anderen, und du konntest nicht sehen, dass sie sich kaum ändern.'
	}
};

const goldcrestLayers: Mission = {
	id: 'grammar-goldcrest-layers',
	chapter: 'grammar',
	library: 'seaborn',
	title: { en: 'Two layers on the goldcrests', de: 'Zwei Schichten auf den Wintergoldhähnchen' },
	story: {
		en:
			'A goldcrest weighs about 5.5 g, and every fat class adds a little. A chart can show both the birds and the trend, one layer each on the same axes.\n\n' +
			'Draw every goldcrest as a point (`mass_g` against `fat`, both numbers), and on top a line through the mean mass of each fat class.',
		de:
			'Ein Wintergoldhähnchen wiegt etwa 5,5 g, und jede Fettklasse legt ein wenig drauf. Ein Diagramm kann beides zeigen, die Vögel und den Trend, je eine Schicht auf denselben Achsen.\n\n' +
			'Zeichne jedes Wintergoldhähnchen als Punkt (`mass_g` gegen `fat`, beides Zahlen) und darüber eine Linie durch die mittlere Masse jeder Fettklasse.'
	},
	setup: `import pandas as pd

captures = pd.read_csv("captures.csv")
goldcrests = captures[captures["species"] == "GOLDC"]`,
	start: 'sns.scatterplot(data=goldcrests, x="fat", y="mass_g")',
	goals: [
		{
			id: 'layers',
			label: {
				en: 'A point for every goldcrest and a line through the mean mass of each fat class',
				de: 'Ein Punkt für jedes Wintergoldhähnchen und eine Linie durch die mittlere Masse jeder Fettklasse'
			},
			solutions: {
				seaborn:
					'sns.scatterplot(data=goldcrests, x="fat", y="mass_g")\nsns.lineplot(data=goldcrests, x="fat", y="mass_g", errorbar=None)',
				matplotlib:
					'means = goldcrests.groupby("fat")["mass_g"].mean()\nplt.scatter(goldcrests["fat"], goldcrests["mass_g"])\nplt.plot(means.index, means.values)',
				plotly:
					'means = goldcrests.groupby("fat")["mass_g"].mean()\nfig = px.scatter(goldcrests, x="fat", y="mass_g")\nfig.add_scatter(x=means.index, y=means.values, mode="lines")',
				altair:
					'points = alt.Chart(goldcrests).mark_point().encode(x="fat:Q", y="mass_g:Q")\npoints + points.mark_line().encode(y="mean(mass_g)")'
			}
		}
	],
	hints: [
		{
			en: 'In seaborn, two axes-level calls in one run draw onto the same axes: one layer each.',
			de: 'In seaborn zeichnen zwei Axes-Level-Aufrufe in einem Lauf auf dieselben Achsen: je eine Schicht.'
		},
		{
			en: '`lineplot` with several rows per x draws their mean by itself (and a band around it; `errorbar=None` leaves the band out).',
			de: '`lineplot` mit mehreren Zeilen je x zeichnet ihren Mittelwert selbst (und ein Band darum; `errorbar=None` lässt das Band weg).'
		},
		{
			en: '`sns.scatterplot(data=goldcrests, x="fat", y="mass_g")` and in the same run `sns.lineplot(data=goldcrests, x="fat", y="mass_g", errorbar=None)`.',
			de: '`sns.scatterplot(data=goldcrests, x="fat", y="mass_g")` und im selben Lauf `sns.lineplot(data=goldcrests, x="fat", y="mass_g", errorbar=None)`.'
		}
	],
	success: {
		en: 'The line climbs from 5.44 g at fat 0 to 6.54 g at fat 4, about a quarter of a gram per class, while the birds of one class spread over more than a gram. The two layers share the data and the scales; they differ in mark and in stat (the line’s y is a mean, the points’ the raw mass). The last point, at fat 5, stands on four birds.',
		de: 'Die Linie steigt von 5,44 g bei Fett 0 auf 6,54 g bei Fett 4, etwa ein Viertelgramm je Klasse, während die Vögel einer Klasse über mehr als ein Gramm streuen. Die zwei Schichten teilen Daten und Skalen; sie unterscheiden sich in Marke und Stat (das y der Linie ist ein Mittelwert, das der Punkte die gemessene Masse). Der letzte Punkt, bei Fett 5, steht auf vier Vögeln.'
	}
};

export default [farAndLong, strategyPanels, goldcrestLayers];
