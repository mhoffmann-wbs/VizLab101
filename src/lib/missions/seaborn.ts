// Chapter 6 missions: seaborn, a chart per statistical question.
import type { Mission } from './types.ts';

const twoWarblers: Mission = {
	id: 'seaborn-two-warblers',
	chapter: 'seaborn',
	library: 'seaborn',
	title: { en: 'Chiffchaff or willow warbler', de: 'Zilpzalp oder Fitis' },
	story: {
		en:
			'Chiffchaff and willow warbler look almost the same in the hand: olive above, pale below, a faint stripe over the eye. The ringers tell them apart by the wing, and the season’s 732 birds of the two species show how well that works.\n\n' +
			'`warblers` holds them (`species` is `CHIFF` or `WILWA`). Draw a histogram of `wing_mm` with one colour per species. Then compare the two in a box per species, the species on the x axis.',
		de:
			'Zilpzalp und Fitis sehen in der Hand fast gleich aus: oben oliv, unten hell, ein schwacher Streif über dem Auge. Die Beringer unterscheiden sie am Flügel, und die 732 Vögel der beiden Arten aus dieser Saison zeigen, wie gut das klappt.\n\n' +
			'`warblers` enthält sie (`species` ist `CHIFF` oder `WILWA`). Zeichne ein Histogramm von `wing_mm` mit einer Farbe je Art. Vergleiche die beiden dann in einem Box-Plot je Art, die Arten auf der x-Achse.'
	},
	setup: `import pandas as pd

captures = pd.read_csv("captures.csv")
warblers = captures[captures["species"].isin(["CHIFF", "WILWA"])]`,
	start: 'sns.histplot(data=warblers, x="wing_mm")',
	goals: [
		{
			id: 'hue',
			label: {
				en: 'A histogram of `wing_mm` with a colour (and a legend entry) per species',
				de: 'Ein Histogramm von `wing_mm` mit einer Farbe (und einem Legendeneintrag) je Art'
			},
			solutions: {
				seaborn: 'sns.histplot(data=warblers, x="wing_mm", hue="species")',
				matplotlib:
					'for code, d in warblers.groupby("species"):\n    plt.hist(d["wing_mm"], alpha=0.5, label=code)\nplt.legend()',
				plotly: 'px.histogram(warblers, x="wing_mm", color="species")',
				altair:
					'alt.Chart(warblers).mark_bar().encode(\n    x=alt.X("wing_mm:Q", bin=True), y="count()", color="species:N"\n)'
			}
		},
		{
			id: 'boxes',
			label: {
				en: 'One box of `wing_mm` per species, the species on the x axis',
				de: 'Ein Box-Plot von `wing_mm` je Art, die Arten auf der x-Achse'
			},
			solutions: {
				seaborn: 'sns.boxplot(data=warblers, x="species", y="wing_mm")',
				matplotlib:
					'codes = ["CHIFF", "WILWA"]\nplt.boxplot([warblers.loc[warblers["species"] == c, "wing_mm"] for c in codes], tick_labels=codes)',
				plotly: 'px.box(warblers, x="species", y="wing_mm")',
				altair: 'alt.Chart(warblers).mark_boxplot().encode(x="species:N", y="wing_mm:Q")'
			}
		}
	],
	hints: [
		{
			en: 'In seaborn a colour per group is one argument away in every function: `hue=` with the column that holds the groups.',
			de: 'In seaborn ist eine Farbe je Gruppe in jeder Funktion ein Argument entfernt: `hue=` mit der Spalte, die die Gruppen enthält.'
		},
		{
			en: 'For the boxes, the column of the groups goes on `x` and the values on `y` of `sns.boxplot`.',
			de: 'Für die Box-Plots kommt die Spalte der Gruppen auf `x` und die Werte auf `y` von `sns.boxplot`.'
		},
		{
			en: '`sns.histplot(data=warblers, x="wing_mm", hue="species")`, then `sns.boxplot(data=warblers, x="species", y="wing_mm")`.',
			de: '`sns.histplot(data=warblers, x="wing_mm", hue="species")`, danach `sns.boxplot(data=warblers, x="species", y="wing_mm")`.'
		}
	],
	success: {
		en: 'Two heaps that barely overlap: the chiffchaffs’ wings from 53 to 65 mm (median 59), the willow warblers’ from 60 to 73 (median 66). Of the 373 birds with a wing of 64 mm or more, 370 are willow warblers; all 58 with 56 mm or less are chiffchaffs. In between you look at the primaries. And far below the willow warblers’ box sits one bird with a wing of 8.2 mm and a mass of 63 g, a pair of numbers typed into the wrong columns. Chapter 8 finds it on purpose.',
		de: 'Zwei Haufen, die sich kaum überlappen: die Flügel der Zilpzalpe von 53 bis 65 mm (Median 59), die der Fitisse von 60 bis 73 (Median 66). Von den 373 Vögeln mit einem Flügel ab 64 mm sind 370 Fitisse; alle 58 mit höchstens 56 mm sind Zilpzalpe. Dazwischen schaust du auf die Handschwingen. Und weit unter dem Box-Plot der Fitisse sitzt ein Vogel mit 8,2 mm Flügel und 63 g Masse, zwei Zahlen in den falschen Spalten. Kapitel 8 findet ihn mit Absicht.'
	}
};

const linePerSpecies: Mission = {
	id: 'seaborn-line-per-species',
	chapter: 'seaborn',
	library: 'seaborn',
	title: { en: 'A line per species', de: 'Eine Gerade je Art' },
	story: {
		en:
			'Robins and redstarts have wings of much the same length, and yet a robin is the heavier bird. Is it heavier at every wing length, or only on average? A regression line per species answers that: if the two lines run side by side, the difference holds all along.\n\n' +
			'`pair` holds the 537 robins and 81 redstarts (`species` is `ROBIN` or `REDST`; the robin weighed at 192 g, a typing slip, is left out). Draw `mass_g` against `wing_mm` as points, coloured by species, with a straight regression line through each species.',
		de:
			'Rotkehlchen und Gartenrotschwänze haben ähnlich lange Flügel, und doch ist ein Rotkehlchen der schwerere Vogel. Ist es bei jeder Flügellänge schwerer oder nur im Mittel? Eine Regressionsgerade je Art beantwortet das: Laufen die beiden Geraden nebeneinander her, gilt der Unterschied überall.\n\n' +
			'`pair` enthält die 537 Rotkehlchen und 81 Gartenrotschwänze (`species` ist `ROBIN` oder `REDST`; das mit 192 g gewogene Rotkehlchen, ein Tippfehler, fehlt). Zeichne `mass_g` gegen `wing_mm` als Punkte, nach Art gefärbt, mit einer Regressionsgeraden durch jede Art.'
	},
	setup: `import numpy as np
import pandas as pd

captures = pd.read_csv("captures.csv")
pair = captures[captures["species"].isin(["ROBIN", "REDST"]) & (captures["mass_g"] < 100)]`,
	start: 'sns.scatterplot(data=pair, x="wing_mm", y="mass_g", hue="species")',
	goals: [
		{
			id: 'fits',
			label: {
				en: 'Points of `mass_g` against `wing_mm` coloured by species, and a regression line for each species',
				de: 'Punkte von `mass_g` gegen `wing_mm` nach Art gefärbt und eine Regressionsgerade für jede Art'
			},
			// Each library fits and samples its line itself (seaborn on 100 points, Altair at the ends).
			numbers: false,
			solutions: {
				seaborn: 'sns.lmplot(data=pair, x="wing_mm", y="mass_g", hue="species", ci=None)',
				matplotlib:
					'for code, d in pair.groupby("species"):\n    slope, intercept = np.polyfit(d["wing_mm"], d["mass_g"], 1)\n    ends = np.array([d["wing_mm"].min(), d["wing_mm"].max()])\n    plt.scatter(d["wing_mm"], d["mass_g"], label=code)\n    plt.plot(ends, intercept + slope * ends)\nplt.legend()',
				altair:
					'points = alt.Chart(pair).mark_point().encode(x="wing_mm:Q", y="mass_g:Q", color="species:N")\npoints + points.transform_regression("wing_mm", "mass_g", groupby=["species"]).mark_line()'
			}
		}
	],
	hints: [
		{
			en: 'seaborn has a figure-level function for points with a regression line, and like `relplot` it takes `hue=`.',
			de: 'seaborn hat eine Figure-Level-Funktion für Punkte mit Regressionsgerade, und wie `relplot` nimmt sie `hue=`.'
		},
		{
			en: '`sns.lmplot` fits one line per hue group; `ci=None` leaves out the band around each line.',
			de: '`sns.lmplot` passt eine Gerade je Hue-Gruppe an; `ci=None` lässt das Band um jede Gerade weg.'
		},
		{
			en: '`sns.lmplot(data=pair, x="wing_mm", y="mass_g", hue="species", ci=None)`',
			de: '`sns.lmplot(data=pair, x="wing_mm", y="mass_g", hue="species", ci=None)`'
		}
	],
	success: {
		en: 'The two lines run almost parallel, about a third of a gram per millimetre of wing for both, with the robins’ about 5 g higher all the way along. So the difference isn’t a matter of size: at the same wing length, a robin is the stockier bird. The line’s slope comes from the least-squares fit (`np.polyfit` gives 0.34 g/mm for the robins, 0.32 for the redstarts); seaborn draws it, it doesn’t print it.',
		de: 'Die beiden Geraden laufen fast parallel, etwa ein Drittelgramm je Millimeter Flügel bei beiden, die der Rotkehlchen durchweg etwa 5 g höher. Der Unterschied ist also keine Frage der Größe: Bei gleicher Flügellänge ist ein Rotkehlchen der gedrungenere Vogel. Die Steigung kommt aus der Kleinste-Quadrate-Anpassung (`np.polyfit` liefert 0,34 g/mm für die Rotkehlchen, 0,32 für die Gartenrotschwänze); seaborn zeichnet sie, gibt sie aber nicht aus.'
	}
};

export default [twoWarblers, linePerSpecies];
