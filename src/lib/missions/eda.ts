// Chapter 8 missions: exploring the season, one planted pattern each.
import type { Mission } from './types.ts';

const netsPerHour: Mission = {
	id: 'eda-nets-per-hour',
	chapter: 'eda',
	library: 'plotly',
	title: { en: 'Normalise first, then rank', de: 'Erst normieren, dann ranken' },
	story: {
		en:
			'Which net is the best one? The warden wants to move a net, and the obvious answer is the one with the most captures. But the nets weren’t open equally long: wind and rain close some of them for days, and the garden nets go up first every morning.\n\n' +
			'Draw a bar per net (`net_id`) as tall as its captures, the tallest on the left. Then draw the captures per 100 net-hours instead (`effort` has the hours each net was open on each day, in `net_hours`), again sorted from the highest.',
		de:
			'Welches Netz ist das beste? Die Leiterin will ein Netz versetzen, und die naheliegende Antwort ist das mit den meisten Fängen. Aber die Netze standen nicht gleich lange offen: Wind und Regen schließen manche tagelang, und die Gartennetze gehen jeden Morgen als Erste hoch.\n\n' +
			'Zeichne einen Balken je Netz (`net_id`), so hoch wie seine Fänge, den höchsten links. Zeichne dann stattdessen die Fänge je 100 Netzstunden (`effort` hat die Stunden, die jedes Netz an jedem Tag offen war, in `net_hours`), wieder vom höchsten an sortiert.'
	},
	setup: `import pandas as pd

captures = pd.read_csv("captures.csv")
effort = pd.read_csv("effort.csv")`,
	start: 'captures["net_id"].value_counts()',
	goals: [
		{
			id: 'captures',
			label: {
				en: 'A bar per net as tall as its captures, sorted from the most',
				de: 'Ein Balken je Netz, so hoch wie seine Fänge, sortiert von den meisten an'
			},
			order: true,
			solutions: {
				plotly:
					'counts = captures["net_id"].value_counts()\npx.bar(x=counts.index, y=counts.values)',
				seaborn:
					'sns.countplot(data=captures, x="net_id", order=captures["net_id"].value_counts().index)',
				matplotlib:
					'counts = captures["net_id"].value_counts()\nplt.bar(counts.index, counts.values)',
				altair: 'alt.Chart(captures).mark_bar().encode(x=alt.X("net_id:N", sort="-y"), y="count()")'
			}
		},
		{
			id: 'rate',
			label: {
				en: 'A bar per net as tall as its captures per 100 net-hours, sorted from the highest',
				de: 'Ein Balken je Netz, so hoch wie seine Fänge je 100 Netzstunden, sortiert vom höchsten an'
			},
			order: true,
			solutions: {
				plotly:
					'hours = effort.groupby("net_id")["net_hours"].sum()\nrate = (100 * captures["net_id"].value_counts() / hours).sort_values(ascending=False)\npx.bar(x=rate.index, y=rate.values)',
				seaborn:
					'hours = effort.groupby("net_id")["net_hours"].sum()\nrate = (100 * captures["net_id"].value_counts() / hours).sort_values(ascending=False)\nsns.barplot(x=rate.index, y=rate.values)',
				matplotlib:
					'hours = effort.groupby("net_id")["net_hours"].sum()\nrate = (100 * captures["net_id"].value_counts() / hours).sort_values(ascending=False)\nplt.bar(rate.index, rate.values)',
				altair:
					'hours = effort.groupby("net_id")["net_hours"].sum()\nrate = (100 * captures["net_id"].value_counts() / hours).rename_axis("net_id").reset_index(name="rate")\nalt.Chart(rate).mark_bar().encode(x=alt.X("net_id:N", sort="-y"), y="rate:Q")'
			}
		}
	],
	hints: [
		{
			en: '`value_counts()` already sorts from the most, and plotly keeps the order of the categories it is given.',
			de: '`value_counts()` sortiert schon von den meisten an, und plotly behält die Reihenfolge der Kategorien, die es bekommt.'
		},
		{
			en: 'The hours per net are `effort.groupby("net_id")["net_hours"].sum()`. Dividing two Series lines them up by their index, here the net, before it divides.',
			de: 'Die Stunden je Netz sind `effort.groupby("net_id")["net_hours"].sum()`. Teilst du zwei Series, richtet pandas sie vor dem Teilen an ihrem Index aus, hier dem Netz.'
		},
		{
			en: '`rate = (100 * captures["net_id"].value_counts() / hours).sort_values(ascending=False)`, then `px.bar(x=rate.index, y=rate.values)`.',
			de: '`rate = (100 * captures["net_id"].value_counts() / hours).sort_values(ascending=False)`, danach `px.bar(x=rate.index, y=rate.values)`.'
		}
	],
	success: {
		en: 'By captures the garden net N01 wins with 851, but it was also open longest, 2,310 hours. Per 100 net-hours the reed net N08 leads by far, 61.5 against 37 for the next best, in only 760 hours; N01 drops to third. The three dune nets stay at the bottom either way: open, windy, and closed whenever the wind picks up. Rank a count only after you divide by the effort behind it.',
		de: 'Nach Fängen gewinnt das Gartennetz N01 mit 851, aber es war auch am längsten offen, 2.310 Stunden. Je 100 Netzstunden führt das Schilfnetz N08 mit weitem Abstand, 61,5 gegen 37 beim nächstbesten, in nur 760 Stunden; N01 fällt auf Platz drei. Die drei Dünennetze bleiben so oder so unten: offen, windig und geschlossen, sobald der Wind auffrischt. Ranke eine Zahl erst, wenn du sie durch den Aufwand dahinter geteilt hast.'
	}
};

const lastDigits: Mission = {
	id: 'eda-last-digits',
	chapter: 'eda',
	library: 'seaborn',
	title: { en: 'Who rounds?', de: 'Wer rundet?' },
	story: {
		en:
			'With 1 mm bins, the season’s wing lengths form a comb: every fifth millimetre stands taller than its neighbours. Somebody rounds. Five ringers measured the wings (`ringer`), and a chart of last digits can tell them apart: if a ringer measures honestly, the ten digits come up about equally often.\n\n' +
			'Make a column `digit` with the last digit of each wing length, as text (`"0"` to `"9"`). Then draw a bar per digit, as tall as its count, in one panel per ringer.',
		de:
			'Mit Klassen von 1 mm bilden die Flügellängen der Saison einen Kamm: Jeder fünfte Millimeter ragt über seine Nachbarn. Jemand rundet. Fünf Beringer haben die Flügel gemessen (`ringer`), und ein Diagramm der letzten Ziffern kann sie auseinanderhalten: Misst jemand ehrlich, kommen die zehn Ziffern etwa gleich oft vor.\n\n' +
			'Bilde eine Spalte `digit` mit der letzten Ziffer jeder Flügellänge, als Text (`"0"` bis `"9"`). Zeichne dann einen Balken je Ziffer, so hoch wie ihre Anzahl, in einem Feld je Beringer.'
	},
	setup: `import pandas as pd

captures = pd.read_csv("captures.csv")`,
	start: 'sns.histplot(data=captures, x="wing_mm", binwidth=1)',
	goals: [
		{
			id: 'digits',
			label: {
				en: 'A bar per last digit of `wing_mm`, as tall as its count, one panel per ringer',
				de: 'Ein Balken je letzter Ziffer von `wing_mm`, so hoch wie ihre Anzahl, ein Feld je Beringer'
			},
			solutions: {
				seaborn:
					'captures["digit"] = (captures["wing_mm"].round() % 10).astype(int).astype(str)\nsns.catplot(data=captures, kind="count", x="digit", col="ringer", col_wrap=3, order=list("0123456789"))',
				matplotlib:
					'captures["digit"] = (captures["wing_mm"].round() % 10).astype(int).astype(str)\nfig, axes = plt.subplots(1, 5, sharey=True, figsize=(14, 3))\nfor ax, (ringer, d) in zip(axes, captures.groupby("ringer")):\n    counts = d["digit"].value_counts().sort_index()\n    ax.bar(counts.index, counts.values)\n    ax.set_title(ringer)',
				plotly:
					'captures["digit"] = (captures["wing_mm"].round() % 10).astype(int).astype(str)\npx.histogram(captures, x="digit", facet_col="ringer")',
				altair:
					'captures["digit"] = (captures["wing_mm"].round() % 10).astype(int).astype(str)\nalt.Chart(captures).mark_bar().encode(x="digit:N", y="count()", column="ringer:N")'
			}
		}
	],
	hints: [
		{
			en: 'The last digit of a whole number is the remainder after dividing by 10: `% 10`. Round first, so a wing of 8.2 mm counts as 8.',
			de: 'Die letzte Ziffer einer ganzen Zahl ist der Rest beim Teilen durch 10: `% 10`. Runde vorher, damit ein Flügel von 8,2 mm als 8 zählt.'
		},
		{
			en: 'As text, the digits are categories in every library: `.astype(int).astype(str)`. A panel per ringer is `sns.catplot(kind="count", …, col="ringer")`.',
			de: 'Als Text sind die Ziffern in jeder Bibliothek Kategorien: `.astype(int).astype(str)`. Ein Feld je Beringer ist `sns.catplot(kind="count", …, col="ringer")`.'
		},
		{
			en: '`captures["digit"] = (captures["wing_mm"].round() % 10).astype(int).astype(str)`, then `sns.catplot(data=captures, kind="count", x="digit", col="ringer", order=list("0123456789"))`.',
			de: '`captures["digit"] = (captures["wing_mm"].round() % 10).astype(int).astype(str)`, danach `sns.catplot(data=captures, kind="count", x="digit", col="ringer", order=list("0123456789"))`.'
		}
	],
	success: {
		en: 'Four panels with ten bars of roughly equal height, and one with two: every one of the 789 wings ringer RS measured ends in 0 or 5 (336 and 453). The others round a little too, 5 is the most common digit for all four, but nothing like RS. That is heaping, and it is why a histogram with 1 mm bins grows a comb while the default bins hide it. It doesn’t make RS’s wings wrong by more than 2.5 mm; it makes them coarser.',
		de: 'Vier Felder mit zehn etwa gleich hohen Balken und eines mit zweien: Jeder der 789 Flügel, die Beringer RS gemessen hat, endet auf 0 oder 5 (336 und 453). Die anderen runden auch ein wenig, die 5 ist bei allen vier die häufigste Ziffer, aber nicht annähernd wie RS. Das ist Heaping, und darum wächst einem Histogramm mit 1-mm-Klassen ein Kamm, während die Standardklassen ihn verbergen. Falsch um mehr als 2,5 mm werden die Flügel von RS dadurch nicht; nur gröber.'
	}
};

export default [netsPerHour, lastDigits];
