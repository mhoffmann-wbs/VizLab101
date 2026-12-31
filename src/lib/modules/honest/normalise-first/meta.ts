import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 30,
	title: {
		en: 'Normalise first: the busiest net is not the best one',
		de: 'Erst normieren: Das vollste Netz ist nicht das beste'
	},
	summary: {
		en: 'N01 caught the most birds, and it was open the longest. Divide by days, hours or metre-hours and the ranking changes each time: N01 goes from 1st to 7th, N08 from 4th to 1st. Normalise before you rank, and say what you divided by.',
		de: 'N01 hat die meisten Vögel gefangen, und es war am längsten offen. Teil durch Tage, Stunden oder Meterstunden, und die Rangfolge ändert sich jedes Mal: N01 geht vom 1. auf den 7. Platz, N08 vom 4. auf den 1. Normier, bevor du rankst, und sag, wodurch du geteilt hast.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'DataFrame.set_index' },
		{ lib: 'pandas', api: 'Series.value_counts' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.DataFrameGroupBy.size' },
		{ lib: 'pandas', api: 'api.typing.SeriesGroupBy.sum' },
		{ lib: 'pandas', api: 'DataFrame.round' },
		{ lib: 'pandas', api: 'DataFrame.rank' },
		{ lib: 'pandas', api: 'DataFrame.astype' },
		{ lib: 'pandas', api: 'Series.sort_values' },
		{ lib: 'pandas', api: 'Series.reset_index' },
		{ lib: 'pandas', api: 'Series.plot.barh' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.bar' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'barplot' },
		{ lib: 'plotly', api: 'express.bar' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', guide: 'marks/bar' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', api: 'channels/X' },
		{ lib: 'altair', api: 'channels/Y' },
		{ lib: 'altair', guide: 'customization' }
	],
	related: ['eda/place', 'perception/encoding-ranking', 'honest/dual-axes']
} satisfies ModuleMetaInput;
