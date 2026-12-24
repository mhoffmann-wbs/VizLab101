import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 30,
	title: {
		en: 'Looking at a relationship',
		de: 'Einen Zusammenhang ansehen'
	},
	summary: {
		en: 'Wing against mass for robins and redstarts: a scatter plot, one trend line through all birds, then one per species. The one line falls, the two lines rise.',
		de: 'Flügel gegen Masse bei Rotkehlchen und Gartenrotschwänzen: ein Streudiagramm, eine Trendlinie durch alle Vögel, dann eine pro Art. Die eine Linie fällt, die zwei Linien steigen.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.isin' },
		{ lib: 'pandas', api: 'Series.corr' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.legend' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'regplot' },
		{ lib: 'seaborn', api: 'lmplot' },
		{ lib: 'seaborn', guide: 'tutorial/regression' },
		{ lib: 'matplotlib', api: 'axes.Axes.scatter' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xlabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'seaborn', api: 'scatterplot' },
		{ lib: 'seaborn', guide: 'tutorial/relational' },
		{ lib: 'plotly', api: 'express.scatter' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', guide: 'marks/point' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', api: 'channels/X' },
		{ lib: 'altair', api: 'channels/Y' },
		{ lib: 'altair', api: 'core/Scale' },
		{ lib: 'altair', guide: 'customization' }
	],
	related: ['why-look/same-stats', 'why-look/first-look', 'choosing/distribution']
} satisfies ModuleMetaInput;
