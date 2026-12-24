import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 40,
	title: {
		en: 'Grey plus one',
		de: 'Grau plus eins'
	},
	summary: {
		en: 'Twelve nets in twelve colours hide the one that matters: matplotlib even paints N08 grey. Draw the others in grey and the one in colour, wider, on top and named, and the reed net’s summer lead shows at a glance.',
		de: 'Zwölf Netze in zwölf Farben verstecken das eine, um das es geht: matplotlib malt N08 sogar grau. Zeichne die anderen grau und das eine farbig, breiter, obenauf und beschriftet, und der Sommervorsprung des Schilfnetzes ist auf einen Blick zu sehen.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.dt.month' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.DataFrameGroupBy.size' },
		{ lib: 'pandas', api: 'Series.unstack' },
		{ lib: 'pandas', api: 'Series.reset_index' },
		{ lib: 'pandas', api: 'Series.last_valid_index' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.plot' },
		{ lib: 'matplotlib', api: 'axes.Axes.annotate' },
		{ lib: 'matplotlib', api: 'axes.Axes.legend' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xlabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'lineplot' },
		{ lib: 'plotly', api: 'express.line' },
		{ lib: 'plotly', api: 'graph_objects.Figure#update_traces' },
		{ lib: 'plotly', api: 'graph_objects.Figure#add_scatter' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', api: 'channels/Y' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', guide: 'marks/line' },
		{ lib: 'altair', guide: 'transform/filter' },
		{ lib: 'altair', guide: 'compound_charts' },
		{ lib: 'altair', guide: 'customization' }
	],
	related: ['perception/preattentive', 'colour/colour-vision-deficiency', 'colour/palette-types']
} satisfies ModuleMetaInput;
