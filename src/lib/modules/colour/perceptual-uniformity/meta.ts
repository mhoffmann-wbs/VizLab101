import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 20,
	title: {
		en: 'Perceptual uniformity: viridis vs. jet',
		de: 'Wahrnehmungsgleichmäßigkeit: viridis gegen jet'
	},
	summary: {
		en: 'The year’s temperature rises and falls smoothly. The rainbow map jet paints borders into it, and in grey it makes the warmest day look like a winter one. Viridis changes in even steps of lightness.',
		de: 'Die Temperatur des Jahres steigt und fällt gleichmäßig. Die Regenbogen-Colormap jet malt Grenzen hinein, und in Grau lässt sie den wärmsten Tag wie einen Wintertag aussehen. Viridis ändert sich in gleichmäßigen Helligkeitsstufen.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series' },
		{ lib: 'pandas', api: 'Series.dt.month' },
		{ lib: 'pandas', api: 'Series.dt.day' },
		{ lib: 'pandas', api: 'DataFrame.pivot_table' },
		{ lib: 'pandas', api: 'Series.min' },
		{ lib: 'pandas', api: 'Series.max' },
		{ lib: 'pandas', api: 'Series.iloc' },
		{ lib: 'pandas', api: 'Series.idxmax' },
		{ lib: 'matplotlib', guide: 'users/explain/colors/colormaps' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.imshow' },
		{ lib: 'matplotlib', api: 'figure.Figure.colorbar' },
		{ lib: 'matplotlib', api: 'axes.Axes.plot' },
		{ lib: 'matplotlib', api: 'axes.Axes.legend' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xticks' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_yticks' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xlabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'heatmap' },
		{ lib: 'seaborn', guide: 'tutorial/color_palettes' },
		{ lib: 'plotly', api: 'express.imshow' },
		{ lib: 'plotly', api: 'graph_objects.Figure#update_xaxes' },
		{ lib: 'plotly', api: 'graph_objects.Figure#update_yaxes' },
		{ lib: 'plotly', guide: 'colorscales' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', api: 'channels/Color' },
		{ lib: 'altair', api: 'core/Scale' },
		{ lib: 'altair', guide: 'marks/rect' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', guide: 'customization' }
	],
	related: ['colour/palette-types', 'perception/encoding-ranking']
} satisfies ModuleMetaInput;
