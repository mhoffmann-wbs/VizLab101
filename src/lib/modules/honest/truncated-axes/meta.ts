import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 10,
	title: {
		en: 'Truncated axes: where a cut is fine and where it lies',
		de: 'Abgeschnittene Achsen: wo der Schnitt passt und wo er lügt'
	},
	summary: {
		en: 'July’s bar is twice as tall as April’s in °C, 1.3 times in °F and 1.03 times in K. A line of the same twelve monthly temperatures looks the same in every unit: it needs no zero, and a bar or an area needs one that means none.',
		de: 'Der Juli-Balken ist in °C doppelt so hoch wie der April-Balken, in °F 1,3-mal und in K 1,03-mal. Eine Linie derselben zwölf Monatstemperaturen sieht in jeder Einheit gleich aus: Sie braucht keine Null, und ein Balken oder eine Fläche braucht eine, die „nichts“ bedeutet.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'DataFrame' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'Series.dt.month' },
		{ lib: 'pandas', api: 'api.typing.SeriesGroupBy.mean' },
		{ lib: 'pandas', api: 'Series.rename' },
		{ lib: 'pandas', api: 'Series.rename_axis' },
		{ lib: 'pandas', api: 'DataFrame.round' },
		{ lib: 'pandas', api: 'DataFrame.loc' },
		{ lib: 'pandas', api: 'Series.round' },
		{ lib: 'pandas', api: 'Series.to_dict' },
		{ lib: 'pandas', api: 'Series.reset_index' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.plot' },
		{ lib: 'matplotlib', api: 'axes.Axes.fill_between' },
		{ lib: 'matplotlib', api: 'axes.Axes.bar' },
		{ lib: 'matplotlib', api: 'axes.Axes.tick_params' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'lineplot' },
		{ lib: 'plotly', api: 'express.line' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', guide: 'marks/line' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', api: 'channels/X' },
		{ lib: 'altair', api: 'channels/Y' },
		{ lib: 'altair', api: 'core/Scale' },
		{ lib: 'altair', guide: 'customization' }
	],
	related: ['perception/bars-start-at-zero', 'perception/aspect-ratio', 'choosing/change-over-time']
} satisfies ModuleMetaInput;
