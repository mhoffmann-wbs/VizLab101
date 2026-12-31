// Chapter 2 missions: perception.
import type { Mission } from './types.ts';

const fatBars: Mission = {
	id: 'perception-fat-bars',
	chapter: 'perception',
	library: 'seaborn',
	title: { en: 'Heavier with fat', de: 'Schwerer mit Fett' },
	story: {
		en:
			'Before a long flight, a robin puts on fat: the ringers score it from 0 (none) upwards. Do robins with more fat weigh more? `robins` keeps the classes 0 to 4 (above them are only seven birds) and leaves out one mass typed as 192 g.\n\n' +
			'Draw the mean `mass_g` of each fat class (`fat`, as categories on x) as bars. A bar’s length is its message, so it starts at zero. Then draw the same means as dots, with no bars: a dot’s message is its position, so its axis may start where the data do.',
		de:
			'Vor einem langen Flug legt ein Rotkehlchen Fett an: Die Beringer bewerten es ab 0 (keins) aufwärts. Wiegen Rotkehlchen mit mehr Fett mehr? `robins` behält die Klassen 0 bis 4 (darüber sind nur sieben Vögel) und lässt eine als 192 g getippte Masse weg.\n\n' +
			'Zeichne die mittlere `mass_g` jeder Fettklasse (`fat`, als Kategorien auf x) als Balken. Die Länge eines Balkens ist seine Aussage, also beginnt er bei null. Zeichne dann dieselben Mittelwerte als Punkte, ohne Balken: Die Aussage eines Punkts ist seine Lage, also darf seine Achse dort beginnen, wo die Daten beginnen.'
	},
	setup: `import pandas as pd

captures = pd.read_csv("captures.csv")
robins = captures[(captures["species"] == "ROBIN") & (captures["fat"] < 5) & (captures["mass_g"] < 100)]`,
	start: 'robins.groupby("fat")["mass_g"].agg(["mean", "size"])',
	goals: [
		{
			id: 'bars',
			label: {
				en: 'A bar for each fat class on the x axis, as tall as its mean mass',
				de: 'Ein Balken für jede Fettklasse auf der x-Achse, so hoch wie ihre mittlere Masse'
			},
			solutions: {
				seaborn: 'sns.barplot(data=robins, x="fat", y="mass_g", errorbar=None)',
				matplotlib:
					'means = robins.groupby("fat")["mass_g"].mean()\nplt.bar(means.index.astype(str), means.values)',
				plotly:
					'means = robins.groupby("fat", as_index=False)["mass_g"].mean()\npx.bar(means, x="fat", y="mass_g").update_xaxes(type="category")',
				altair: 'alt.Chart(robins).mark_bar().encode(x="fat:O", y="mean(mass_g)")'
			}
		},
		{
			id: 'dots',
			label: {
				en: 'The same means as dots, one per fat class, without bars',
				de: 'Dieselben Mittelwerte als Punkte, einer je Fettklasse, ohne Balken'
			},
			only: true,
			solutions: {
				seaborn:
					'means = robins.groupby("fat", as_index=False)["mass_g"].mean()\nsns.stripplot(data=means, x="fat", y="mass_g", jitter=False)',
				matplotlib:
					'means = robins.groupby("fat")["mass_g"].mean()\nplt.scatter(means.index.astype(str), means.values)',
				plotly:
					'means = robins.groupby("fat", as_index=False)["mass_g"].mean()\npx.scatter(means, x="fat", y="mass_g").update_xaxes(type="category")',
				altair: 'alt.Chart(robins).mark_point().encode(x="fat:O", y="mean(mass_g)")'
			}
		}
	],
	hints: [
		{
			en: 'seaborn’s `barplot` takes the raw rows and draws each group’s mean itself. Its error bars are allowed; `errorbar=None` leaves them out.',
			de: 'seaborns `barplot` nimmt die einzelnen Zeilen und zeichnet den Mittelwert jeder Gruppe selbst. Seine Fehlerbalken sind erlaubt; `errorbar=None` lässt sie weg.'
		},
		{
			en: 'For the dots, compute the means first (`groupby("fat", as_index=False)["mass_g"].mean()`) and draw them with `stripplot`, which keeps `fat` as categories; `jitter=False` keeps each dot on its class.',
			de: 'Für die Punkte rechnest du zuerst die Mittelwerte aus (`groupby("fat", as_index=False)["mass_g"].mean()`) und zeichnest sie mit `stripplot`, das `fat` als Kategorien behält; `jitter=False` lässt jeden Punkt auf seiner Klasse.'
		},
		{
			en: '`sns.barplot(data=robins, x="fat", y="mass_g", errorbar=None)`, then in a second run `means = robins.groupby("fat", as_index=False)["mass_g"].mean()` and `sns.stripplot(data=means, x="fat", y="mass_g", jitter=False)`.',
			de: '`sns.barplot(data=robins, x="fat", y="mass_g", errorbar=None)`, dann in einem zweiten Lauf `means = robins.groupby("fat", as_index=False)["mass_g"].mean()` und `sns.stripplot(data=means, x="fat", y="mass_g", jitter=False)`.'
		}
	],
	success: {
		en: 'From 17.1 g with no fat to 20.2 g at class 4, 18 % more. The bars from zero show it at its true size: a robin is mostly robin, and the fat is a few grams on top. The dots, on an axis that starts near 17 g, show how steady the climb is, class by class. Both charts are honest, as long as the bars start at zero and the dots’ axis says where it starts.',
		de: 'Von 17,1 g ohne Fett bis 20,2 g bei Klasse 4, 18 % mehr. Die Balken ab null zeigen das in seiner wahren Größe: Ein Rotkehlchen ist vor allem Rotkehlchen, und das Fett sind ein paar Gramm obendrauf. Die Punkte auf einer Achse, die bei etwa 17 g beginnt, zeigen, wie gleichmäßig der Anstieg ist, Klasse für Klasse. Beide Diagramme sind ehrlich, solange die Balken bei null beginnen und die Achse der Punkte sagt, wo sie beginnt.'
	}
};

const pieToBars: Mission = {
	id: 'perception-pie-to-bars',
	chapter: 'perception',
	library: 'plotly',
	title: { en: 'Out of the pie', de: 'Raus aus dem Kuchen' },
	story: {
		en:
			'Last year’s report showed the captures of each migration strategy as a pie. The editor draws it. Which slice is bigger, residents or the long-distance migrants, and by how much? Angles are hard to compare; lengths on a common scale are easy.\n\n' +
			'Redraw the same counts as bars: one bar per `strategy`, sorted from the most captures to the fewest, and nothing else on the chart.',
		de:
			'Der Bericht vom letzten Jahr zeigte die Fänge jeder Zugstrategie als Kuchen. Der Editor zeichnet ihn. Welches Stück ist größer, Standvögel oder Langstreckenzieher, und um wie viel? Winkel sind schwer zu vergleichen, Längen auf einer gemeinsamen Skala leicht.\n\n' +
			'Zeichne dieselben Zahlen als Balken: ein Balken je `strategy`, sortiert von den meisten Fängen zu den wenigsten, und sonst nichts im Diagramm.'
	},
	setup: `import pandas as pd

captures = pd.read_csv("captures.csv")
species = pd.read_csv("species.csv")
birds = captures.merge(species, left_on="species", right_on="code")
counts = birds["strategy"].value_counts().reset_index()`,
	start: 'px.pie(counts, names="strategy", values="count")',
	goals: [
		{
			id: 'ranked',
			label: {
				en: 'A bar for each strategy on the x axis, as tall as its captures, the most first; no other marks',
				de: 'Ein Balken je Strategie auf der x-Achse, so hoch wie ihre Fänge, die meisten zuerst; keine anderen Marken'
			},
			order: true,
			only: true,
			solutions: {
				plotly: 'px.bar(counts, x="strategy", y="count")',
				seaborn: 'sns.barplot(data=counts, x="strategy", y="count", errorbar=None)',
				matplotlib: 'plt.bar(counts["strategy"], counts["count"])',
				altair: 'alt.Chart(counts).mark_bar().encode(x=alt.X("strategy:N", sort="-y"), y="count:Q")'
			}
		}
	],
	hints: [
		{
			en: '`counts` already holds one row per strategy, most first (`value_counts` sorts that way). `px.bar` draws a table’s rows as bars.',
			de: '`counts` hat schon eine Zeile je Strategie, die meisten zuerst (`value_counts` sortiert so). `px.bar` zeichnet die Zeilen einer Tabelle als Balken.'
		},
		{
			en: '`px.bar` keeps the rows in their order. Give it `x="strategy"` and `y="count"`.',
			de: '`px.bar` behält die Reihenfolge der Zeilen. Gib ihm `x="strategy"` und `y="count"`.'
		},
		{
			en: '`px.bar(counts, x="strategy", y="count")`',
			de: '`px.bar(counts, x="strategy", y="count")`'
		}
	],
	success: {
		en: '2,624 short-distance migrants, 1,523 long-distance migrants, 352 residents. In the pie, the residents were a thin wedge you had to guess at; as bars, you can read that the long-distance migrants outnumber them more than four to one.',
		de: '2.624 Kurzstreckenzieher, 1.523 Langstreckenzieher, 352 Standvögel. Im Kuchen waren die Standvögel ein schmales Stück zum Schätzen; als Balken liest du ab, dass die Langstreckenzieher sie mehr als vier zu eins übertreffen.'
	}
};

export default [fatBars, pieToBars];
