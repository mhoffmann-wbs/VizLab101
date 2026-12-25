import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 10,
	title: {
		en: 'Figure and Axes',
		de: 'Figure und Axes'
	},
	summary: {
		en: 'The Figure is the page, the Axes the plot on it, and everything you see is an artist you can reach from them. Resize the figure and watch what is measured in fractions, what in points and what in pixels.',
		de: 'Die Figure ist die Seite, die Axes das Diagramm darauf, und alles, was du siehst, ist ein Artist, den du von dort aus erreichst. Ändere die Größe der Figure und sieh, was in Anteilen, was in Punkten und was in Pixeln gemessen wird.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.map' },
		{ lib: 'pandas', api: 'DataFrame.set_index' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.DataFrameGroupBy.size' },
		{ lib: 'pandas', api: 'Series.unstack' },
		{ lib: 'matplotlib', guide: 'users/explain/quick_start' },
		{ lib: 'matplotlib', guide: 'gallery/showcase/anatomy' },
		{ lib: 'matplotlib', guide: 'users/explain/figure/figure_intro' },
		{ lib: 'matplotlib', guide: 'users/explain/artists/artist_intro' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.plot' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xlabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.legend' },
		{ lib: 'matplotlib', api: 'figure.Figure.draw_without_rendering' },
		{ lib: 'matplotlib', api: 'figure.Figure.get_size_inches' },
		{ lib: 'matplotlib', api: 'axes.Axes.get_position' },
		{ lib: 'matplotlib', api: 'axes.Axes.get_children' },
		{ lib: 'matplotlib', api: 'axes.Axes.get_xlim' },
		{ lib: 'matplotlib', api: 'axes.Axes.get_xticks' },
		{ lib: 'matplotlib', api: 'artist.Artist.get_window_extent' },
		{ lib: 'matplotlib', api: 'artist.Artist.set_visible' },
		{ lib: 'matplotlib', guide: 'gallery/spines/spines' },
		{ lib: 'matplotlib', api: 'pyplot.show' }
	],
	related: ['grammar/facets', 'grammar/layers', 'why-look/first-look']
} satisfies ModuleMetaInput;
