import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 50,
	title: {
		en: 'Ticks and formatters',
		de: 'Ticks und Formatter'
	},
	summary: {
		en: 'Where the ticks go is the locator’s job, what each label says the formatter’s. Name the months on the x axis four ways and watch set_xticklabels put every name one month off.',
		de: 'Wo die Ticks sitzen, entscheidet der Locator, was an jedem steht, der Formatter. Benenn die Monate auf der x-Achse auf vier Arten und sieh, wie set_xticklabels jeden Namen einen Monat danebensetzt.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.map' },
		{ lib: 'pandas', api: 'DataFrame.set_index' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.DataFrameGroupBy.size' },
		{ lib: 'pandas', api: 'Series.unstack' },
		{ lib: 'matplotlib', guide: 'users/explain/axes/axes_ticks' },
		{ lib: 'matplotlib', guide: 'gallery/ticks/tick-locators' },
		{ lib: 'matplotlib', guide: 'gallery/ticks/tick-formatters' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.plot' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xticks' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xticklabels' },
		{ lib: 'matplotlib', api: 'axes.Axes.get_xticks' },
		{ lib: 'matplotlib', api: 'axes.Axes.get_xticklabels' },
		{ lib: 'matplotlib', api: 'axes.Axes.get_yticklabels' },
		{ lib: 'matplotlib', api: 'axes.Axes.get_xlim' },
		{ lib: 'matplotlib', api: 'axis.Axis.set_major_formatter' },
		{ lib: 'matplotlib', api: 'axis.Axis.set_major_locator' },
		{ lib: 'matplotlib', api: 'axis.Axis.get_major_locator' },
		{ lib: 'matplotlib', api: 'axis.Axis.get_major_formatter' },
		{ lib: 'matplotlib', api: 'ticker#MultipleLocator' },
		{ lib: 'matplotlib', api: 'ticker#FuncFormatter' },
		{ lib: 'matplotlib', api: 'ticker#StrMethodFormatter' },
		{ lib: 'matplotlib', api: 'text#Text.get_text' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'matplotlib', api: 'figure.Figure.draw_without_rendering' },
		{ lib: 'matplotlib', api: 'pyplot.show' }
	],
	related: ['matplotlib/figure-and-axes', 'matplotlib/styling-rcparams', 'grammar/scales']
} satisfies ModuleMetaInput;
