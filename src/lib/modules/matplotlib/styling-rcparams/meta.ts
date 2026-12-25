import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 40,
	title: {
		en: 'Style sheets and rcParams',
		de: 'Style-Sheets und rcParams'
	},
	summary: {
		en: 'Every colour, line width and font size matplotlib draws comes from rcParams, its table of defaults, and a style sheet is a set of them. They are read when each artist is made, so a style set after plt.subplots misses the Axes.',
		de: 'Jede Farbe, Linienbreite und Schriftgröße, die matplotlib zeichnet, kommt aus den rcParams, seiner Tabelle der Voreinstellungen, und ein Style-Sheet ist ein Satz davon. Gelesen werden sie, wenn ein Artist entsteht, deshalb verfehlt ein Style nach plt.subplots die Axes.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.map' },
		{ lib: 'pandas', api: 'DataFrame.set_index' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.DataFrameGroupBy.size' },
		{ lib: 'pandas', api: 'Series.unstack' },
		{ lib: 'matplotlib', guide: 'users/explain/customizing' },
		{ lib: 'matplotlib', guide: 'gallery/style_sheets/style_sheets_reference' },
		{ lib: 'matplotlib', api: 'style#use' },
		{ lib: 'matplotlib', api: 'style#context' },
		{ lib: 'matplotlib', api: 'matplotlib_configuration#rc_context' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.plot' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xlabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.legend' },
		{ lib: 'matplotlib', api: 'axes.Axes.get_lines' },
		{ lib: 'matplotlib', api: 'axes.Axes.get_facecolor' },
		{ lib: 'matplotlib', api: 'axis.Axis.get_gridlines' },
		{ lib: 'matplotlib', api: 'axis.Axis.get_ticklabels' },
		{ lib: 'matplotlib', api: 'artist.Artist.get_visible' },
		{ lib: 'matplotlib', api: 'lines.Line2D#get_color' },
		{ lib: 'matplotlib', api: 'lines.Line2D#get_linewidth' },
		{ lib: 'matplotlib', api: 'text#Text.get_fontsize' },
		{ lib: 'matplotlib', api: 'colors.to_hex' },
		{ lib: 'matplotlib', api: 'pyplot.show' }
	],
	related: ['matplotlib/figure-and-axes', 'colour/palette-types', 'matplotlib/subplots-layout']
} satisfies ModuleMetaInput;
