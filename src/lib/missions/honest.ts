// Chapter 10 missions: honest charts.
import type { Mission } from './types.ts';

const BINS = 'wing_mm (2 mm bins from 58.5)';

const whitethroatBins: Mission = {
	id: 'honest-whitethroat-bins',
	chapter: 'honest',
	library: 'seaborn',
	title: { en: 'Name your bins', de: 'Nenn deine Klassen' },
	story: {
		en:
			'Lesser and Common Whitethroats look alike in the hand, and `birds` holds 265 of them. Do their wings show two groups? The default histogram answers with bins nobody chose.\n\n' +
			`Draw the wings in bins 2 mm wide with the first edge at 58.5 (the wings are whole millimetres, so no bird lands on an edge), and title the x axis \`${BINS}\` so the reader knows.`,
		de:
			'Klapper- und Dorngrasmücken sehen sich in der Hand ähnlich, und `birds` enthält 265 davon. Zeigen ihre Flügel zwei Gruppen? Das Standardhistogramm antwortet mit Klassen, die niemand gewählt hat.\n\n' +
			`Zeichne die Flügel in Klassen von 2 mm Breite mit der ersten Kante bei 58,5 (die Flügel sind ganze Millimeter, also landet kein Vogel auf einer Kante), und gib der x-Achse den Titel \`${BINS}\`, damit dein Leser es weiß.`
	},
	setup: `import pandas as pd

captures = pd.read_csv("captures.csv")
birds = captures[captures["species"].isin(["WHITE", "LESWH"])]`,
	start: 'sns.histplot(birds, x="wing_mm")',
	goals: [
		{
			id: 'bins',
			label: {
				en: `A histogram of \`wing_mm\` in 2 mm bins from 58.5, the x axis titled \`${BINS}\``,
				de: `Ein Histogramm von \`wing_mm\` in Klassen von 2 mm ab 58,5, die x-Achse mit dem Titel \`${BINS}\``
			},
			bins: true,
			text: { x: 'same' },
			solutions: {
				seaborn: `ax = sns.histplot(birds, x="wing_mm", binwidth=2, binrange=(58.5, 78.5))\nax.set_xlabel("${BINS}")`,
				matplotlib: `import numpy as np\n\nplt.hist(birds["wing_mm"], bins=np.arange(58.5, 80, 2))\nplt.xlabel("${BINS}")`,
				plotly: `fig = px.histogram(birds, x="wing_mm", labels={"wing_mm": "${BINS}"})\nfig.update_traces(xbins=dict(start=58.5, end=78.5, size=2))\nfig`,
				altair: `alt.Chart(birds).mark_bar().encode(\n    x=alt.X("wing_mm:Q", bin=alt.Bin(step=2, anchor=58.5), title="${BINS}"),\n    y="count()",\n)`
			}
		}
	],
	hints: [
		{
			en: '`sns.histplot` takes the bin width as `binwidth=` and where the bins run as `binrange=`.',
			de: '`sns.histplot` nimmt die Klassenbreite als `binwidth=` und den Bereich der Klassen als `binrange=`.'
		},
		{
			en: 'The longest wing is 78 mm, so `binrange=(58.5, 78.5)` holds every bird in ten bins. `histplot` returns the Axes: `ax.set_xlabel(…)`.',
			de: 'Der längste Flügel misst 78 mm, also fasst `binrange=(58.5, 78.5)` jeden Vogel in zehn Klassen. `histplot` gibt die Axes zurück: `ax.set_xlabel(…)`.'
		},
		{
			en: `\`ax = sns.histplot(birds, x="wing_mm", binwidth=2, binrange=(58.5, 78.5))\`, then \`ax.set_xlabel("${BINS}")\`.`,
			de: `\`ax = sns.histplot(birds, x="wing_mm", binwidth=2, binrange=(58.5, 78.5))\`, danach \`ax.set_xlabel("${BINS}")\`.`
		}
	],
	success: {
		en: 'Ten bars with two humps: 52 birds at 64.5–66.5 mm, 44 at 72.5–74.5, and a dip of 17 between them, where the longest Lesser wings meet the shortest Common ones. The default drew bins 1.9 mm wide from 59 (ten bins across the range, a rule that knows nothing of whole millimetres). Here they held the same birds by luck; 4 mm from 56.5 would show one hump. Bins are a choice: try a few, and put the one you show on the axis.',
		de: 'Zehn Balken mit zwei Gipfeln: 52 Vögel bei 64,5–66,5 mm, 44 bei 72,5–74,5 und dazwischen eine Senke mit 17, wo die längsten Klappergrasmückenflügel auf die kürzesten Dorngrasmückenflügel treffen. Der Standard zeichnete Klassen von 1,9 mm ab 59 (zehn Klassen über den Bereich, eine Regel, die nichts von ganzen Millimetern weiß). Hier enthielten sie zufällig dieselben Vögel; 4 mm ab 56,5 würden einen Gipfel zeigen. Klassen sind eine Wahl: Probier ein paar aus, und schreib die, die du zeigst, an die Achse.'
	}
};

const habitatEffort: Mission = {
	id: 'honest-habitat-effort',
	chapter: 'honest',
	library: 'altair',
	title: { en: 'Which habitat works best?', de: 'Welcher Lebensraum arbeitet am besten?' },
	story: {
		en:
			'The station plans next season’s nets: more in the habitat that catches best. `birds` has every capture with its net’s `habitat`, and `hours` the net-hours each habitat’s nets stood open over the season.\n\n' +
			'Draw a bar per habitat as tall as its captures, the most first. Then draw the captures per 100 net-hours instead, the highest first.',
		de:
			'Die Station plant die Netze der nächsten Saison: mehr in dem Lebensraum, der am besten fängt. `birds` hat jeden Fang mit dem Lebensraum seines Netzes (`habitat`), und `hours` die Netzstunden, die die Netze jedes Lebensraums über die Saison offen standen.\n\n' +
			'Zeichne einen Balken je Lebensraum, so hoch wie seine Fänge, den höchsten zuerst. Zeichne dann stattdessen die Fänge je 100 Netzstunden, die höchste Rate zuerst.'
	},
	setup: `import pandas as pd

captures = pd.read_csv("captures.csv")
nets = pd.read_csv("nets.csv")
effort = pd.read_csv("effort.csv")
birds = captures.merge(nets, on="net_id")
hours = effort.merge(nets, on="net_id").groupby("habitat")["net_hours"].sum()`,
	start: 'hours',
	goals: [
		{
			id: 'counts',
			label: {
				en: 'A bar per habitat as tall as its captures, sorted from the most',
				de: 'Ein Balken je Lebensraum, so hoch wie seine Fänge, sortiert von den meisten an'
			},
			order: true,
			solutions: {
				altair: 'alt.Chart(birds).mark_bar().encode(x=alt.X("habitat:N", sort="-y"), y="count()")',
				plotly: 'counts = birds["habitat"].value_counts()\npx.bar(x=counts.index, y=counts.values)',
				seaborn:
					'sns.countplot(data=birds, x="habitat", order=birds["habitat"].value_counts().index)',
				matplotlib: 'counts = birds["habitat"].value_counts()\nplt.bar(counts.index, counts.values)'
			}
		},
		{
			id: 'rate',
			label: {
				en: 'A bar per habitat as tall as its captures per 100 net-hours, sorted from the highest',
				de: 'Ein Balken je Lebensraum, so hoch wie seine Fänge je 100 Netzstunden, sortiert vom höchsten an'
			},
			order: true,
			solutions: {
				altair:
					'rate = (100 * birds["habitat"].value_counts() / hours).rename_axis("habitat").reset_index(name="rate")\nalt.Chart(rate).mark_bar().encode(x=alt.X("habitat:N", sort="-y"), y="rate:Q")',
				plotly:
					'rate = (100 * birds["habitat"].value_counts() / hours).sort_values(ascending=False)\npx.bar(x=rate.index, y=rate.values)',
				seaborn:
					'rate = (100 * birds["habitat"].value_counts() / hours).sort_values(ascending=False)\nsns.barplot(x=rate.index, y=rate.values)',
				matplotlib:
					'rate = (100 * birds["habitat"].value_counts() / hours).sort_values(ascending=False)\nplt.bar(rate.index, rate.values)'
			}
		}
	],
	hints: [
		{
			en: 'In Altair, `y="count()"` counts the rows per bar, and `sort="-y"` on the x channel orders the bars by their height, highest first.',
			de: 'In Altair zählt `y="count()"` die Zeilen je Balken, und `sort="-y"` auf dem x-Kanal ordnet die Balken nach ihrer Höhe, den höchsten zuerst.'
		},
		{
			en: 'Dividing `birds["habitat"].value_counts()` by `hours` lines the two up by habitat. Altair wants a DataFrame: `.rename_axis("habitat").reset_index(name="rate")`.',
			de: 'Teilst du `birds["habitat"].value_counts()` durch `hours`, richtet pandas beide nach Lebensraum aus. Altair will einen DataFrame: `.rename_axis("habitat").reset_index(name="rate")`.'
		},
		{
			en: '`rate = (100 * birds["habitat"].value_counts() / hours).rename_axis("habitat").reset_index(name="rate")`, then `alt.Chart(rate).mark_bar().encode(x=alt.X("habitat:N", sort="-y"), y="rate:Q")`.',
			de: '`rate = (100 * birds["habitat"].value_counts() / hours).rename_axis("habitat").reset_index(name="rate")`, danach `alt.Chart(rate).mark_bar().encode(x=alt.X("habitat:N", sort="-y"), y="rate:Q")`.'
		}
	],
	success: {
		en: 'By count the garden nets win by far (2,051 captures) and the reed nets come third (994). Per 100 net-hours the reed nets lead with 43.4, ahead of garden (35.1), scrub (31.9) and dune (11.7): they stand only from April to September, 2,289.5 hours against the garden’s 5,841, and catch the most whenever they are up. The dune nets stay last either way. More nets in the reeds, then, if the reeds can take them.',
		de: 'Nach Fängen gewinnen die Gartennetze mit weitem Abstand (2.051 Fänge), und die Schilfnetze kommen auf Platz drei (994). Je 100 Netzstunden führen die Schilfnetze mit 43,4 vor Garten (35,1), Gebüsch (31,9) und Düne (11,7): Sie stehen nur von April bis September, 2.289,5 Stunden gegen 5.841 im Garten, und fangen am meisten, wann immer sie stehen. Die Dünennetze bleiben so oder so hinten. Also mehr Netze ins Schilf, wenn das Schilf sie verträgt.'
	}
};

export default [whitethroatBins, habitatEffort];
