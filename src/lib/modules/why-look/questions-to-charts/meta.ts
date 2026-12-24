import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 30,
	title: {
		en: 'From a question to a chart',
		de: 'Von der Frage zum Diagramm'
	},
	summary: {
		en: 'Five questions about the station, three sound charts for each. Only one answers the question: start from the question, not from the chart.',
		de: 'Fünf Fragen an die Station, je drei solide Diagramme. Nur eines beantwortet die Frage: Beginne bei der Frage, nicht beim Diagramm.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.SeriesGroupBy.sum' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.plot' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xlabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'lineplot' },
		{ lib: 'plotly', api: 'express.line' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', guide: 'marks/line' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', api: 'channels/Y' },
		{ lib: 'altair', guide: 'customization' }
	],
	related: ['why-look/first-look', 'perception/encoding-ranking']
} satisfies ModuleMetaInput;
