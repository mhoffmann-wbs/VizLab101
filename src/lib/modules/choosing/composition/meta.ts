import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 40,
	title: {
		en: 'Showing parts of a whole',
		de: 'Teile eines Ganzen zeigen'
	},
	summary: {
		en: 'Captures per month by migration strategy as stacked, 100 % stacked and grouped bars: three questions, and each layout answers a different one.',
		de: 'Fänge pro Monat nach Zugstrategie als gestapelte, 100-%-gestapelte und gruppierte Balken: drei Fragen, und jede Anordnung beantwortet eine andere.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.map' },
		{ lib: 'pandas', api: 'DataFrame.set_index' },
		{ lib: 'pandas', api: 'Series.dt.month' },
		{ lib: 'pandas', api: 'crosstab' },
		{ lib: 'pandas', api: 'DataFrame.sort_values' },
		{ lib: 'pandas', api: 'DataFrame.astype' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'matplotlib', api: 'figure.Figure.tight_layout' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'histplot' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.DataFrameGroupBy.size' },
		{ lib: 'pandas', api: 'DataFrame.unstack' },
		{ lib: 'pandas', api: 'DataFrame.div' },
		{ lib: 'pandas', api: 'DataFrame.sum' },
		{ lib: 'pandas', api: 'Series.reset_index' },
		{ lib: 'pandas', api: 'api.typing.SeriesGroupBy.transform' },
		{ lib: 'pandas', api: 'Series.unique' },
		{ lib: 'pandas', api: 'Series.dropna' },
		{ lib: 'matplotlib', api: 'axes.Axes.bar' },
		{ lib: 'matplotlib', api: 'axes.Axes.legend' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xlabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylim' },
		{ lib: 'plotly', api: 'express.bar' },
		{ lib: 'plotly', api: 'graph_objects.Figure#update_xaxes' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', guide: 'marks/bar' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', api: 'channels/Y' },
		{ lib: 'altair', guide: 'customization' }
	],
	related: ['choosing/comparison', 'perception/encoding-ranking']
} satisfies ModuleMetaInput;
