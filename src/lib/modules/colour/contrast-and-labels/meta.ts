import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 50,
	title: {
		en: 'Contrast and labels',
		de: 'Kontrast und Beschriftungen'
	},
	summary: {
		en: 'Numbers written on a viridis heatmap: in black, 59 of 72 vanish on the dark cells, and even seaborn’s and plotly’s own rules leave eight or nine below 4.5:1. The better of black and white never does.',
		de: 'Zahlen auf einer viridis-Heatmap: in Schwarz verschwinden 59 von 72 auf den dunklen Zellen, und selbst die eigenen Regeln von seaborn und plotly lassen acht oder neun unter 4,5:1. Das Bessere von Schwarz und Weiß nie.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.dt.month' },
		{ lib: 'pandas', api: 'Series.isin' },
		{ lib: 'pandas', api: 'crosstab' },
		{ lib: 'pandas', api: 'DataFrame.to_numpy' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.imshow' },
		{ lib: 'matplotlib', api: 'axes.Axes.text' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xticks' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_yticks' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xlabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'figure.Figure.colorbar' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'matplotlib', guide: 'users/explain/colors/colormaps' },
		{ lib: 'matplotlib', guide: 'users/explain/colors/colormapnorms' },
		{ lib: 'seaborn', api: 'heatmap' },
		{ lib: 'plotly', api: 'express.imshow' },
		{ lib: 'plotly', api: 'graph_objects.Figure#update_xaxes' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', api: 'channels/Color' },
		{ lib: 'altair', api: 'core/Scale' },
		{ lib: 'altair', api: 'api/condition' },
		{ lib: 'altair', api: 'api/value' },
		{ lib: 'altair', guide: 'transform/aggregate' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', guide: 'marks/rect' },
		{ lib: 'altair', guide: 'marks/text' },
		{ lib: 'altair', guide: 'compound_charts' },
		{ lib: 'altair', guide: 'customization' }
	],
	related: [
		'colour/perceptual-uniformity',
		'colour/palette-types',
		'colour/colour-vision-deficiency'
	]
} satisfies ModuleMetaInput;
