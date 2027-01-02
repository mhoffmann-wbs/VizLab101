import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 10,
	title: {
		en: 'Comparing groups',
		de: 'Gruppen vergleichen'
	},
	summary: {
		en: 'Captures of 25 species as bars: find a species by its place in three orders and time yourself. Sort by value, and turn the bars when the names are long. Then two groupings at once: grouped, stacked or dots.',
		de: 'Die Fänge von 25 Arten als Balken: Finde eine Art über ihren Platz in drei Reihenfolgen und stoppe deine Zeit. Sortiere nach Wert und lege die Balken hin, wenn die Namen lang sind. Dann zwei Gruppierungen zugleich: gruppiert, gestapelt oder als Punkte.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.DataFrameGroupBy.size' },
		{ lib: 'pandas', api: 'Series.sort_values' },
		{ lib: 'pandas', api: 'Series.reset_index' },
		{ lib: 'pandas', api: 'DataFrame.sort_values' },
		{ lib: 'pandas', api: 'Series.value_counts' },
		{ lib: 'pandas', api: 'Series.isin' },
		{ lib: 'pandas', api: 'Series.unique' },
		{ lib: 'pandas', api: 'Series.dropna' },
		{ lib: 'pandas', api: 'Series.unstack' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.barh' },
		{ lib: 'matplotlib', api: 'axes.Axes.bar' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xticks' },
		{ lib: 'matplotlib', api: 'axes.Axes.legend' },
		{ lib: 'matplotlib', api: 'axes.Axes.invert_yaxis' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xlabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'countplot' },
		{ lib: 'plotly', api: 'express.bar' },
		{ lib: 'plotly', api: 'graph_objects.Figure#update_yaxes' },
		{ lib: 'plotly', api: 'graph_objects.Figure#update_layout' },
		{ lib: 'plotly', guide: 'horizontal-bar-charts' },
		{ lib: 'plotly', guide: 'bar-charts' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', guide: 'marks/bar' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', api: 'channels/X' },
		{ lib: 'altair', api: 'channels/Y' },
		{ lib: 'altair', api: 'channels/XOffset' },
		{ lib: 'altair', api: 'channels/Color' },
		{ lib: 'altair', guide: 'encodings/channel_options' },
		{ lib: 'altair', guide: 'customization' }
	],
	related: ['why-look/questions-to-charts', 'perception/encoding-ranking']
} satisfies ModuleMetaInput;
