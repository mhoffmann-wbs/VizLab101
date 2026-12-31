// Chapter 7 missions: interactive charts with plotly and Altair. The checks read the chart’s
// structure; hover, zoom and legend clicks are for you to use, not checked.
import type { Mission } from './types.ts';

const strategySetup = `import pandas as pd

species = pd.read_csv("species.csv")
captures = pd.read_csv("captures.csv").merge(
    species[["code", "strategy"]], left_on="species", right_on="code"
)`;

const everyCapture: Mission = {
	id: 'interactive-every-capture',
	chapter: 'interactive',
	library: 'plotly',
	title: { en: 'Every capture, hover for the name', de: 'Jeder Fang, der Name beim Darüberfahren' },
	story: {
		en:
			'4,499 captures in one scatter plot of mass against wing, too many dots to label and too few to ignore. On paper, a dot far from the rest is a mystery; on screen, you hover over it and it tells you who it is.\n\n' +
			'Draw `mass_g` against `wing_mm` for every capture, coloured by migration `strategy`, with the species code in the hover label. Then split it into one panel per `age`. Hover over the dots that sit apart from the crowd.',
		de:
			'4.499 Fänge in einem Streudiagramm von Masse gegen Flügel, zu viele Punkte zum Beschriften und zu wenige zum Übersehen. Auf Papier ist ein Punkt weit weg von den anderen ein Rätsel; am Bildschirm fährst du darüber, und er sagt dir, wer er ist.\n\n' +
			'Zeichne `mass_g` gegen `wing_mm` für jeden Fang, nach Zugstrategie (`strategy`) gefärbt, mit dem Artcode im Hover-Label. Teile es dann in ein Feld je Alter (`age`) auf. Fahr über die Punkte, die abseits der Menge liegen.'
	},
	setup: strategySetup,
	start: 'px.scatter(captures, x="wing_mm", y="mass_g")',
	goals: [
		{
			id: 'strategy',
			label: {
				en: '`mass_g` against `wing_mm` for every capture, a colour per strategy',
				de: '`mass_g` gegen `wing_mm` für jeden Fang, eine Farbe je Strategie'
			},
			solutions: {
				plotly:
					'px.scatter(captures, x="wing_mm", y="mass_g", color="strategy", hover_name="species")',
				seaborn: 'sns.scatterplot(data=captures, x="wing_mm", y="mass_g", hue="strategy")',
				matplotlib:
					'for strategy, d in captures.groupby("strategy"):\n    plt.scatter(d["wing_mm"], d["mass_g"], label=strategy)\nplt.legend()',
				altair:
					'alt.Chart(captures).mark_point().encode(\n    x="wing_mm:Q", y="mass_g:Q", color="strategy:N", tooltip=["species", "mass_g", "wing_mm"]\n)'
			}
		},
		{
			id: 'ages',
			label: {
				en: 'The same, in one panel per age class',
				de: 'Dasselbe, in einem Feld je Altersklasse'
			},
			solutions: {
				plotly:
					'px.scatter(\n    captures, x="wing_mm", y="mass_g", color="strategy", facet_col="age", hover_name="species"\n)',
				seaborn: 'sns.relplot(data=captures, x="wing_mm", y="mass_g", hue="strategy", col="age")',
				altair:
					'alt.Chart(captures).mark_point().encode(\n    x="wing_mm:Q", y="mass_g:Q", color="strategy:N", column="age:N",\n    tooltip=["species", "mass_g", "wing_mm"],\n)'
			}
		}
	],
	hints: [
		{
			en: '`px.scatter` takes `color=` for the groups and `hover_name=` for the bold line at the top of the hover label.',
			de: '`px.scatter` nimmt `color=` für die Gruppen und `hover_name=` für die fette Zeile oben im Hover-Label.'
		},
		{
			en: 'A panel per value of a column is `facet_col=` in plotly express.',
			de: 'Ein Feld je Wert einer Spalte ist in plotly express `facet_col=`.'
		},
		{
			en: '`px.scatter(captures, x="wing_mm", y="mass_g", color="strategy", hover_name="species")`, then the same with `facet_col="age"`.',
			de: '`px.scatter(captures, x="wing_mm", y="mass_g", color="strategy", hover_name="species")`, danach dasselbe mit `facet_col="age"`.'
		}
	],
	success: {
		en: 'Hover over the dots that float above the small birds on the left: a robin of 192 g, a reed warbler of 131 g, a lesser whitethroat of 126 g and a yellow-browed warbler of 63 g, a bird that otherwise never reaches 9 g. Each is a mass typed without its decimal point. Low on the far left a willow warbler with a wing of 8.2 mm and a mass of 63 g: wing and mass swapped. In print you would have had to label them all or look each one up; here the chart tells you on demand. Chapter 8 hunts all of them down.',
		de: 'Fahr über die Punkte, die links über den kleinen Vögeln schweben: ein Rotkehlchen mit 192 g, ein Teichrohrsänger mit 131 g, eine Klappergrasmücke mit 126 g und ein Gelbbrauen-Laubsänger mit 63 g, ein Vogel, der sonst nie 9 g erreicht. Jede dieser Massen wurde ohne ihren Dezimalpunkt eingetippt. Ganz links unten ein Fitis mit 8,2 mm Flügel und 63 g Masse: Flügel und Masse vertauscht. Gedruckt hättest du sie alle beschriften oder einzeln nachschlagen müssen; hier sagt dir das Diagramm es auf Nachfrage. Kapitel 8 spürt sie alle auf.'
	}
};

const seasonByDay: Mission = {
	id: 'interactive-season-by-day',
	chapter: 'interactive',
	library: 'altair',
	title: { en: 'The season, day by day', de: 'Die Saison, Tag für Tag' },
	story: {
		en:
			'238 days with birds in the nets, one number each. As a static line the season is one spike in October and a long low fringe; with zoom and a tooltip you can read any day off it.\n\n' +
			'`days` has the captures per day (`date`, `birds`), `by_strategy` the same per migration strategy (`date`, `strategy`, `birds`). Draw the captures per day as a line, with a tooltip and zoom (`.interactive()`). Then draw one line per strategy.',
		de:
			'238 Tage mit Vögeln in den Netzen, je eine Zahl. Als statische Linie ist die Saison eine Spitze im Oktober und ein langer, flacher Saum; mit Zoom und Tooltip liest du jeden Tag ab.\n\n' +
			'`days` hat die Fänge je Tag (`date`, `birds`), `by_strategy` dasselbe je Zugstrategie (`date`, `strategy`, `birds`). Zeichne die Fänge je Tag als Linie, mit Tooltip und Zoom (`.interactive()`). Zeichne dann eine Linie je Strategie.'
	},
	setup: `${strategySetup}
captures["date"] = pd.to_datetime(captures["caught_at"]).dt.normalize()
days = captures.groupby("date").size().reset_index(name="birds")
by_strategy = captures.groupby(["date", "strategy"]).size().reset_index(name="birds")`,
	start: 'alt.Chart(days).mark_bar().encode(x="date:T", y="birds:Q")',
	goals: [
		{
			id: 'total',
			label: {
				en: 'A line of `birds` per day, dates on the x axis',
				de: 'Eine Linie von `birds` je Tag, die Daten auf der x-Achse'
			},
			solutions: {
				altair:
					'alt.Chart(days).mark_line().encode(\n    x="date:T", y="birds:Q", tooltip=["date:T", "birds:Q"]\n).interactive()',
				plotly: 'px.line(days, x="date", y="birds")',
				seaborn: 'sns.lineplot(data=days, x="date", y="birds")',
				matplotlib: 'plt.plot(days["date"], days["birds"])'
			}
		},
		{
			id: 'strategies',
			label: {
				en: 'One line of `birds` per day for each strategy, with a legend',
				de: 'Eine Linie von `birds` je Tag für jede Strategie, mit Legende'
			},
			solutions: {
				altair:
					'alt.Chart(by_strategy).mark_line().encode(\n    x="date:T", y="birds:Q", color="strategy:N",\n    tooltip=["date:T", "strategy:N", "birds:Q"],\n).interactive()',
				plotly: 'px.line(by_strategy, x="date", y="birds", color="strategy")',
				seaborn: 'sns.lineplot(data=by_strategy, x="date", y="birds", hue="strategy")',
				matplotlib:
					'for strategy, d in by_strategy.groupby("strategy"):\n    plt.plot(d["date"], d["birds"], label=strategy)\nplt.legend()'
			}
		}
	],
	hints: [
		{
			en: 'The start code draws bars. A line is another mark: `mark_line()`. `tooltip=` is an encoding like `x` and `y`.',
			de: 'Der Startcode zeichnet Balken. Eine Linie ist eine andere Marke: `mark_line()`. `tooltip=` ist ein Encoding wie `x` und `y`.'
		},
		{
			en: '`.interactive()` at the end of a chart binds zoom (wheel) and pan (drag) to its scales. For a line per strategy, take `by_strategy` and put `strategy` on `color`.',
			de: '`.interactive()` am Ende eines Diagramms bindet Zoom (Mausrad) und Verschieben (Ziehen) an seine Skalen. Für eine Linie je Strategie nimm `by_strategy` und lege `strategy` auf `color`.'
		},
		{
			en: '`alt.Chart(days).mark_line().encode(x="date:T", y="birds:Q", tooltip=["date:T", "birds:Q"]).interactive()`, then the same on `by_strategy` with `color="strategy:N"`.',
			de: '`alt.Chart(days).mark_line().encode(x="date:T", y="birds:Q", tooltip=["date:T", "birds:Q"]).interactive()`, danach dasselbe auf `by_strategy` mit `color="strategy:N"`.'
		}
	],
	success: {
		en: 'The spike is 14 October, 286 birds, and 278 of them short-distance migrants: the long-distance migrants peak at 39 on 4 September, the residents never pass 8 a day. Zoom into the bottom of the chart and the residents’ line, flat at full height, turns into a season of its own. A line per strategy also shows what the total hides: the long-distance migrants have nearly gone by October (39 birds in October and November together), just as the short-distance migrants arrive in force.',
		de: 'Die Spitze ist der 14. Oktober, 286 Vögel, und 278 davon Kurzstreckenzieher: Die Langstreckenzieher erreichen ihren Höchststand mit 39 am 4. September, die Standvögel kommen nie über 8 am Tag. Zoom in den unteren Rand des Diagramms, und die Linie der Standvögel, in voller Höhe flach, wird zu einer eigenen Saison. Eine Linie je Strategie zeigt auch, was die Summe verdeckt: Die Langstreckenzieher sind im Oktober fast fort (39 Vögel in Oktober und November zusammen), gerade als die Kurzstreckenzieher in Massen kommen.'
	}
};

export default [everyCapture, seasonByDay];
