import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 10,
	title: {
		en: 'Same numbers, different pictures',
		de: 'Gleiche Zahlen, andere Bilder'
	},
	summary: {
		en: 'Four nets with the same means, spreads, correlation and regression line. Plot them, and no two look alike.',
		de: 'Vier Netze mit denselben Mittelwerten, Streuungen, derselben Korrelation und Regressionsgeraden. Zeichne sie, und keine zwei sehen gleich aus.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.DataFrameGroupBy.agg' },
		{ lib: 'pandas', api: 'api.typing.SeriesGroupBy.corr' },
		{ lib: 'pandas', api: 'DataFrame.round' },
		{ lib: 'seaborn', api: 'lmplot' },
		{ lib: 'seaborn', guide: 'tutorial/regression' }
	]
} satisfies ModuleMetaInput;
