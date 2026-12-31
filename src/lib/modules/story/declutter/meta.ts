import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 20,
	title: {
		en: 'Declutter: remove what doesn’t carry data',
		de: 'Entrümpeln: Weg mit allem, was keine Daten trägt'
	},
	summary: {
		en: 'Captures per net as matplotlib draws it with a label per bar: a frame, a grid on both axes, a legend that repeats the axis, ten colours for twelve nets. Remove one thing at a time, from 95 elements besides the bars to 26, and see what each step was doing. The same clean chart in matplotlib, seaborn, plotly and Altair.',
		de: 'Fänge pro Netz, wie matplotlib sie mit einem Label pro Balken zeichnet: ein Rahmen, ein Gitter auf beiden Achsen, eine Legende, die die Achse wiederholt, zehn Farben für zwölf Netze. Entferne eins nach dem anderen, von 95 Elementen außer den Balken auf 26, und sieh, was jeder Schritt tat. Dasselbe aufgeräumte Diagramm in matplotlib, seaborn, plotly und Altair.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.value_counts' },
		{ lib: 'pandas', api: 'Series.sort_index' },
		{ lib: 'pandas', api: 'Series.items' },
		{ lib: 'pandas', api: 'Series.reset_index' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.bar' },
		{ lib: 'matplotlib', api: 'axes.Axes.grid' },
		{ lib: 'matplotlib', api: 'axes.Axes.legend' },
		{ lib: 'matplotlib', api: 'axes.Axes.set' },
		{ lib: 'matplotlib', api: 'axes.Axes.bar_label' },
		{ lib: 'matplotlib', api: 'spines#Spine' },
		{ lib: 'matplotlib', api: 'artist.Artist.set_visible' },
		{ lib: 'matplotlib', api: 'axes.Axes.tick_params' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xlabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'barplot' },
		{ lib: 'seaborn', api: 'despine' },
		{ lib: 'plotly', api: 'express.bar' },
		{ lib: 'plotly', api: 'graph_objects.Figure#update_traces' },
		{ lib: 'plotly', api: 'graph_objects.Figure#update_yaxes' },
		{ lib: 'plotly', api: 'graph_objects.Figure#update_xaxes' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', api: 'channels/X' },
		{ lib: 'altair', api: 'channels/Y' },
		{ lib: 'altair', api: 'core/Axis' },
		{ lib: 'altair', api: 'core/TitleParams' },
		{ lib: 'altair', guide: 'marks/bar' },
		{ lib: 'altair', guide: 'marks/text' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', guide: 'compound_charts' },
		{ lib: 'altair', guide: 'customization' }
	],
	related: [
		'story/title-states-finding',
		'matplotlib/figure-and-axes',
		'matplotlib/styling-rcparams',
		'colour/grey-plus-one'
	]
} satisfies ModuleMetaInput;
