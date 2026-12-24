import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 10,
	title: {
		en: 'Palette types: categorical, sequential, diverging',
		de: 'Palettentypen: kategorial, sequenziell, divergierend'
	},
	summary: {
		en: 'The season as a calendar, coloured three ways: captures per day, the east wind, the leading group of migrants. Each needs a different kind of palette, and the wrong one tells a story the data doesn’t.',
		de: 'Die Saison als Kalender, dreimal eingefärbt: Fänge pro Tag, der Ostwind, die führende Zugvogelgruppe. Jede braucht eine andere Art Palette, und die falsche erzählt etwas, das nicht in den Daten steht.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.map' },
		{ lib: 'pandas', api: 'DataFrame.set_index' },
		{ lib: 'pandas', api: 'crosstab' },
		{ lib: 'pandas', api: 'Series.dt.normalize' },
		{ lib: 'pandas', api: 'DataFrame.sum' },
		{ lib: 'pandas', api: 'DataFrame.idxmax' },
		{ lib: 'pandas', api: 'Series.idxmax' },
		{ lib: 'pandas', api: 'Series.max' },
		{ lib: 'pandas', api: 'Series.value_counts' },
		{ lib: 'pandas', api: 'DataFrame.loc' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.SeriesGroupBy.first' },
		{ lib: 'pandas', api: 'DataFrame.unstack' },
		{ lib: 'pandas', api: 'Series.dt.month' },
		{ lib: 'pandas', api: 'Series.isin' },
		{ lib: 'matplotlib', guide: 'users/explain/colors/colormaps' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.imshow' },
		{ lib: 'matplotlib', api: 'colors.CenteredNorm' },
		{ lib: 'matplotlib', api: 'colors.ListedColormap' },
		{ lib: 'matplotlib', api: 'figure.Figure.colorbar' },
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
		{ lib: 'plotly', guide: 'colorscales' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', api: 'channels/Color' },
		{ lib: 'altair', api: 'core/Scale' },
		{ lib: 'altair', guide: 'marks/rect' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', guide: 'customization' }
	],
	related: ['perception/encoding-ranking', 'choosing/change-over-time']
} satisfies ModuleMetaInput;
