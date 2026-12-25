import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 20,
	title: {
		en: 'Scales',
		de: 'Skalen'
	},
	summary: {
		en: 'A scale is the function from a column’s values to a channel: km to pixels. A log scale gives every tenfold step the same width, and has no place for 0.',
		de: 'Eine Skala ist die Funktion von den Werten einer Spalte zu einem Kanal: km zu Pixeln. Eine Log-Skala gibt jedem Zehnfachen dieselbe Breite und hat keinen Platz für die 0.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.scatter' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xlabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xscale' },
		{ lib: 'matplotlib', api: 'axes.Axes.get_xscale' },
		{ lib: 'matplotlib', api: 'axes.Axes.get_xlim' },
		{ lib: 'matplotlib', api: 'axes.Axes.set' },
		{ lib: 'matplotlib', guide: 'users/explain/axes/axes_scales' },
		{ lib: 'matplotlib', guide: 'users/explain/artists/transforms_tutorial' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'scatterplot' },
		{ lib: 'plotly', api: 'express.scatter' },
		{ lib: 'plotly', guide: 'log-plot' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', guide: 'marks/point' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', api: 'channels/X' },
		{ lib: 'altair', api: 'core/Scale' },
		{ lib: 'altair', guide: 'customization' }
	],
	related: ['grammar/data-aesthetics-marks', 'perception/bars-start-at-zero']
} satisfies ModuleMetaInput;
