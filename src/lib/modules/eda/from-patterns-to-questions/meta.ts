import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 80,
	title: {
		en: 'From patterns to questions: say exactly what you compare',
		de: 'Von Mustern zu Fragen: Sag genau, was du vergleichst'
	},
	summary: {
		en: 'A pattern is something you saw; a question says what to compare with what. Per 100 net-hours, 14 October stays the busiest day by far. Do easterlies bring migrants on other days too? Asked loosely, the answer is "hardly": 1.09 times as many. Asked precisely (the months migrants pass, each day against its month, the wind of the day before, the fall left out), days after an easterly catch 1.57 times as many as the rest.',
		de: 'Ein Muster ist etwas, das du gesehen hast; eine Frage sagt, was du womit vergleichst. Pro 100 Netzstunden bleibt der 14. Oktober mit Abstand der stärkste Tag. Bringt Ostwind auch an anderen Tagen Zugvögel? Locker gefragt lautet die Antwort „kaum“: 1,09-mal so viele. Genau gefragt (die Monate des Zugs, jeder Tag gegen seinen Monat, der Wind des Vortags, der Fall weggelassen) fangen Tage nach Ostwind 1,57-mal so viele wie der Rest.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'DataFrame.merge' },
		{ lib: 'pandas', api: 'DataFrame.set_index' },
		{ lib: 'pandas', api: 'Series.dt.normalize' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.SeriesGroupBy.sum' },
		{ lib: 'pandas', api: 'api.typing.DataFrameGroupBy.size' },
		{ lib: 'pandas', api: 'Series.to_frame' },
		{ lib: 'pandas', api: 'Series.reindex' },
		{ lib: 'pandas', api: 'DataFrame.nlargest' },
		{ lib: 'pandas', api: 'DataFrame.median' },
		{ lib: 'pandas', api: 'Series.shift' },
		{ lib: 'pandas', api: 'DatetimeIndex.month' },
		{ lib: 'pandas', api: 'Series.isin' },
		{ lib: 'pandas', api: 'DataFrame.drop' },
		{ lib: 'pandas', api: 'to_datetime' },
		{ lib: 'pandas', api: 'api.typing.SeriesGroupBy.transform' },
		{ lib: 'pandas', api: 'api.typing.SeriesGroupBy.agg' },
		{ lib: 'pandas', api: 'Series.unstack' },
		{ lib: 'pandas', api: 'DataFrame.round' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.axhline' },
		{ lib: 'matplotlib', api: 'axes.Axes.set' },
		{ lib: 'seaborn', api: 'stripplot' },
		{ lib: 'seaborn', api: 'pointplot' }
	],
	related: ['eda/eda-workflow', 'eda/time-patterns', 'eda/place']
} satisfies ModuleMetaInput;
