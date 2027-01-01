// Chapter 9 missions: from chart to story.
import type { Mission } from './types.ts';

const panelsByHabitat: Mission = {
	id: 'story-panels-by-habitat',
	chapter: 'story',
	library: 'plotly',
	title: { en: 'Untangle the twelve nets', de: 'Entwirr die zwölf Netze' },
	story: {
		en:
			'The warden wants to see how each net’s season ran. `monthly` has the captures (`birds`) of every net (`net_id`) in every month, with the net’s `habitat`.\n\n' +
			'First draw what most people draw: a line per net, captures per month, all twelve in one chart. Then split the tangle: a panel per habitat, with a line for each of its nets.',
		de:
			'Die Leiterin will sehen, wie die Saison jedes Netzes verlaufen ist. `monthly` hat die Fänge (`birds`) jedes Netzes (`net_id`) in jedem Monat, mit dem Lebensraum des Netzes (`habitat`).\n\n' +
			'Zeichne zuerst, was die meisten zeichnen: eine Linie je Netz, Fänge pro Monat, alle zwölf in einem Diagramm. Entwirr dann das Knäuel: ein Feld je Lebensraum, mit einer Linie für jedes seiner Netze.'
	},
	setup: `import pandas as pd

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
nets = pd.read_csv("nets.csv")
monthly = (
    captures.merge(nets, on="net_id")
    .assign(month=lambda d: d["caught_at"].dt.month)
    .groupby(["habitat", "net_id", "month"]).size()
    .reset_index(name="birds")
)`,
	start: 'monthly.head(12)',
	goals: [
		{
			id: 'tangle',
			label: {
				en: 'A line per net, captures (`birds`) per month, all twelve in one chart',
				de: 'Eine Linie je Netz, Fänge (`birds`) pro Monat, alle zwölf in einem Diagramm'
			},
			solutions: {
				plotly: 'px.line(monthly, x="month", y="birds", color="net_id")',
				seaborn: 'sns.lineplot(data=monthly, x="month", y="birds", hue="net_id")',
				matplotlib:
					'for net, d in monthly.groupby("net_id"):\n    plt.plot(d["month"], d["birds"], label=net)\nplt.legend()',
				altair: 'alt.Chart(monthly).mark_line().encode(x="month:Q", y="birds:Q", color="net_id:N")'
			}
		},
		{
			id: 'panels',
			label: {
				en: 'A panel per habitat, in each a line per net, captures per month',
				de: 'Ein Feld je Lebensraum, in jedem eine Linie je Netz, Fänge pro Monat'
			},
			solutions: {
				plotly:
					'px.line(monthly, x="month", y="birds", color="net_id", facet_col="habitat", facet_col_wrap=2)',
				seaborn:
					'sns.relplot(data=monthly, x="month", y="birds", hue="net_id", col="habitat", col_wrap=2, kind="line")',
				matplotlib:
					'fig, axes = plt.subplots(2, 2, sharex=True, sharey=True)\nfor ax, (habitat, d) in zip(axes.flat, monthly.groupby("habitat")):\n    for net, n in d.groupby("net_id"):\n        ax.plot(n["month"], n["birds"], label=net)\n    ax.set_title(habitat)\nfig.legend()',
				altair:
					'alt.Chart(monthly).mark_line().encode(\n    x="month:Q", y="birds:Q", color="net_id:N"\n).facet("habitat:N", columns=2)'
			}
		}
	],
	hints: [
		{
			en: 'In plotly express, `color=` draws a line per value of a column, and `facet_col=` a panel per value of another.',
			de: 'In plotly express zeichnet `color=` eine Linie je Wert einer Spalte und `facet_col=` ein Feld je Wert einer anderen.'
		},
		{
			en: 'The tangle: `px.line(monthly, x="month", y="birds", color="net_id")`. For the panels, add `facet_col="habitat"`; `facet_col_wrap=2` puts them in two rows.',
			de: 'Das Knäuel: `px.line(monthly, x="month", y="birds", color="net_id")`. Für die Felder füg `facet_col="habitat"` hinzu; `facet_col_wrap=2` verteilt sie auf zwei Reihen.'
		},
		{
			en: '`px.line(monthly, x="month", y="birds", color="net_id", facet_col="habitat", facet_col_wrap=2)`',
			de: '`px.line(monthly, x="month", y="birds", color="net_id", facet_col="habitat", facet_col_wrap=2)`'
		}
	],
	success: {
		en: 'In one chart the twelve lines cross so often that only the highest, garden net N01 with 310 birds in October, stands out, and plotly’s ten colours come round again for the last two nets. In panels the habitats tell their own stories. Garden, scrub and dune all peak in October, the month of the fall (780, 429 and 185 birds), each at its own height on the shared axis. The reed nets stand only from April to September and peak in August (323), when the warblers leave the reeds. That season was lost in the tangle.',
		de: 'In einem Diagramm kreuzen sich die zwölf Linien so oft, dass nur die höchste hervorsticht, Gartennetz N01 mit 310 Vögeln im Oktober, und plotlys zehn Farben für die letzten beiden Netze von vorn beginnen. In Feldern erzählen die Lebensräume ihre eigenen Geschichten. Garten, Gebüsch und Düne erreichen alle im Oktober ihren Gipfel, im Monat des großen Zugtags (780, 429 und 185 Vögel), jeder in seiner eigenen Höhe auf der gemeinsamen Achse. Die Schilfnetze stehen nur von April bis September und erreichen ihren Gipfel im August (323), wenn die Rohrsänger das Schilf verlassen. Diese Saison ging im Knäuel verloren.'
	}
};

const NOTE = '14 October: 286 birds after two days of east wind';

const fallNote: Mission = {
	id: 'story-fall-note',
	chapter: 'story',
	library: 'matplotlib',
	title: { en: 'Say it on the chart', de: 'Sag es im Diagramm' },
	story: {
		en:
			'The season by day has one spike that everyone asks about. The answer is in the logbook: two days of east wind, then on 14 October the nets filled. `daily` has the captures of every day of the season.\n\n' +
			'Draw the captures per day as a line, and put a note on the chart that says what happened on the busiest day. What the note says is yours to write; the check wants a note on the chart.',
		de:
			'Die Saison Tag für Tag hat eine Spitze, nach der alle fragen. Die Antwort steht im Logbuch: zwei Tage Ostwind, dann füllten sich am 14. Oktober die Netze. `daily` hat die Fänge jedes Tages der Saison.\n\n' +
			'Zeichne die Fänge pro Tag als Linie und setz eine Notiz ins Diagramm, die sagt, was am stärksten Tag passiert ist. Was die Notiz sagt, schreibst du; die Prüfung will eine Notiz im Diagramm.'
	},
	setup: `import pandas as pd

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
daily = captures.resample("D", on="caught_at").size()`,
	start: 'plt.plot(daily.index, daily.values)',
	goals: [
		{
			id: 'note',
			label: {
				en: 'The captures per day as a line, with a note on the chart about the busiest day',
				de: 'Die Fänge pro Tag als Linie, mit einer Notiz im Diagramm zum stärksten Tag'
			},
			text: { notes: 'set' },
			solutions: {
				matplotlib: `fig, ax = plt.subplots(figsize=(10, 4))
ax.plot(daily.index, daily.values)
ax.annotate("${NOTE}", xy=(pd.Timestamp("2026-10-14"), 286),
            xytext=(pd.Timestamp("2026-04-15"), 250), arrowprops=dict(arrowstyle="->"))`,
				seaborn: `ax = sns.lineplot(x=daily.index, y=daily.values)
ax.annotate("${NOTE}", xy=(pd.Timestamp("2026-10-14"), 286),
            xytext=(pd.Timestamp("2026-04-15"), 250), arrowprops=dict(arrowstyle="->"))`,
				plotly: `fig = px.line(x=daily.index, y=daily.values)
fig.add_annotation(x="2026-10-14", y=286, text="${NOTE}")
fig`,
				altair: `line = alt.Chart(daily.rename_axis("day").reset_index(name="birds")).mark_line().encode(
    x="day:T", y="birds:Q"
)
note = alt.Chart(
    pd.DataFrame({"day": ["2026-10-14"], "birds": [286], "note": ["${NOTE}"]})
).mark_text(align="right", dx=-6).encode(x="day:T", y="birds:Q", text="note:N")
line + note`
			}
		}
	],
	hints: [
		{
			en: 'A note with an arrow is `ax.annotate(text, xy=…, xytext=…, arrowprops=…)`: `xy` is the point it marks, `xytext` where the text sits, both in data coordinates.',
			de: 'Eine Notiz mit Pfeil ist `ax.annotate(text, xy=…, xytext=…, arrowprops=…)`: `xy` ist der markierte Punkt, `xytext` der Ort des Textes, beide in Datenkoordinaten.'
		},
		{
			en: 'On a date axis, give the x positions as dates: `pd.Timestamp("2026-10-14")`. The busiest day had 286 birds.',
			de: 'Auf einer Datumsachse gibst du die x-Positionen als Datum an: `pd.Timestamp("2026-10-14")`. Am stärksten Tag waren es 286 Vögel.'
		},
		{
			en: `\`fig, ax = plt.subplots(figsize=(10, 4))\` (wide enough for the dates), \`ax.plot(daily.index, daily.values)\`, then \`ax.annotate("${NOTE}", xy=(pd.Timestamp("2026-10-14"), 286), xytext=(pd.Timestamp("2026-04-15"), 250), arrowprops=dict(arrowstyle="->"))\`.`,
			de: `\`fig, ax = plt.subplots(figsize=(10, 4))\` (breit genug für die Daten), \`ax.plot(daily.index, daily.values)\`, danach \`ax.annotate("${NOTE}", xy=(pd.Timestamp("2026-10-14"), 286), xytext=(pd.Timestamp("2026-04-15"), 250), arrowprops=dict(arrowstyle="->"))\`.`
		}
	],
	success: {
		en: 'Now the spike explains itself. On 14 October the nets took 286 birds, about 20 times the median day of 14, after east winds on the 12th and 13th. Without the note a reader has to guess whether it is a real fall or an error. Put the answer where the question comes up: next to the mark, in words.',
		de: 'Jetzt erklärt sich die Spitze selbst. Am 14. Oktober fingen die Netze 286 Vögel, etwa das 20-Fache des Mediantags mit 14, nach Ostwind am 12. und 13. Ohne die Notiz muss dein Leser raten, ob es ein echter Zugtag ist oder ein Fehler. Setz die Antwort dorthin, wo die Frage aufkommt: neben die Marke, in Worten.'
	}
};

export default [panelsByHabitat, fallNote];
