// The Chart Doctor's cases in play order: broken charts from the observatory's drafts, each with its
// faults from faults.ts and the fix as a goal. doctor.test.ts runs every broken chart and every
// solution in .venv and pins every number the stories and success texts claim.
import type { DoctorCase } from './types.ts';

const habitatBars: DoctorCase = {
	id: 'habitat-bars',
	library: 'matplotlib',
	title: { en: 'The dune nets, hardly worth it?', de: 'Die Dünennetze, kaum der Mühe wert?' },
	story: {
		en:
			'A volunteer drew this chart for the annual report. Next to it the draft says: “The dune nets catch next to nothing. The garden nets catch dozens of times as many.” The warden wants to know whether the chart says that, or only seems to.\n\n' +
			'Run the code to see the chart. Then tick every fault you find.',
		de:
			'Ein Freiwilliger hat dieses Diagramm für den Jahresbericht gezeichnet. Daneben steht im Entwurf: „Die Dünennetze fangen so gut wie nichts. Die Gartennetze fangen ein Vielfaches davon.“ Die Leiterin will wissen, ob das Diagramm das sagt oder nur so aussieht.\n\n' +
			'Führ den Code aus, um das Diagramm zu sehen. Kreuz dann jeden Fehler an, den du findest.'
	},
	setup: `import pandas as pd

captures = pd.read_csv("captures.csv")
nets = pd.read_csv("nets.csv")
birds = captures.merge(nets, on="net_id")`,
	broken: `counts = birds.groupby("habitat").size()
fig, ax = plt.subplots()
ax.bar(counts.index, counts.values)
ax.set_ylim(350, 2150)
ax.set_title("Captures per habitat")`,
	faults: ['truncated-axis', 'unsorted'],
	fix: {
		id: 'fix',
		label: {
			en: 'A bar per habitat as tall as its captures, from zero, sorted from the most',
			de: 'Ein Balken je Lebensraum, so hoch wie seine Fänge, ab null, sortiert von den meisten an'
		},
		order: true,
		solutions: {
			matplotlib:
				'counts = birds["habitat"].value_counts()\nfig, ax = plt.subplots()\nax.bar(counts.index, counts.values)\nax.set_title("Captures per habitat")',
			seaborn:
				'sns.countplot(data=birds, x="habitat", order=birds["habitat"].value_counts().index)',
			plotly: 'counts = birds["habitat"].value_counts()\npx.bar(x=counts.index, y=counts.values)',
			altair: 'alt.Chart(birds).mark_bar().encode(x=alt.X("habitat:N", sort="-y"), y="count()")'
		}
	},
	hints: [
		{
			en: 'Two lines do the damage: `set_ylim` cuts the axis, and `groupby` sorts the habitats A–Z.',
			de: 'Zwei Zeilen richten den Schaden an: `set_ylim` schneidet die Achse ab, und `groupby` sortiert die Lebensräume von A bis Z.'
		},
		{
			en: 'Delete `ax.set_ylim(350, 2150)`: matplotlib starts bars at zero by itself. `value_counts()` counts and sorts from the most in one go.',
			de: 'Lösch `ax.set_ylim(350, 2150)`: matplotlib lässt Balken von selbst bei null beginnen. `value_counts()` zählt und sortiert in einem Schritt von den meisten an.'
		},
		{
			en: '`counts = birds["habitat"].value_counts()`, then `ax.bar(counts.index, counts.values)` without the `set_ylim` line.',
			de: '`counts = birds["habitat"].value_counts()`, danach `ax.bar(counts.index, counts.values)` ohne die Zeile mit `set_ylim`.'
		}
	],
	success: {
		en: 'From zero, the garden nets’ 2,051 captures are 5.2 times the dune nets’ 394. The cut axis drew them 39 times as tall: 1,701 against 44 above the line at 350. Sorted, the order reads at a glance: garden, scrub, reed, dune, with scrub and reed almost level (1,060 and 994). The dune nets catch the fewest, but far from next to nothing.',
		de: 'Ab null sind die 2.051 Fänge der Gartennetze das 5,2-Fache der 394 der Dünennetze. Die abgeschnittene Achse hat sie 39-mal so hoch gezeichnet: 1.701 gegen 44 über der Linie bei 350. Sortiert liest sich die Reihenfolge auf einen Blick: Garten, Gebüsch, Schilf, Düne, Gebüsch und Schilf fast gleichauf (1.060 und 994). Die Dünennetze fangen am wenigsten, aber längst nicht so gut wie nichts.'
	}
};

const seasonTwin: DoctorCase = {
	id: 'season-twin',
	library: 'matplotlib',
	title: { en: 'Birds follow the warmth', de: 'Die Vögel folgen der Wärme' },
	story: {
		en:
			'A poster for the open day puts the captures per month and the mean temperature per month on one chart, each line on its own y axis. Its title says the birds follow the warmth.\n\n' +
			'Run the code to see the chart. Then tick every fault you find.',
		de:
			'Ein Plakat für den Tag der offenen Tür zeigt die Fänge pro Monat und die mittlere Temperatur pro Monat in einem Diagramm, jede Linie auf ihrer eigenen y-Achse. Der Titel sagt, die Vögel folgen der Wärme.\n\n' +
			'Führ den Code aus, um das Diagramm zu sehen. Kreuz dann jeden Fehler an, den du findest.'
	},
	setup: `import pandas as pd

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
weather = pd.read_csv("weather.csv", parse_dates=["date"])
monthly = pd.DataFrame({
    "captures": captures.groupby(captures["caught_at"].dt.month).size(),
    "temp_c": weather.groupby(weather["date"].dt.month)["temp_c"].mean(),
}).loc[3:11]`,
	broken: `fig, ax = plt.subplots()
ax.plot(monthly.index, monthly["captures"])
ax.twinx().plot(monthly.index, monthly["temp_c"], color="C1")
ax.set_title("Birds follow the warmth")`,
	faults: ['dual-axis'],
	fix: {
		id: 'fix',
		label: {
			en: 'Captures and temperature per month in two panels, one above the other, on the same x axis',
			de: 'Fänge und Temperatur pro Monat in zwei Feldern übereinander, auf derselben x-Achse'
		},
		solutions: {
			matplotlib:
				'fig, (top, bottom) = plt.subplots(2, 1, sharex=True)\ntop.plot(monthly.index, monthly["captures"])\nbottom.plot(monthly.index, monthly["temp_c"])',
			seaborn:
				'fig, (top, bottom) = plt.subplots(2, 1, sharex=True)\nsns.lineplot(x=monthly.index, y=monthly["captures"], ax=top)\nsns.lineplot(x=monthly.index, y=monthly["temp_c"], ax=bottom)'
		}
	},
	hints: [
		{
			en: '`ax.twinx()` makes the second y axis. Two panels with `sharex=True` give each line its own axis without laying one over the other.',
			de: '`ax.twinx()` erzeugt die zweite y-Achse. Zwei Felder mit `sharex=True` geben jeder Linie ihre eigene Achse, ohne die eine über die andere zu legen.'
		},
		{
			en: '`fig, (top, bottom) = plt.subplots(2, 1, sharex=True)` gives you two Axes. Draw one line on each.',
			de: '`fig, (top, bottom) = plt.subplots(2, 1, sharex=True)` gibt dir zwei Axes. Zeichne auf jede eine Linie.'
		},
		{
			en: '`top.plot(monthly.index, monthly["captures"])` and `bottom.plot(monthly.index, monthly["temp_c"])`.',
			de: '`top.plot(monthly.index, monthly["captures"])` und `bottom.plot(monthly.index, monthly["temp_c"])`.'
		}
	],
	success: {
		en: 'One above the other, the two lines stop agreeing. The temperature peaks in July (15.3 °C), the captures in October (1,394), when it is already cooling; June, at 12.4 °C warmer than October (11.3 °C), brings the fewest birds (94). Across the nine months the correlation is 0.25. On twin axes each line was fitted to its own scale, so they seemed to climb together: the birds follow the migration calendar, not the warmth.',
		de: 'Übereinander stimmen die beiden Linien nicht mehr überein. Die Temperatur erreicht ihren Gipfel im Juli (15,3 °C), die Fänge im Oktober (1.394), wenn es schon abkühlt; der Juni, mit 12,4 °C wärmer als der Oktober (11,3 °C), bringt die wenigsten Vögel (94). Über die neun Monate beträgt die Korrelation 0,25. Auf zwei y-Achsen war jede Linie an ihre eigene Skala angepasst, darum schienen sie gemeinsam zu steigen: Die Vögel folgen dem Zugkalender, nicht der Wärme.'
	}
};

const MONTHS = `["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"]`;

const hoursJet: DoctorCase = {
	id: 'hours-jet',
	library: 'seaborn',
	title: { en: 'A wall at eight o’clock', de: 'Eine Wand um acht Uhr' },
	story: {
		en:
			'When should the nets go up? The ringing team counted the captures per hour of the day (rows) and month (columns). A volunteer drew the table as a heat map in “nice bright colours”, and now everyone sees a sharp yellow edge through the mornings.\n\n' +
			'Run the code to see the chart. Then tick every fault you find.',
		de:
			'Wann sollen die Netze hochgehen? Das Beringungsteam hat die Fänge pro Stunde des Tages (Zeilen) und Monat (Spalten) gezählt. Eine Freiwillige hat die Tabelle als Heatmap in „schönen kräftigen Farben“ gezeichnet, und jetzt sehen alle eine scharfe gelbe Kante durch die Morgenstunden.\n\n' +
			'Führ den Code aus, um das Diagramm zu sehen. Kreuz dann jeden Fehler an, den du findest.'
	},
	setup: `import pandas as pd

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
months = ${MONTHS}
captures["month"] = pd.Categorical(
    captures["caught_at"].dt.strftime("%b"), categories=months, ordered=True
)
captures["hour"] = captures["caught_at"].dt.strftime("%H")  # "02" to "16": categories
grid = pd.crosstab(captures["hour"], captures["month"])`,
	broken: 'sns.heatmap(grid, cmap="jet")',
	faults: ['rainbow'],
	fix: {
		id: 'fix',
		label: {
			en: 'The same heat map of `grid` in the sequential palette viridis, with a colour bar',
			de: 'Dieselbe Heatmap von `grid` in der sequenziellen Palette viridis, mit Farbskala'
		},
		colors: true,
		solutions: {
			seaborn: 'sns.heatmap(grid, cmap="viridis")',
			plotly: 'px.imshow(grid, color_continuous_scale="viridis")',
			altair:
				'cells = grid.stack().reset_index(name="captures")\nalt.Chart(cells).mark_rect().encode(\n    x=alt.X("month:O", sort=months), y="hour:O", color=alt.Color("captures:Q", scale=alt.Scale(scheme="viridis"))\n)'
		}
	},
	hints: [
		{
			en: 'The palette is the only thing wrong. Which colour stands for more, yellow or red?',
			de: 'Nur die Palette ist falsch. Welche Farbe steht für mehr, Gelb oder Rot?'
		},
		{
			en: 'A sequential palette runs from dark to light in one direction, so more always looks like more: `cmap="viridis"`.',
			de: 'Eine sequenzielle Palette läuft in einer Richtung von dunkel nach hell, sodass mehr immer nach mehr aussieht: `cmap="viridis"`.'
		},
		{ en: '`sns.heatmap(grid, cmap="viridis")`', de: '`sns.heatmap(grid, cmap="viridis")`' }
	],
	success: {
		en: 'In viridis, the yellow edge is gone: jet is brightest in its yellow and cyan, so a middle value jumped out and the highest, in dark red, sank back. Now the brightest cells are the busiest: October’s mornings, with 331 birds between 7 and 8 o’clock. The pattern is a gradient, not a wall: captures build from 3 o’clock, peak at 7 (712 birds over the season) and fade through the afternoon.',
		de: 'In viridis ist die gelbe Kante weg: jet ist in Gelb und Cyan am hellsten, darum sprang ein mittlerer Wert heraus, und der höchste, in Dunkelrot, trat zurück. Jetzt sind die hellsten Zellen die vollsten: die Oktobermorgen, mit 331 Vögeln zwischen 7 und 8 Uhr. Das Muster ist ein Verlauf, keine Wand: Die Fänge steigen ab 3 Uhr, erreichen um 7 ihren Gipfel (712 Vögel über die Saison) und klingen über den Nachmittag ab.'
	}
};

const RATE = 'hours = effort.groupby("net_id")["net_hours"].sum()\n';

const bestNetPie: DoctorCase = {
	id: 'best-net-pie',
	library: 'plotly',
	title: { en: 'Our best net', de: 'Unser bestes Netz' },
	story: {
		en:
			'One net has to move to make room for a new path. The station’s newsletter argues for keeping N01 with this chart: “N01 is our best net.” The twelve nets were not open equally long, though: `effort` holds the hours each net was up on each day.\n\n' +
			'Run the code to see the chart. Then tick every fault you find.',
		de:
			'Ein Netz muss für einen neuen Weg weichen. Der Newsletter der Station plädiert mit diesem Diagramm dafür, N01 zu behalten: „N01 ist unser bestes Netz.“ Die zwölf Netze standen aber nicht gleich lange offen: `effort` enthält die Stunden, die jedes Netz an jedem Tag aufgespannt war.\n\n' +
			'Führ den Code aus, um das Diagramm zu sehen. Kreuz dann jeden Fehler an, den du findest.'
	},
	setup: `import pandas as pd

captures = pd.read_csv("captures.csv")
effort = pd.read_csv("effort.csv")`,
	broken: `counts = captures["net_id"].value_counts()
px.pie(names=counts.index, values=counts.values, title="N01 is our best net")`,
	faults: ['pie', 'raw-counts'],
	fix: {
		id: 'fix',
		label: {
			en: 'A bar per net as tall as its captures per 100 net-hours, sorted from the highest',
			de: 'Ein Balken je Netz, so hoch wie seine Fänge je 100 Netzstunden, sortiert vom höchsten an'
		},
		order: true,
		solutions: {
			plotly: `${RATE}rate = (100 * captures["net_id"].value_counts() / hours).sort_values(ascending=False)\npx.bar(x=rate.index, y=rate.values, title="Captures per 100 net-hours")`,
			matplotlib: `${RATE}rate = (100 * captures["net_id"].value_counts() / hours).sort_values(ascending=False)\nplt.bar(rate.index, rate.values)`,
			seaborn: `${RATE}rate = (100 * captures["net_id"].value_counts() / hours).sort_values(ascending=False)\nsns.barplot(x=rate.index, y=rate.values)`,
			altair: `${RATE}rate = (100 * captures["net_id"].value_counts() / hours).rename_axis("net_id").reset_index(name="rate")\nalt.Chart(rate).mark_bar().encode(x=alt.X("net_id:N", sort="-y"), y="rate:Q")`
		}
	},
	hints: [
		{
			en: 'Two things: the mark (can you rank twelve wedges?) and the measure (what does a count grow with?).',
			de: 'Zwei Dinge: die Marke (kannst du zwölf Tortenstücke ordnen?) und das Maß (womit wächst eine Zählung?).'
		},
		{
			en: 'The hours per net are `effort.groupby("net_id")["net_hours"].sum()`. Dividing two Series lines them up by net first.',
			de: 'Die Stunden je Netz sind `effort.groupby("net_id")["net_hours"].sum()`. Teilst du zwei Series, richtet pandas sie zuerst nach Netz aus.'
		},
		{
			en: '`rate = (100 * captures["net_id"].value_counts() / hours).sort_values(ascending=False)`, then `px.bar(x=rate.index, y=rate.values)`.',
			de: '`rate = (100 * captures["net_id"].value_counts() / hours).sort_values(ascending=False)`, danach `px.bar(x=rate.index, y=rate.values)`.'
		}
	],
	success: {
		en: 'N01 caught the most birds, 851, because it stood open longest: 2,310 hours. Per 100 net-hours the reed net N08 leads with 61.5 in 760 hours, and N01 comes third. The pie could show neither: its twelve wedges run from 19 % down to 3 %, and no one can rank the middle ones by angle. Keep the net that catches most per hour, and say per what.',
		de: 'N01 hat die meisten Vögel gefangen, 851, weil es am längsten offen stand: 2.310 Stunden. Je 100 Netzstunden führt das Schilfnetz N08 mit 61,5 in 760 Stunden, und N01 kommt auf Platz drei. Die Torte konnte beides nicht zeigen: Ihre zwölf Stücke reichen von 19 % bis 3 %, und niemand kann die mittleren nach ihrem Winkel ordnen. Behalte das Netz, das pro Stunde am meisten fängt, und sag, pro was.'
	}
};

const wingMassBlob: DoctorCase = {
	id: 'wing-mass-blob',
	library: 'seaborn',
	title: { en: 'A blob with a legend', de: 'Ein Klecks mit Legende' },
	story: {
		en:
			'To show how wing length and body mass go together, a volunteer plotted every capture of the season, one point each, coloured by species. The legend is longer than the chart is tall, and the middle is one solid patch.\n\n' +
			'Run the code to see the chart. Then tick every fault you find.',
		de:
			'Um zu zeigen, wie Flügellänge und Körpermasse zusammenhängen, hat ein Freiwilliger jeden Fang der Saison gezeichnet, einen Punkt pro Fang, eingefärbt nach Art. Die Legende ist länger, als das Diagramm hoch ist, und die Mitte ist ein einziger dichter Fleck.\n\n' +
			'Führ den Code aus, um das Diagramm zu sehen. Kreuz dann jeden Fehler an, den du findest.'
	},
	setup: `import pandas as pd

captures = pd.read_csv("captures.csv")`,
	broken: 'sns.scatterplot(data=captures, x="wing_mm", y="mass_g", hue="species")',
	faults: ['overplotting', 'too-many-colours'],
	fix: {
		id: 'fix',
		label: {
			en: 'Every capture as a point, `wing_mm` against `mass_g`, see-through (opacity 0.5 or less), in at most eight colours',
			de: 'Jeder Fang als Punkt, `wing_mm` gegen `mass_g`, durchscheinend (Deckkraft 0,5 oder weniger), in höchstens acht Farben'
		},
		solutions: {
			seaborn: 'sns.scatterplot(data=captures, x="wing_mm", y="mass_g", alpha=0.2)',
			matplotlib: 'plt.scatter(captures["wing_mm"], captures["mass_g"], alpha=0.2)',
			plotly: 'px.scatter(captures, x="wing_mm", y="mass_g", opacity=0.2)',
			altair: 'alt.Chart(captures).mark_point(opacity=0.2).encode(x="wing_mm:Q", y="mass_g:Q")'
		}
	},
	hints: [
		{
			en: 'Two things: how many colours can you match to a legend, and what does a solid dot on top of a hundred others show?',
			de: 'Zwei Dinge: Wie viele Farben kannst du einer Legende zuordnen, und was zeigt ein deckender Punkt über hundert anderen?'
		},
		{
			en: 'Drop `hue="species"`, or colour by something with few values. `alpha=` makes the points see-through, so piles look darker.',
			de: 'Lass `hue="species"` weg, oder färbe nach etwas mit wenigen Werten. `alpha=` macht die Punkte durchscheinend, sodass Stapel dunkler wirken.'
		},
		{
			en: '`sns.scatterplot(data=captures, x="wing_mm", y="mass_g", alpha=0.2)`',
			de: '`sns.scatterplot(data=captures, x="wing_mm", y="mass_g", alpha=0.2)`'
		}
	],
	success: {
		en: 'See-through, the blob falls apart into dense clusters: where many birds of one size were caught, the dots pile up dark, and the single birds out at the edge fade. Twenty-five colours couldn’t be told apart, and seaborn’s palette repeats after ten, so the same colour stood for different species. If the species matter, give the question a few groups (strategy has three) or a panel each.',
		de: 'Durchscheinend zerfällt der Klecks in dichte Gruppen: Wo viele Vögel einer Größe gefangen wurden, stapeln sich die Punkte dunkel, und einzelne Vögel am Rand verblassen. Fünfundzwanzig Farben ließen sich nicht unterscheiden, und seaborns Palette wiederholt sich nach zehn, also stand dieselbe Farbe für verschiedene Arten. Wenn es um die Arten geht, gib der Frage wenige Gruppen (die Zugstrategie hat drei) oder jeder ein eigenes Feld.'
	}
};

const fallHeadline: DoctorCase = {
	id: 'fall-headline',
	library: 'matplotlib',
	title: { en: 'Captures down 96 %', de: 'Fänge um 96 % gesunken' },
	story: {
		en:
			'A local paper asked for a chart about the season and got this one from a trainee, with the headline “Bird numbers crash on Skerryholm”. `weekly` holds the captures per week, 7 days from 15 March, for the whole season.\n\n' +
			'Run the code to see the chart. Then tick every fault you find.',
		de:
			'Eine Lokalzeitung hat um ein Diagramm zur Saison gebeten und von einem Praktikanten dieses bekommen, mit der Schlagzeile „Vogelzahlen auf Skerryholm brechen ein“. `weekly` enthält die Fänge pro Woche, je 7 Tage ab dem 15. März, für die ganze Saison.\n\n' +
			'Führ den Code aus, um das Diagramm zu sehen. Kreuz dann jeden Fehler an, den du findest.'
	},
	setup: `import pandas as pd

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
weekly = captures.resample("7D", on="caught_at").size().iloc[:-1]  # 35 weeks from 15 March`,
	broken: `window = weekly.loc["2026-10-11":"2026-11-08"]
fig, ax = plt.subplots()
ax.plot(window.index, window.values, marker="o")
ax.set_title("Captures down 96 %")`,
	faults: ['cherry-picked'],
	fix: {
		id: 'fix',
		label: {
			en: 'Every week of the season as one line',
			de: 'Jede Woche der Saison als eine Linie'
		},
		solutions: {
			matplotlib: 'plt.plot(weekly.index, weekly.values)',
			seaborn: 'sns.lineplot(x=weekly.index, y=weekly.values)',
			plotly: 'px.line(x=weekly.index, y=weekly.values)'
		}
	},
	hints: [
		{
			en: 'Which weeks does the chart leave out, and what happened in them?',
			de: 'Welche Wochen lässt das Diagramm weg, und was ist in ihnen passiert?'
		},
		{
			en: '`weekly` already has every week. The line `window = …` is where the story gets picked.',
			de: '`weekly` enthält schon jede Woche. In der Zeile `window = …` wird die Geschichte ausgesucht.'
		},
		{
			en: '`plt.plot(weekly.index, weekly.values)`',
			de: '`plt.plot(weekly.index, weekly.values)`'
		}
	],
	success: {
		en: 'The −96 % is real, 655 birds in the week of 11 October and 25 four weeks later, and it is the end of the autumn migration, not a crash. Before it the weeks rose from 11 (5 July) to that peak, and spring fell just as steeply from 163 (10 May) to 9 (28 June). A fair chart shows the whole season and, if it must, shades the weeks the headline talks about.',
		de: 'Die −96 % stimmen, 655 Vögel in der Woche ab dem 11. Oktober und 25 vier Wochen später, und sie sind das Ende des Herbstzugs, kein Einbruch. Davor stiegen die Wochen von 11 (5. Juli) auf diesen Gipfel, und der Frühling fiel genauso steil von 163 (10. Mai) auf 9 (28. Juni). Ein faires Diagramm zeigt die ganze Saison und schattiert, wenn nötig, die Wochen, von denen die Schlagzeile spricht.'
	}
};

export const cases: DoctorCase[] = [
	habitatBars,
	seasonTwin,
	hoursJet,
	bestNetPie,
	wingMassBlob,
	fallHeadline
];

export const getCase = (id: string) => cases.find((c) => c.id === id);
