import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 30,
	title: {
		en: 'Colour vision deficiency',
		de: 'Farbsehschwäche'
	},
	summary: {
		en: 'Three migration strategies in three colours, as about one man in twelve sees them. Under protanopia matplotlib’s orange and green become the same olive; seaborn’s "colorblind" palette and labels at the lines keep the chart readable.',
		de: 'Drei Zugstrategien in drei Farben, so wie etwa jeder zwölfte Mann sie sieht. Bei Protanopie werden Orange und Grün von matplotlib zum selben Oliv; die Palette „colorblind“ von seaborn und Beschriftungen an den Linien halten das Diagramm lesbar.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.map' },
		{ lib: 'pandas', api: 'DataFrame.set_index' },
		{ lib: 'pandas', api: 'Series.dt.normalize' },
		{ lib: 'pandas', api: 'Series.dt.month' },
		{ lib: 'pandas', api: 'crosstab' },
		{ lib: 'pandas', api: 'DataFrame.asfreq' },
		{ lib: 'pandas', api: 'DataFrame.rolling' },
		{ lib: 'pandas', api: 'api.typing.Rolling.mean' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.DataFrameGroupBy.size' },
		{ lib: 'pandas', api: 'Series.reset_index' },
		{ lib: 'pandas', api: 'Series.idxmax' },
		{ lib: 'pandas', api: 'Series.max' },
		{ lib: 'matplotlib', guide: 'users/explain/colors/colors' },
		{ lib: 'matplotlib', api: 'colors.to_rgb' },
		{ lib: 'matplotlib', api: 'colors.to_hex' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.plot' },
		{ lib: 'matplotlib', api: 'axes.Axes.annotate' },
		{ lib: 'matplotlib', api: 'axes.Axes.legend' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xlabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'matplotlib', api: 'figure.Figure.tight_layout' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'lineplot' },
		{ lib: 'seaborn', api: 'color_palette' },
		{ lib: 'seaborn', guide: 'tutorial/color_palettes' },
		{ lib: 'plotly', api: 'express.line' },
		{ lib: 'plotly', guide: 'discrete-color' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', api: 'channels/Y' },
		{ lib: 'altair', api: 'channels/Color' },
		{ lib: 'altair', api: 'core/Scale' },
		{ lib: 'altair', guide: 'marks/line' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', guide: 'customization' }
	],
	related: ['colour/palette-types', 'colour/perceptual-uniformity', 'perception/preattentive']
} satisfies ModuleMetaInput;
