import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 20,
	title: {
		en: 'Dual axes: two scales, any crossing you like',
		de: 'Zwei y-Achsen: zwei Skalen, jede Kreuzung, die du willst'
	},
	summary: {
		en: 'Captures and temperature per month on twin y axes cross three times by matplotlib’s choice. Move the right axis and they meet in May, in August or in any month you name, and only some of those axes give the trick away. Two panels on one x axis have nothing to cross.',
		de: 'Fänge und Temperatur pro Monat auf zwei y-Achsen kreuzen sich nach Wahl von matplotlib dreimal. Verschieb die rechte Achse, und sie treffen sich im Mai, im August oder in jedem Monat, den du nennst, und nur manche dieser Achsen verraten den Trick. Zwei Felder auf einer x-Achse haben nichts, was sich kreuzen könnte.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'Series.dt.month' },
		{ lib: 'pandas', api: 'api.typing.DataFrameGroupBy.size' },
		{ lib: 'pandas', api: 'api.typing.SeriesGroupBy.mean' },
		{ lib: 'pandas', api: 'Series.to_frame' },
		{ lib: 'pandas', api: 'DataFrame.join' },
		{ lib: 'pandas', api: 'DataFrame.rename' },
		{ lib: 'pandas', api: 'DataFrame.rename_axis' },
		{ lib: 'pandas', api: 'DataFrame.round' },
		{ lib: 'pandas', api: 'Series.corr' },
		{ lib: 'pandas', api: 'DataFrame.loc' },
		{ lib: 'pandas', api: 'Series.min' },
		{ lib: 'pandas', api: 'Series.max' },
		{ lib: 'pandas', api: 'DataFrame.reset_index' },
		{ lib: 'pandas', api: 'DataFrame.melt' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.plot' },
		{ lib: 'matplotlib', api: 'axes.Axes.twinx' },
		{ lib: 'matplotlib', api: 'axes.Axes.get_ylim' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylim' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'figure.Figure.suptitle' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'relplot' },
		{ lib: 'seaborn', api: 'FacetGrid.set_titles' },
		{ lib: 'plotly', api: 'express.line' },
		{ lib: 'plotly', api: 'graph_objects.Figure#update_yaxes' },
		{ lib: 'plotly', guide: 'facet-plots' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', guide: 'marks/line' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', api: 'channels/X' },
		{ lib: 'altair', api: 'channels/Y' },
		{ lib: 'altair', api: 'core/Scale' },
		{ lib: 'altair', guide: 'customization' },
		{ lib: 'altair', guide: 'compound_charts' },
		{ lib: 'altair', guide: 'scale_resolve' }
	],
	related: ['honest/truncated-axes', 'story/small-multiples-vs-overlay', 'choosing/relationship']
} satisfies ModuleMetaInput;
