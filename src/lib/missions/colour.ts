// Chapter 3 missions: colour.
import type { Mission } from './types.ts';

const setup = `import pandas as pd

captures = pd.read_csv("captures.csv")
species = pd.read_csv("species.csv")
birds = captures.merge(species, left_on="species", right_on="code")`;

const MONTHS = `["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"]`;

const netCalendar: Mission = {
	id: 'colour-net-calendar',
	chapter: 'colour',
	library: 'seaborn',
	title: { en: 'Which net, which month', de: 'Welches Netz, welcher Monat' },
	story: {
		en:
			'`grid` counts the captures of each net (rows) in each month (columns): 108 numbers. A table that size hides its pattern; a heat map shows it, if its colours run from dark to light in one direction, so that more birds always look like more.\n\n' +
			'Draw `grid` as a heat map in the sequential palette **viridis**, with a colour bar.',
		de:
			'`grid` zählt die Fänge jedes Netzes (Zeilen) in jedem Monat (Spalten): 108 Zahlen. Eine Tabelle dieser Größe versteckt ihr Muster; eine Heatmap zeigt es, wenn ihre Farben in einer Richtung von dunkel nach hell laufen, sodass mehr Vögel immer nach mehr aussehen.\n\n' +
			'Zeichne `grid` als Heatmap in der sequenziellen Palette **viridis**, mit einer Farbskala.'
	},
	setup: `${setup}
months = ${MONTHS}
birds["month"] = pd.Categorical(
    pd.to_datetime(birds["caught_at"]).dt.strftime("%b"), categories=months, ordered=True
)
grid = pd.crosstab(birds["net_id"], birds["month"])`,
	start: 'grid',
	goals: [
		{
			id: 'viridis',
			label: {
				en: 'A heat map of `grid`, one cell per net and month, coloured in viridis, with a colour bar',
				de: 'Eine Heatmap von `grid`, eine Zelle je Netz und Monat, in viridis gefärbt, mit Farbskala'
			},
			colors: true,
			solutions: {
				seaborn: 'sns.heatmap(grid, cmap="viridis")',
				plotly: 'px.imshow(grid, color_continuous_scale="viridis")',
				altair:
					'cells = grid.stack().reset_index(name="captures")\nalt.Chart(cells).mark_rect().encode(\n    x=alt.X("month:O", sort=months), y="net_id:O", color=alt.Color("captures:Q", scale=alt.Scale(scheme="viridis"))\n)'
			}
		}
	],
	hints: [
		{
			en: 'seaborn’s `heatmap` takes a wide table as it is: its rows become the y axis, its columns the x axis.',
			de: 'seaborns `heatmap` nimmt eine breite Tabelle, wie sie ist: Ihre Zeilen werden die y-Achse, ihre Spalten die x-Achse.'
		},
		{
			en: 'The palette is the colormap: `cmap="viridis"`. The colour bar comes by itself.',
			de: 'Die Palette ist die Colormap: `cmap="viridis"`. Die Farbskala kommt von selbst.'
		},
		{ en: '`sns.heatmap(grid, cmap="viridis")`', de: '`sns.heatmap(grid, cmap="viridis")`' }
	],
	success: {
		en: 'The garden nets N01 to N03 glow in April, September and October, and October is the brightest month in every row but three: the month of the great fall. The three are the reed nets N07 to N09. They are open only from April to September, so their October is dark, and their brightest cells fall between May and September, when the warblers pass. In June and July every net is dark.',
		de: 'Die Gartennetze N01 bis N03 leuchten im April, September und Oktober, und der Oktober ist in jeder Zeile außer dreien der hellste Monat: der Monat des großen Vogelfalls. Die drei sind die Schilfnetze N07 bis N09. Sie sind nur von April bis September offen, also ist ihr Oktober dunkel, und ihre hellsten Zellen liegen zwischen Mai und September, wenn die Rohrsänger durchziehen. Im Juni und Juli ist jedes Netz dunkel.'
	}
};

const okabeIto: Mission = {
	id: 'colour-okabe-ito',
	chapter: 'colour',
	library: 'altair',
	title: { en: 'Colours for every ringer', de: 'Farben für alle am Netz' },
	story: {
		en:
			'One of the ringers can’t tell red from green, and the season chart uses both. Redraw it with three colours from the Okabe–Ito palette, which stays apart under every common colour vision deficiency.\n\n' +
			'`months` holds the captures of each `strategy` in each `month`. Draw one line per strategy, `month` on x and `birds` on y: **long-distance** in orange `#E69F00`, **short-distance** in sky blue `#56B4E9`, **resident** in bluish green `#009E73`, with a legend.',
		de:
			'Eine der Beringerinnen kann Rot und Grün nicht unterscheiden, und das Saisondiagramm benutzt beide. Zeichne es neu mit drei Farben aus der Okabe-Ito-Palette, die bei jeder häufigen Farbsehschwäche unterscheidbar bleiben.\n\n' +
			'`months` enthält die Fänge jeder `strategy` in jedem `month`. Zeichne eine Linie je Strategie, `month` auf x und `birds` auf y: **long-distance** in Orange `#E69F00`, **short-distance** in Himmelblau `#56B4E9`, **resident** in Blaugrün `#009E73`, mit Legende.'
	},
	setup: `${setup}
birds["month"] = pd.to_datetime(birds["caught_at"]).dt.month
months = pd.crosstab(birds["month"], birds["strategy"]).stack().reset_index(name="birds")
colors = {"long-distance": "#E69F00", "short-distance": "#56B4E9", "resident": "#009E73"}`,
	start: 'alt.Chart(months).mark_line().encode(x="month:Q", y="birds:Q", color="strategy:N")',
	goals: [
		{
			id: 'lines',
			label: {
				en: 'One line per strategy (`birds` against `month`) with a legend in the three Okabe–Ito colours',
				de: 'Eine Linie je Strategie (`birds` gegen `month`) mit Legende in den drei Okabe-Ito-Farben'
			},
			colors: true,
			solutions: {
				altair:
					'alt.Chart(months).mark_line().encode(\n    x="month:Q",\n    y="birds:Q",\n    color=alt.Color("strategy:N", scale=alt.Scale(domain=list(colors), range=list(colors.values()))),\n)',
				seaborn: 'sns.lineplot(data=months, x="month", y="birds", hue="strategy", palette=colors)',
				matplotlib:
					'for strategy, d in months.groupby("strategy"):\n    plt.plot(d["month"], d["birds"], color=colors[strategy], label=strategy)\nplt.legend()',
				plotly: 'px.line(months, x="month", y="birds", color="strategy", color_discrete_map=colors)'
			}
		}
	],
	hints: [
		{
			en: 'The start code already draws the lines in Altair’s default colours. The colours belong to the colour channel’s scale.',
			de: 'Der Startcode zeichnet die Linien schon, in Altairs Standardfarben. Die Farben gehören zur Skala des Farbkanals.'
		},
		{
			en: '`alt.Color("strategy:N", scale=alt.Scale(domain=[…], range=[…]))` pairs each category in `domain` with the colour at the same place in `range`. `colors` in the setup holds both: `list(colors)` and `list(colors.values())`.',
			de: '`alt.Color("strategy:N", scale=alt.Scale(domain=[…], range=[…]))` ordnet jeder Kategorie in `domain` die Farbe an derselben Stelle in `range` zu. `colors` aus dem Setup enthält beides: `list(colors)` und `list(colors.values())`.'
		},
		{
			en: '`alt.Chart(months).mark_line().encode(x="month:Q", y="birds:Q", color=alt.Color("strategy:N", scale=alt.Scale(domain=list(colors), range=list(colors.values()))))`',
			de: '`alt.Chart(months).mark_line().encode(x="month:Q", y="birds:Q", color=alt.Color("strategy:N", scale=alt.Scale(domain=list(colors), range=list(colors.values()))))`'
		}
	],
	success: {
		en: 'Okabe and Ito picked their eight colours so that they stay apart under the common forms of colour blindness; orange, sky blue and bluish green need no red–green vision to tell apart. The chart says the same as before: the long-distance migrants peak in May and August, the short-distance migrants in April and October, and the residents stay low all season.',
		de: 'Okabe und Ito haben ihre acht Farben so gewählt, dass sie bei den häufigen Formen der Farbenblindheit unterscheidbar bleiben; Orange, Himmelblau und Blaugrün lassen sich ohne Rot-Grün-Sehen auseinanderhalten. Das Diagramm sagt dasselbe wie vorher: Die Langstreckenzieher haben ihre Spitzen im Mai und August, die Kurzstreckenzieher im April und Oktober, und die Standvögel bleiben die ganze Saison niedrig.'
	}
};

export default [netCalendar, okabeIto];
