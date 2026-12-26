import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 60,
	title: {
		en: 'Saving figures',
		de: 'Abbildungen speichern'
	},
	summary: {
		en: 'The panel shows the whole figure; the file savefig writes may not. Save the season’s figure with its legend outside the Axes three ways, at four dpi, as PNG, SVG or PDF, and see what reaches the file.',
		de: 'Das Panel zeigt die ganze Figure, die Datei von savefig vielleicht nicht. Speicher die Figure der Saison mit der Legende außerhalb der Axes auf drei Arten, mit vier dpi-Werten, als PNG, SVG oder PDF, und sieh, was in der Datei ankommt.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.map' },
		{ lib: 'pandas', api: 'DataFrame.set_index' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.DataFrameGroupBy.size' },
		{ lib: 'pandas', api: 'Series.unstack' },
		{ lib: 'matplotlib', api: 'figure.Figure.savefig' },
		{ lib: 'matplotlib', api: 'pyplot.savefig' },
		{ lib: 'matplotlib', api: 'pyplot.close' },
		{ lib: 'matplotlib', api: 'pyplot.imread' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.plot' },
		{ lib: 'matplotlib', api: 'axes.Axes.legend' },
		{ lib: 'matplotlib', api: 'axes.Axes.get_legend' },
		{ lib: 'matplotlib', api: 'artist.Artist.get_window_extent' },
		{ lib: 'matplotlib', api: 'figure.Figure.get_tightbbox' },
		{ lib: 'matplotlib', api: 'figure.Figure.get_size_inches' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'matplotlib', guide: 'users/explain/figure/figure_intro' },
		{ lib: 'matplotlib', guide: 'users/explain/axes/legend_guide' },
		{ lib: 'matplotlib', guide: 'users/explain/axes/constrainedlayout_guide' }
	],
	related: [
		'matplotlib/figure-and-axes',
		'matplotlib/subplots-layout',
		'matplotlib/pyplot-vs-object'
	]
} satisfies ModuleMetaInput;
