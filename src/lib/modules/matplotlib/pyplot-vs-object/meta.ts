import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 20,
	title: {
		en: 'pyplot or objects',
		de: 'pyplot oder Objekte'
	},
	summary: {
		en: 'Two ways to the same figure: pyplot functions that act on whichever Axes is current, or methods on the Axes you name. Step through both scripts and watch two titles land on the wrong panel.',
		de: 'Zwei Wege zur selben Figure: pyplot-Funktionen, die auf die gerade aktuelle Axes wirken, oder Methoden der Axes, die du benennst. Geh beide Skripte Zeile für Zeile durch und sieh zwei Titel auf dem falschen Panel landen.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.map' },
		{ lib: 'pandas', api: 'DataFrame.set_index' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.DataFrameGroupBy.size' },
		{ lib: 'pandas', api: 'Series.unstack' },
		{ lib: 'matplotlib', guide: 'users/explain/figure/api_interfaces' },
		{ lib: 'matplotlib', api: 'pyplot.figure' },
		{ lib: 'matplotlib', api: 'pyplot.subplot' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'pyplot.plot' },
		{ lib: 'matplotlib', api: 'pyplot.title' },
		{ lib: 'matplotlib', api: 'pyplot.ylabel' },
		{ lib: 'matplotlib', api: 'pyplot.xlim' },
		{ lib: 'matplotlib', api: 'pyplot.xticks' },
		{ lib: 'matplotlib', api: 'pyplot.gca' },
		{ lib: 'matplotlib', api: 'pyplot.gcf' },
		{ lib: 'matplotlib', api: 'pyplot.sca' },
		{ lib: 'matplotlib', api: 'figure.Figure.axes' },
		{ lib: 'matplotlib', api: 'axes.Axes.plot' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.get_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.get_ylabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.get_xlim' },
		{ lib: 'matplotlib', api: 'axes.Axes.get_xticks' },
		{ lib: 'matplotlib', api: 'pyplot.show' }
	],
	related: ['matplotlib/figure-and-axes', 'grammar/facets', 'why-look/first-look']
} satisfies ModuleMetaInput;
