import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 50,
	title: {
		en: 'Layers',
		de: 'Ebenen'
	},
	summary: {
		en: 'Two marks on one chart: the 421 goldcrests as points and their fitted line on top. The layers share the axes, so the steep line turns flat, and which one lies on top is a choice of its own.',
		de: 'Zwei Marks in einem Diagramm: die 421 Wintergoldhähnchen als Punkte und darüber ihre angepasste Gerade. Die Ebenen teilen sich die Achsen, also wird die steile Linie flach, und welche oben liegt, ist eine eigene Entscheidung.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.dt.hour' },
		{ lib: 'pandas', api: 'Series.dt.minute' },
		{ lib: 'pandas', api: 'Series.isin' },
		{ lib: 'pandas', api: 'Series.min' },
		{ lib: 'pandas', api: 'Series.max' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.scatter' },
		{ lib: 'matplotlib', api: 'axes.Axes.plot' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.get_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xlabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'matplotlib', api: 'artist.Artist.get_zorder' },
		{ lib: 'matplotlib', guide: 'gallery/misc/zorder_demo' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'regplot' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', guide: 'marks/point' },
		{ lib: 'altair', guide: 'marks/line' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', api: 'channels/X' },
		{ lib: 'altair', api: 'channels/Y' },
		{ lib: 'altair', api: 'core/Scale' },
		{ lib: 'altair', guide: 'transform/regression' },
		{ lib: 'altair', guide: 'compound_charts' },
		{ lib: 'altair', guide: 'scale_resolve' }
	],
	related: ['grammar/stat-transforms', 'grammar/facets', 'perception/aspect-ratio']
} satisfies ModuleMetaInput;
