import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 50,
	title: {
		en: 'Time patterns: the clock you count by',
		de: 'Muster in der Zeit: die Uhr, nach der du zählst'
	},
	summary: {
		en: 'The same captures counted by date, week, month, weekday and hour of the day. Each clock shows a different pattern, and one day can make a pattern of its own. The dawn moves through the year, and Wednesday looks like the best day for birds only because 14 October fell on a Wednesday. A lineup of shuffled weekdays shows that nothing else is there.',
		de: 'Dieselben Fänge gezählt nach Datum, Woche, Monat, Wochentag und Tageszeit. Jede Uhr zeigt ein anderes Muster, und ein einzelner Tag kann ein eigenes Muster erzeugen. Die Dämmerung wandert durchs Jahr, und der Mittwoch sieht nur deshalb nach dem besten Vogeltag aus, weil der 14. Oktober ein Mittwoch war. Eine Aufstellung gemischter Wochentage zeigt, dass sonst nichts da ist.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'DatetimeIndex' },
		{ lib: 'pandas', api: 'Series.unique' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'Series.dt.normalize' },
		{ lib: 'pandas', api: 'api.typing.DataFrameGroupBy.size' },
		{ lib: 'pandas', api: 'Series.reindex' },
		{ lib: 'pandas', api: 'DatetimeIndex.day_name' },
		{ lib: 'pandas', api: 'api.typing.SeriesGroupBy.agg' },
		{ lib: 'pandas', api: 'DataFrame.reindex' },
		{ lib: 'pandas', api: 'DataFrame.round' },
		{ lib: 'pandas', api: 'Series.drop' },
		{ lib: 'pandas', api: 'Timestamp' },
		{ lib: 'pandas', api: 'api.typing.SeriesGroupBy.mean' },
		{ lib: 'pandas', api: 'Series.max' },
		{ lib: 'pandas', api: 'Series.min' },
		{ lib: 'pandas', api: 'crosstab' },
		{ lib: 'pandas', api: 'Series.dt.hour' },
		{ lib: 'pandas', api: 'Series.dt.month' },
		{ lib: 'pandas', api: 'DataFrame.plot.bar' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'seaborn', api: 'heatmap' }
	],
	related: ['choosing/change-over-time', 'eda/eda-workflow', 'eda/multivariate']
} satisfies ModuleMetaInput;
