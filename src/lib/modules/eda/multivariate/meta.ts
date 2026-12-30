import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 40,
	title: {
		en: 'Many columns at once: a heat map of r, a pair plot of the clouds',
		de: 'Viele Spalten zugleich: eine Heatmap von r, ein Paardiagramm der Wolken'
	},
	summary: {
		en: 'Five columns give ten pairs. A correlation heat map puts each pair’s r in one cell, and a pair plot draws the cloud behind it. As measured, wing and mass cover everything else. Each bird against its species, fat and mass appear. One cell hides a curve, the strategies split two columns, and fat and the hour fitted together give the effect of the hour that each pair alone underestimates.',
		de: 'Fünf Spalten ergeben zehn Paare. Eine Korrelations-Heatmap setzt das r jedes Paars in eine Zelle, und ein Paardiagramm zeichnet die Wolke dahinter. Wie gemessen überdecken Flügel und Masse alles andere. Jeder Vogel an seiner Art gemessen, und Fett und Masse treten hervor. Eine Zelle verbirgt eine Kurve, die Zugstrategien teilen zwei Spalten, und Fett und Tageszeit zusammen angepasst ergeben den Effekt der Stunde, den jedes Paar allein unterschätzt.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.dt.hour' },
		{ lib: 'pandas', api: 'Series.dt.minute' },
		{ lib: 'pandas', api: 'Series.dt.dayofyear' },
		{ lib: 'pandas', api: 'Series.isin' },
		{ lib: 'pandas', api: 'DataFrame.merge' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.DataFrameGroupBy.transform' },
		{ lib: 'pandas', api: 'DataFrame.corr' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'seaborn', api: 'heatmap' },
		{ lib: 'seaborn', api: 'pairplot' }
	],
	related: ['eda/bivariate', 'seaborn/figure-level', 'why-look/same-stats']
} satisfies ModuleMetaInput;
