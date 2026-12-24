import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 50,
	title: {
		en: 'Showing change over time',
		de: 'Veränderung über die Zeit zeigen'
	},
	summary: {
		en: 'Captures per day through the season: the raw line, a 7-day mean, one line per strategy. Each view answers a different question, and a day without a row is not a zero.',
		de: 'Fänge pro Tag über die Saison: die rohe Linie, ein 7-Tage-Mittel, eine Linie pro Strategie. Jede Ansicht beantwortet eine andere Frage, und ein Tag ohne Zeile ist keine Null.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.map' },
		{ lib: 'pandas', api: 'DataFrame.set_index' },
		{ lib: 'pandas', api: 'DataFrame.resample' },
		{ lib: 'pandas', api: 'api.typing.DataFrameGroupBy.size' },
		{ lib: 'pandas', api: 'Series.nlargest' },
		{ lib: 'pandas', api: 'Series.rolling' },
		{ lib: 'pandas', api: 'DataFrame.rolling' },
		{ lib: 'pandas', api: 'api.typing.Rolling.mean' },
		{ lib: 'pandas', api: 'Series.dt.normalize' },
		{ lib: 'pandas', api: 'crosstab' },
		{ lib: 'pandas', api: 'DataFrame.asfreq' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'Series.reset_index' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.plot' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.legend' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xlabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'matplotlib', api: 'figure.Figure.tight_layout' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'lineplot' },
		{ lib: 'plotly', api: 'express.line' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', guide: 'marks/line' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', api: 'channels/Y' },
		{ lib: 'altair', guide: 'customization' }
	],
	related: ['choosing/composition', 'why-look/questions-to-charts']
} satisfies ModuleMetaInput;
