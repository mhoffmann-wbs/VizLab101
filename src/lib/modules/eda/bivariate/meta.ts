import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 30,
	title: {
		en: 'Two columns at a time: what goes with mass?',
		de: 'Zwei Spalten zugleich: Was hängt mit der Masse zusammen?'
	},
	summary: {
		en: 'Mass against wing, fat and the hour of the day, for every bird. Wing and mass catch errors that each column alone lets through. Fat and mass seem unrelated, even the wrong way round, until each bird is measured against its own species. And over the day the birds put on a few per cent, visible only in the means. Then the joint view: the pairs, and each column in its margin.',
		de: 'Masse gegen Flügel, Fett und Tageszeit, für jeden Vogel. Flügel und Masse fangen Fehler, die jede Spalte allein durchlässt. Fett und Masse scheinen nichts miteinander zu tun zu haben, sogar umgekehrt, bis jeder Vogel an seiner eigenen Art gemessen wird. Und über den Tag legen die Vögel ein paar Prozent zu, sichtbar erst in den Mittelwerten. Dann die gemeinsame Sicht: die Paare und jede Spalte in ihrem Rand.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.dt.hour' },
		{ lib: 'pandas', api: 'Series.dt.minute' },
		{ lib: 'pandas', api: 'Series.isin' },
		{ lib: 'pandas', api: 'DataFrame.copy' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.SeriesGroupBy.transform' },
		{ lib: 'pandas', api: 'DataFrame.corrwith' },
		{ lib: 'pandas', api: 'api.typing.DataFrameGroupBy.mean' },
		{ lib: 'pandas', api: 'DataFrame.round' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'seaborn', api: 'scatterplot' },
		{ lib: 'seaborn', api: 'regplot' },
		{ lib: 'seaborn', api: 'jointplot' },
		{ lib: 'seaborn', api: 'JointGrid' },
		{ lib: 'pandas', api: 'DataFrame.loc' },
		{ lib: 'pandas', api: 'Series.max' },
		{ lib: 'pandas', api: 'Series.min' }
	],
	related: ['eda/univariate', 'choosing/relationship', 'seaborn/regression']
} satisfies ModuleMetaInput;
