import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 10,
	title: {
		en: 'Data, encodings, marks',
		de: 'Daten, Kodierungen, Marks'
	},
	summary: {
		en: 'Every chart is a table, a mark and a list of which column drives which channel. Swap one part and the rest stays: in Altair the code changes by one word.',
		de: 'Jedes Diagramm ist eine Tabelle, ein Mark und eine Liste, welche Spalte welchen Kanal steuert. Tausche einen Teil, und der Rest bleibt: In Altair ändert sich der Code um ein Wort.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.isin' },
		{ lib: 'pandas', api: 'Series.dt.month' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.scatter' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xlabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.legend' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'scatterplot' },
		{ lib: 'plotly', api: 'express.scatter' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', guide: 'internals' },
		{ lib: 'altair', api: 'channels/Y' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', guide: 'marks/index' },
		{ lib: 'altair', guide: 'customization' }
	],
	related: ['choosing/chart-chooser', 'perception/encoding-ranking']
} satisfies ModuleMetaInput;
