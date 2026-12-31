import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 10,
	title: {
		en: 'A title that states the finding',
		de: 'Ein Titel, der die Aussage nennt'
	},
	summary: {
		en: 'The same chart of captures per month under six titles: a label, three findings, a cause the chart can’t show and a reading it contradicts. The title decides what your reader looks for; the label moves to the subtitle. Title and subtitle in matplotlib, seaborn, plotly and Altair.',
		de: 'Dasselbe Diagramm der Fänge pro Monat unter sechs Titeln: eine Beschriftung, drei Aussagen, eine Ursache, die das Diagramm nicht zeigen kann, und eine Lesart, der es widerspricht. Der Titel entscheidet, wonach dein Leser sucht; die Beschriftung wandert in den Untertitel. Titel und Untertitel in matplotlib, seaborn, plotly und Altair.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'DataFrame.merge' },
		{ lib: 'pandas', api: 'crosstab' },
		{ lib: 'pandas', api: 'Series.dt.month' },
		{ lib: 'pandas', api: 'Series.rename' },
		{ lib: 'pandas', api: 'DataFrame.loc' },
		{ lib: 'pandas', api: 'Series.sum' },
		{ lib: 'pandas', api: 'DataFrame.stack' },
		{ lib: 'pandas', api: 'Series.reset_index' },
		{ lib: 'pandas', api: 'DataFrame.plot' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'figure.Figure.suptitle' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.set' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'lineplot' },
		{ lib: 'plotly', api: 'express.line' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', api: 'core/TitleParams' },
		{ lib: 'altair', guide: 'marks/line' },
		{ lib: 'altair', guide: 'encodings/index' }
	],
	related: ['choosing/composition', 'eda/from-patterns-to-questions', 'perception/encoding-ranking']
} satisfies ModuleMetaInput;
