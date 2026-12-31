// Chapter 1 missions: choosing a chart for the question.
import type { Mission } from './types.ts';

const setup = `import pandas as pd

captures = pd.read_csv("captures.csv")`;

const firstYears: Mission = {
	id: 'choosing-first-years',
	chapter: 'choosing',
	library: 'seaborn',
	title: { en: 'First-years in the nets', de: 'Diesjährige in den Netzen' },
	story: {
		en:
			'Most birds in Skerryholm’s nets are first-years on their first migration. The season report needs two charts. First a bar for each age class in `age`, as tall as the number of captures. Then the question the ringers keep asking: do first-years have shorter wings than adults? Draw one box of `wing_mm` per age class.\n\n' +
			'The editor starts with seaborn, but any of the four libraries will do: the check reads the chart’s structure, not its pixels.',
		de:
			'Die meisten Vögel in den Netzen von Skerryholm sind Diesjährige auf ihrem ersten Zug. Der Saisonbericht braucht zwei Diagramme. Zuerst einen Balken für jede Altersklasse in `age`, so hoch wie die Zahl der Fänge. Dann die Frage, die die Beringer immer wieder stellen: Haben Diesjährige kürzere Flügel als Altvögel? Zeichne einen Box-Plot von `wing_mm` je Altersklasse.\n\n' +
			'Der Editor beginnt mit seaborn, aber jede der vier Bibliotheken geht: Die Prüfung liest den Aufbau des Diagramms, nicht seine Pixel.'
	},
	setup,
	start: 'captures.head()',
	goals: [
		{
			id: 'ages',
			label: {
				en: 'A bar for each age class (`age`) on the x axis, as tall as its number of captures',
				de: 'Ein Balken für jede Altersklasse (`age`) auf der x-Achse, so hoch wie ihre Zahl der Fänge'
			},
			solutions: {
				seaborn: 'sns.countplot(data=captures, x="age")',
				matplotlib: 'counts = captures["age"].value_counts()\nplt.bar(counts.index, counts.values)',
				plotly: 'px.histogram(captures, x="age")',
				altair: 'alt.Chart(captures).mark_bar().encode(x="age:N", y="count()")'
			}
		},
		{
			id: 'wings',
			label: {
				en: 'One box of `wing_mm` for each age class, the age classes on the x axis',
				de: 'Ein Box-Plot von `wing_mm` für jede Altersklasse, die Altersklassen auf der x-Achse'
			},
			solutions: {
				seaborn: 'sns.boxplot(data=captures, x="age", y="wing_mm")',
				matplotlib:
					'ages = ["first-year", "adult"]\nplt.boxplot([captures.loc[captures["age"] == a, "wing_mm"] for a in ages], tick_labels=ages)',
				plotly: 'px.box(captures, x="age", y="wing_mm")',
				altair: 'alt.Chart(captures).mark_boxplot().encode(x="age:N", y="wing_mm:Q")'
			}
		}
	],
	hints: [
		{
			en: 'Counting rows per category is a chart of its own in seaborn: `countplot`. A distribution per group is a `boxplot` with the group on x and the values on y.',
			de: 'Zeilen je Kategorie zählen ist in seaborn ein eigenes Diagramm: `countplot`. Eine Verteilung je Gruppe ist ein `boxplot` mit der Gruppe auf x und den Werten auf y.'
		},
		{
			en: 'Both take the table as `data=captures` and the columns by name: `x="age"`, and for the boxes `y="wing_mm"`. Run the two charts one after the other: in one run, the boxes would land in the bar chart’s figure (unless `plt.figure()` starts a new one between them).',
			de: 'Beide nehmen die Tabelle als `data=captures` und die Spalten beim Namen: `x="age"`, und für die Boxen `y="wing_mm"`. Führe die zwei Diagramme nacheinander aus: In einem Lauf landen die Boxen sonst in der Abbildung des Balkendiagramms (außer `plt.figure()` beginnt dazwischen eine neue).'
		},
		{
			en: '`sns.countplot(data=captures, x="age")`, then `sns.boxplot(data=captures, x="age", y="wing_mm")`.',
			de: '`sns.countplot(data=captures, x="age")`, danach `sns.boxplot(data=captures, x="age", y="wing_mm")`.'
		}
	],
	success: {
		en: '3,102 first-years against 1,397 adults: more than two thirds of the season’s birds hatched this year. And the wings? Both medians are 72 mm. Across 25 species, a bird’s species decides its wing far more than its age does, so this chart can’t answer the question; chapter 8 splits it by species.',
		de: '3.102 Diesjährige gegen 1.397 Altvögel: Mehr als zwei Drittel der Vögel der Saison sind in diesem Jahr geschlüpft. Und die Flügel? Beide Mediane liegen bei 72 mm. Über 25 Arten hinweg bestimmt die Art die Flügellänge viel stärker als das Alter, also kann dieses Diagramm die Frage nicht beantworten; Kapitel 8 teilt sie nach Arten auf.'
	}
};

const robinsAndRedstarts: Mission = {
	id: 'choosing-wing-and-mass',
	chapter: 'choosing',
	library: 'altair',
	title: { en: 'Robin or redstart?', de: 'Rotkehlchen oder Gartenrotschwanz?' },
	story: {
		en:
			'Robins and redstarts are about the same size, and both have a red-orange front. Do they differ in shape? A question about two numbers per bird is a question for a scatter plot.\n\n' +
			'`pair` holds the captures of both species (without one robin whose mass was typed as 192 g). Draw each bird as a point, `wing_mm` on x and `mass_g` on y, coloured by `species`, with a legend.',
		de:
			'Rotkehlchen und Gartenrotschwänze sind etwa gleich groß, und beide haben eine rotorange Brust. Unterscheiden sie sich in der Gestalt? Eine Frage nach zwei Zahlen je Vogel ist eine Frage für ein Streudiagramm.\n\n' +
			'`pair` enthält die Fänge beider Arten (ohne ein Rotkehlchen, dessen Masse als 192 g getippt wurde). Zeichne jeden Vogel als Punkt, `wing_mm` auf x und `mass_g` auf y, gefärbt nach `species`, mit Legende.'
	},
	setup: `${setup}
pair = captures[captures["species"].isin(["ROBIN", "REDST"]) & (captures["mass_g"] < 100)]`,
	start: 'pair.groupby("species")[["wing_mm", "mass_g"]].median()',
	goals: [
		{
			id: 'scatter',
			label: {
				en: 'A point per bird, `mass_g` against `wing_mm`, coloured by `species` with a legend',
				de: 'Ein Punkt je Vogel, `mass_g` gegen `wing_mm`, gefärbt nach `species` mit Legende'
			},
			solutions: {
				altair:
					'alt.Chart(pair).mark_point().encode(x="wing_mm:Q", y="mass_g:Q", color="species:N")',
				seaborn: 'sns.scatterplot(data=pair, x="wing_mm", y="mass_g", hue="species")',
				matplotlib:
					'for code, d in pair.groupby("species"):\n    plt.scatter(d["wing_mm"], d["mass_g"], label=code)\nplt.legend()',
				plotly: 'px.scatter(pair, x="wing_mm", y="mass_g", color="species")'
			}
		}
	],
	hints: [
		{
			en: 'In Altair, a scatter plot is `mark_point()`; the columns go to channels in `encode()`.',
			de: 'In Altair ist ein Streudiagramm `mark_point()`; die Spalten kommen in `encode()` auf Kanäle.'
		},
		{
			en: 'Three channels: `x="wing_mm:Q"`, `y="mass_g:Q"` and `color="species:N"`. The legend comes with the colour.',
			de: 'Drei Kanäle: `x="wing_mm:Q"`, `y="mass_g:Q"` und `color="species:N"`. Die Legende kommt mit der Farbe.'
		},
		{
			en: '`alt.Chart(pair).mark_point().encode(x="wing_mm:Q", y="mass_g:Q", color="species:N")`',
			de: '`alt.Chart(pair).mark_point().encode(x="wing_mm:Q", y="mass_g:Q", color="species:N")`'
		}
	],
	success: {
		en: 'Two clouds side by side: at the same wing length, a robin is heavier than a redstart. The redstart is a long-distance migrant to West Africa, built light with long wings; the robin hops about in hedges and only flies to southern Europe. Each dot is one bird, 537 robins and 81 redstarts.',
		de: 'Zwei Wolken nebeneinander: Bei gleicher Flügellänge ist ein Rotkehlchen schwerer als ein Gartenrotschwanz. Der Gartenrotschwanz zieht bis Westafrika, leicht gebaut mit langen Flügeln; das Rotkehlchen hüpft durch Hecken und fliegt nur bis Südeuropa. Jeder Punkt ist ein Vogel, 537 Rotkehlchen und 81 Gartenrotschwänze.'
	}
};

export default [firstYears, robinsAndRedstarts];
