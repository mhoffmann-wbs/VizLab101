import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 30,
	title: {
		en: 'Subplots and layout',
		de: 'Subplots und Layout'
	},
	summary: {
		en: 'Four panels on one figure: a grid of Axes from plt.subplots or a named mosaic, and a layout engine that makes room for the text around each one. Without it, titles run into tick labels.',
		de: 'Vier Panels auf einer Figure: ein Raster von Axes aus plt.subplots oder ein benanntes Mosaik, und eine Layout-Engine, die Platz für den Text um jede Axes schafft. Ohne sie laufen Titel in Tick-Labels.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.DataFrameGroupBy.size' },
		{ lib: 'matplotlib', guide: 'users/explain/axes/arranging_axes' },
		{ lib: 'matplotlib', guide: 'users/explain/axes/mosaic' },
		{ lib: 'matplotlib', guide: 'users/explain/axes/constrainedlayout_guide' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'pyplot.subplot_mosaic' },
		{ lib: 'matplotlib', api: 'figure.Figure.subplots_adjust' },
		{ lib: 'matplotlib', api: 'figure.Figure.tight_layout' },
		{ lib: 'matplotlib', api: 'axes.Axes.get_subplotspec' },
		{ lib: 'matplotlib', api: 'axes.Axes.plot' },
		{ lib: 'matplotlib', api: 'axes.Axes.hist' },
		{ lib: 'matplotlib', api: 'axes.Axes.barh' },
		{ lib: 'matplotlib', api: 'axes.Axes.bar' },
		{ lib: 'matplotlib', api: 'axes.Axes.set' },
		{ lib: 'matplotlib', api: 'figure.Figure.draw_without_rendering' },
		{ lib: 'matplotlib', api: 'axes.Axes.get_position' },
		{ lib: 'matplotlib', api: 'artist.Artist.get_window_extent' },
		{ lib: 'matplotlib', api: 'pyplot.show' }
	],
	related: ['matplotlib/figure-and-axes', 'matplotlib/pyplot-vs-object', 'grammar/facets']
} satisfies ModuleMetaInput;
