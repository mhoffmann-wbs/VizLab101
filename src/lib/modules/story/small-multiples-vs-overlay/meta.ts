import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 50,
	title: {
		en: 'Small multiples or one chart?',
		de: 'Kleine Vielfache oder ein Diagramm?'
	},
	summary: {
		en: 'Twelve nets as one tangle of lines or as twelve panels on a shared axis: three to a row gives a row per habitat, and the other eleven nets in grey behind each panel show where it sits among them. One table with every net in every panel draws the context in all four libraries.',
		de: 'Zwölf Netze als ein Knäuel von Linien oder als zwölf Panels auf einer gemeinsamen Achse: Drei pro Zeile ergeben eine Zeile pro Lebensraum, und die anderen elf Netze grau hinter jedem Panel zeigen, wo es unter ihnen liegt. Eine Tabelle mit jedem Netz in jedem Panel zeichnet den Kontext in allen vier Bibliotheken.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.dt.month' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.DataFrameGroupBy.size' },
		{ lib: 'pandas', api: 'Series.unstack' },
		{ lib: 'pandas', api: 'Series.reset_index' },
		{ lib: 'pandas', api: 'DataFrame.merge' },
		{ lib: 'pandas', api: 'DataFrame.drop_duplicates' },
		{ lib: 'pandas', api: 'DataFrame.drop' },
		{ lib: 'pandas', api: 'DataFrame.rename' },
		{ lib: 'pandas', api: 'DataFrame.sort_values' },
		{ lib: 'pandas', api: 'DataFrame.plot' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.plot' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.set' },
		{ lib: 'matplotlib', api: 'axes.Axes.legend' },
		{ lib: 'matplotlib', api: 'figure.Figure.suptitle' },
		{ lib: 'matplotlib', api: 'figure.Figure.supylabel' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'relplot' },
		{ lib: 'seaborn', api: 'FacetGrid.set_titles' },
		{ lib: 'seaborn', api: 'FacetGrid.set_axis_labels' },
		{ lib: 'plotly', api: 'express.line' },
		{ lib: 'plotly', api: 'graph_objects.Figure#for_each_annotation' },
		{ lib: 'plotly', guide: 'facet-plots' },
		{ lib: 'plotly', api: 'graph_objects.Figure#update_layout' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', api: 'channels/X' },
		{ lib: 'altair', api: 'channels/Y' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', guide: 'marks/line' },
		{ lib: 'altair', guide: 'transform/filter' },
		{ lib: 'altair', api: 'channels/Facet' },
		{ lib: 'altair', guide: 'compound_charts' },
		{ lib: 'altair', guide: 'customization' }
	],
	related: ['grammar/facets', 'colour/grey-plus-one', 'story/highlight', 'seaborn/figure-level']
} satisfies ModuleMetaInput;
