import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 60,
	title: {
		en: 'Place: the nets on the island, the birds on the map',
		de: 'Ort: die Netze auf der Insel, die Vögel auf der Karte'
	},
	summary: {
		en: 'Two maps. On the island the garden net catches the most birds, but per hour of netting a reed net leads, and the dunes in the west catch little either way. On the map of the 60 recoveries, birds ringed in spring were found to the north-east and birds ringed in autumn to the south-west, the long-distance migrants as far as the Gulf of Guinea. A map is a scatter plot of two columns, and its projection decides which distances you can trust.',
		de: 'Zwei Karten. Auf der Insel fängt das Gartennetz die meisten Vögel, doch pro Netzstunde liegt ein Schilfnetz vorn, und die Dünen im Westen fangen so oder so wenig. Auf der Karte der 60 Wiederfunde wurden im Frühjahr beringte Vögel im Nordosten gefunden und im Herbst beringte im Südwesten, die Langstreckenzieher bis zum Golf von Guinea. Eine Karte ist ein Streudiagramm zweier Spalten, und ihre Projektion entscheidet, welchen Entfernungen du trauen kannst.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.map' },
		{ lib: 'pandas', api: 'Series.value_counts' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.SeriesGroupBy.sum' },
		{ lib: 'pandas', api: 'DataFrame.sort_values' },
		{ lib: 'pandas', api: 'DataFrame.head' },
		{ lib: 'pandas', api: 'DataFrame.round' },
		{ lib: 'pandas', api: 'DataFrame.drop_duplicates' },
		{ lib: 'pandas', api: 'DataFrame.merge' },
		{ lib: 'pandas', api: 'api.typing.SeriesGroupBy.agg' },
		{ lib: 'pandas', api: 'DataFrame.loc' },
		{ lib: 'pandas', api: 'DataFrame.iloc' },
		{ lib: 'pandas', api: 'DataFrame.iterrows' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.annotate' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_aspect' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.fill' },
		{ lib: 'matplotlib', api: 'axes.Axes.scatter' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xlim' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylim' },
		{ lib: 'seaborn', api: 'scatterplot' },
		{ lib: 'seaborn', api: 'move_legend' }
	],
	related: ['grammar/coordinates', 'eda/time-patterns', 'grammar/scales']
} satisfies ModuleMetaInput;
