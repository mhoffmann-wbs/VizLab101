import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 20,
	title: {
		en: 'One column at a time: humps, tails and the values that hide in them',
		de: 'Eine Spalte nach der anderen: Buckel, Ausläufer und die Werte, die sich darin verstecken'
	},
	summary: {
		en: 'A column of the whole table is a mix of groups. The wings have two humps, and each species makes one narrow band. The masses have a long right tail that a log axis turns into two humps. And five impossible masses hide in the tail: only one of them stands out of the whole column, all five stand out of their species.',
		de: 'Eine Spalte der ganzen Tabelle ist eine Mischung aus Gruppen. Die Flügel haben zwei Buckel, und jede Art bildet ein schmales Band. Die Massen haben einen langen rechten Ausläufer, den eine logarithmische Achse in zwei Buckel verwandelt. Und fünf unmögliche Massen verstecken sich darin: Nur eine fällt in der ganzen Spalte auf, alle fünf fallen in ihrer Art auf.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'DataFrame.merge' },
		{ lib: 'pandas', api: 'Series.agg' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.SeriesGroupBy.transform' },
		{ lib: 'pandas', api: 'api.typing.SeriesGroupBy.median' },
		{ lib: 'pandas', api: 'Series.sort_values' },
		{ lib: 'pandas', api: 'DataFrame.round' },
		{ lib: 'pandas', api: 'DataFrame.to_string' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'seaborn', api: 'histplot' },
		{ lib: 'seaborn', api: 'stripplot' }
	],
	related: ['why-look/first-look', 'choosing/distribution', 'seaborn/categorical']
} satisfies ModuleMetaInput;
