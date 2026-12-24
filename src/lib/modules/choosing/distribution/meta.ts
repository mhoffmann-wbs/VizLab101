import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 20,
	title: {
		en: 'Looking at a distribution',
		de: 'Eine Verteilung ansehen'
	},
	summary: {
		en: 'The wings of 265 whitethroats as strip plot, histogram, density curve, box plot and ECDF: four questions, and each chart answers a different one.',
		de: 'Die Flügel von 265 Dorngrasmücken und Klappergrasmücken als Streifendiagramm, Histogramm, Dichtekurve, Boxplot und ECDF: vier Fragen, und jedes Diagramm beantwortet eine andere.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.isin' },
		{ lib: 'pandas', api: 'Series.describe' },
		{ lib: 'pandas', api: 'Series.round' },
		{ lib: 'pandas', api: 'Series.mean' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'figure.Figure.tight_layout' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'stripplot' },
		{ lib: 'seaborn', api: 'histplot' },
		{ lib: 'seaborn', api: 'kdeplot' },
		{ lib: 'seaborn', api: 'boxplot' },
		{ lib: 'seaborn', api: 'ecdfplot' },
		{ lib: 'seaborn', guide: 'tutorial/distributions' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'Series.dropna' },
		{ lib: 'pandas', api: 'Series.unique' },
		{ lib: 'matplotlib', api: 'axes.Axes.boxplot' },
		{ lib: 'matplotlib', api: 'axes.Axes.invert_yaxis' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xlabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'plotly', api: 'express.box' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', guide: 'marks/boxplot' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', api: 'channels/X' },
		{ lib: 'altair', api: 'core/Scale' },
		{ lib: 'altair', guide: 'customization' }
	],
	related: ['why-look/first-look', 'choosing/comparison']
} satisfies ModuleMetaInput;
