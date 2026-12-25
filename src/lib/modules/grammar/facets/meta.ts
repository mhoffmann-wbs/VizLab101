import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 40,
	title: {
		en: 'Facets',
		de: 'Facetten'
	},
	summary: {
		en: 'One small panel per category instead of one colour per category: the captures per month of three migration strategies, overlaid or side by side, on one y scale or on three.',
		de: 'Ein kleines Panel pro Kategorie statt einer Farbe pro Kategorie: die Fänge pro Monat dreier Zugstrategien, übereinander oder nebeneinander, auf einer y-Skala oder auf dreien.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.map' },
		{ lib: 'pandas', api: 'DataFrame.set_index' },
		{ lib: 'pandas', api: 'Series.dt.month' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.DataFrameGroupBy.size' },
		{ lib: 'pandas', api: 'Series.unstack' },
		{ lib: 'pandas', api: 'Series.reset_index' },
		{ lib: 'pandas', api: 'DataFrame.to_string' },
		{ lib: 'pandas', api: 'Series.dropna' },
		{ lib: 'pandas', api: 'Series.unique' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.plot' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xlabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylim' },
		{ lib: 'matplotlib', api: 'figure.Figure.suptitle' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'relplot' },
		{ lib: 'seaborn', api: 'FacetGrid' },
		{ lib: 'seaborn', api: 'FacetGrid.set_ylabels' },
		{ lib: 'plotly', api: 'express.line' },
		{ lib: 'plotly', guide: 'facet-plots' },
		{ lib: 'plotly', api: 'graph_objects.Figure#update_yaxes' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', guide: 'marks/line' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', api: 'channels/Y' },
		{ lib: 'altair', api: 'channels/Column' },
		{ lib: 'altair', guide: 'compound_charts' },
		{ lib: 'altair', guide: 'scale_resolve' }
	],
	related: ['grammar/stat-transforms', 'colour/grey-plus-one', 'choosing/change-over-time']
} satisfies ModuleMetaInput;
