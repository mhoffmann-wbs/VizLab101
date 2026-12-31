// Chapter 5 missions: matplotlib, the Figure and its Axes.
import type { Mission } from './types.ts';

const words: Mission = {
	id: 'matplotlib-words',
	chapter: 'matplotlib',
	library: 'matplotlib',
	title: { en: 'A chart with its words', de: 'Ein Diagramm mit seinen Worten' },
	story: {
		en:
			'The warden pins the season’s captures per month on the board in the common room. A bare chart there gets the same three questions every time: what is along the bottom, what is counted, and so what?\n\n' +
			'`per_month` has the captures (`birds`) of each `month`. Draw a bar per month, label the x axis `Month` and the y axis `Captures`, and give the chart a title that says what it shows. The title is yours to write; the check only wants one.',
		de:
			'Die Leiterin hängt die Fänge der Saison je Monat im Aufenthaltsraum ans Brett. Ein nacktes Diagramm bekommt dort jedes Mal dieselben drei Fragen: Was steht unten, was wird gezählt, und was folgt daraus?\n\n' +
			'`per_month` hat die Fänge (`birds`) jedes Monats (`month`). Zeichne einen Balken je Monat, beschrifte die x-Achse mit `Month` und die y-Achse mit `Captures` und gib dem Diagramm einen Titel, der sagt, was es zeigt. Den Titel schreibst du; die Prüfung will nur, dass es einen gibt.'
	},
	setup: `import pandas as pd

captures = pd.read_csv("captures.csv")
months = ["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"]
per_month = (
    pd.to_datetime(captures["caught_at"]).dt.strftime("%b")
    .value_counts().reindex(months)
    .rename_axis("month").reset_index(name="birds")
)`,
	start: 'fig, ax = plt.subplots()\nax.bar(per_month["month"], per_month["birds"])',
	goals: [
		{
			id: 'labelled',
			label: {
				en: 'A bar per month, the x axis labelled `Month`, the y axis `Captures`, and a title',
				de: 'Ein Balken je Monat, die x-Achse mit `Month` beschriftet, die y-Achse mit `Captures`, und ein Titel'
			},
			text: { x: 'same', y: 'same', title: 'set' },
			solutions: {
				matplotlib:
					'fig, ax = plt.subplots()\nax.bar(per_month["month"], per_month["birds"])\nax.set_xlabel("Month")\nax.set_ylabel("Captures")\nax.set_title("October brings the most birds")',
				seaborn:
					'ax = sns.barplot(data=per_month, x="month", y="birds")\nax.set(xlabel="Month", ylabel="Captures", title="October brings the most birds")',
				plotly:
					'px.bar(\n    per_month, x="month", y="birds",\n    labels={"month": "Month", "birds": "Captures"},\n    title="October brings the most birds",\n)',
				altair:
					'alt.Chart(per_month, title="October brings the most birds").mark_bar().encode(\n    x=alt.X("month:N", sort=None, title="Month"),\n    y=alt.Y("birds:Q", title="Captures"),\n)'
			}
		}
	],
	hints: [
		{
			en: 'Every text on a chart belongs to an artist on the Axes, and each has its own `set_…` method.',
			de: 'Jeder Text in einem Diagramm gehört zu einem Artist auf den Axes, und jeder hat seine eigene `set_…`-Methode.'
		},
		{
			en: '`ax.set_xlabel`, `ax.set_ylabel` and `ax.set_title` each take the text as a string.',
			de: '`ax.set_xlabel`, `ax.set_ylabel` und `ax.set_title` nehmen den Text jeweils als String.'
		},
		{
			en: 'After the start code: `ax.set_xlabel("Month")`, `ax.set_ylabel("Captures")` and `ax.set_title("October brings the most birds")`.',
			de: 'Nach dem Startcode: `ax.set_xlabel("Month")`, `ax.set_ylabel("Captures")` und `ax.set_title("October brings the most birds")`.'
		}
	],
	success: {
		en: 'Now the chart answers its three questions before anyone asks. A title that states the finding (October, 1,394 captures, almost a third of the season) does more work than one that only names the data (“Captures per month”): chapter 9 comes back to that.',
		de: 'Jetzt beantwortet das Diagramm seine drei Fragen, bevor jemand fragt. Ein Titel, der den Befund nennt (Oktober, 1.394 Fänge, fast ein Drittel der Saison), leistet mehr als einer, der nur die Daten benennt („Fänge je Monat“): Kapitel 9 kommt darauf zurück.'
	}
};

const fallAndFog: Mission = {
	id: 'matplotlib-fall-and-fog',
	chapter: 'matplotlib',
	library: 'matplotlib',
	title: { en: 'The fall and the fog', de: 'Der Fall und der Nebel' },
	story: {
		en:
			'On 14 October the nets were full from first light. The ringers blame the weather: a murky morning after two days of easterly wind brings migrants down onto the island. To see it, put the captures and the visibility on top of each other, on one shared date axis.\n\n' +
			'`days` has the captures per day (`date`, `birds`), `weather` the visibility per day (`date`, `visibility_km`) over the same season. Draw one Figure with two Axes, one above the other and sharing x: a line of `birds` per day in the top one, titled `birds`, and a line of `visibility_km` per day in the bottom one, titled `visibility_km`.',
		de:
			'Am 14. Oktober waren die Netze ab dem ersten Licht voll. Die Beringer machen das Wetter verantwortlich: Ein trüber Morgen nach zwei Tagen Ostwind holt Zugvögel auf die Insel herunter. Um das zu sehen, lege die Fänge und die Sicht übereinander, auf eine gemeinsame Datumsachse.\n\n' +
			'`days` hat die Fänge je Tag (`date`, `birds`), `weather` die Sicht je Tag (`date`, `visibility_km`) über dieselbe Saison. Zeichne eine Figure mit zwei Axes übereinander, die sich x teilen: oben eine Linie von `birds` je Tag mit dem Titel `birds`, unten eine Linie von `visibility_km` je Tag mit dem Titel `visibility_km`.'
	},
	setup: `import pandas as pd

captures = pd.read_csv("captures.csv")
weather = pd.read_csv("weather.csv", parse_dates=["date"])
weather = weather[weather["date"].between("2026-03-15", "2026-11-15")]
days = (
    pd.to_datetime(captures["caught_at"]).dt.normalize()
    .value_counts().sort_index()
    .rename_axis("date").reset_index(name="birds")
)`,
	start: 'fig, ax = plt.subplots()\nax.plot(days["date"], days["birds"])',
	goals: [
		{
			id: 'stacked',
			label: {
				en: 'Two Axes sharing x: `birds` per day on top, `visibility_km` per day below, each titled with its column',
				de: 'Zwei Axes mit gemeinsamem x: oben `birds` je Tag, unten `visibility_km` je Tag, jede mit ihrer Spalte als Titel'
			},
			solutions: {
				matplotlib:
					'fig, (top, bottom) = plt.subplots(2, 1, sharex=True)\ntop.plot(days["date"], days["birds"])\ntop.set_title("birds")\nbottom.plot(weather["date"], weather["visibility_km"])\nbottom.set_title("visibility_km")',
				seaborn:
					'fig, (top, bottom) = plt.subplots(2, 1, sharex=True)\nsns.lineplot(data=days, x="date", y="birds", ax=top)\ntop.set_title("birds")\nsns.lineplot(data=weather, x="date", y="visibility_km", ax=bottom)\nbottom.set_title("visibility_km")'
			}
		}
	],
	hints: [
		{
			en: '`plt.subplots(2, 1)` gives a Figure and two Axes in a column; `sharex=True` makes them share one x axis. This mission is about matplotlib’s Axes, so it checks matplotlib (and seaborn, which draws onto them).',
			de: '`plt.subplots(2, 1)` liefert eine Figure und zwei Axes in einer Spalte; `sharex=True` lässt sie eine x-Achse teilen. Diese Mission dreht sich um die Axes von matplotlib, also prüft sie matplotlib (und seaborn, das auf sie zeichnet).'
		},
		{
			en: 'Unpack the two Axes, `fig, (top, bottom) = plt.subplots(2, 1, sharex=True)`, then call `plot` and `set_title` on each.',
			de: 'Pack die zwei Axes aus, `fig, (top, bottom) = plt.subplots(2, 1, sharex=True)`, und ruf dann auf jeder `plot` und `set_title` auf.'
		},
		{
			en: '`top.plot(days["date"], days["birds"])`, `top.set_title("birds")`, `bottom.plot(weather["date"], weather["visibility_km"])`, `bottom.set_title("visibility_km")`.',
			de: '`top.plot(days["date"], days["birds"])`, `top.set_title("birds")`, `bottom.plot(weather["date"], weather["visibility_km"])`, `bottom.set_title("visibility_km")`.'
		}
	],
	success: {
		en: 'Straight above the spike of 286 birds sits the season’s lowest visibility, 3 km on 14 October; the next lowest days, at 4 km in March, April and May, brought no such crowd: they came on a westerly wind, which carries no migrants across from the continent. With `sharex=True` the two lines can’t drift apart: zoom or pan one Axes and the other follows. Chapter 8 asks the same question of the wind with numbers.',
		de: 'Genau über der Spitze von 286 Vögeln liegt die geringste Sicht der Saison, 3 km am 14. Oktober; die nächsttrüben Tage, mit 4 km im März, April und Mai, brachten keinen solchen Andrang: Sie kamen mit Westwind, der keine Zugvögel vom Festland herüberträgt. Mit `sharex=True` können die zwei Linien nicht auseinanderlaufen: Zoomst oder verschiebst du eine Axes, folgt die andere. Kapitel 8 stellt dieselbe Frage an den Wind, mit Zahlen.'
	}
};

export default [words, fallAndFog];
