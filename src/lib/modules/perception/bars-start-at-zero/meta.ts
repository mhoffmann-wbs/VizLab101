import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 30,
	title: {
		en: 'Why bars start at zero',
		de: 'Warum Balken bei null beginnen'
	},
	summary: {
		en: 'Fat robins weigh 18 % more than lean ones. Cut the bars’ axis at 16.5 g and they look six times as heavy; dots on the same axis tell the truth.',
		de: 'Fette Rotkehlchen wiegen 18 % mehr als magere. Schneid die Achse der Balken bei 16,5 g ab, und sie wirken sechsmal so schwer; Punkte auf derselben Achse sagen die Wahrheit.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.isin' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.SeriesGroupBy.mean' },
		{ lib: 'pandas', api: 'Series.round' },
		{ lib: 'pandas', api: 'Index.astype' },
		{ lib: 'pandas', api: 'Series.dropna' },
		{ lib: 'pandas', api: 'Series.unique' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.bar' },
		{ lib: 'matplotlib', api: 'axes.Axes.plot' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylim' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xlabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'barplot' },
		{ lib: 'seaborn', api: 'pointplot' },
		{ lib: 'plotly', api: 'express.bar' },
		{ lib: 'plotly', api: 'graph_objects.Figure#update_xaxes' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', guide: 'marks/bar' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', api: 'channels/Y' },
		{ lib: 'altair', api: 'core/Scale' },
		{ lib: 'altair', guide: 'customization' }
	],
	related: ['perception/encoding-ranking', 'choosing/comparison']
} satisfies ModuleMetaInput;
