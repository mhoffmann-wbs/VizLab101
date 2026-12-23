import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 10,
	title: {
		en: 'Which encoding reads best?',
		de: 'Welche Kodierung liest sich am besten?'
	},
	summary: {
		en: 'The same twelve numbers as position, length, angle, area and colour: estimate ratios in each and find out which you read most accurately.',
		de: 'Dieselben zwölf Zahlen als Position, Länge, Winkel, Fläche und Farbe: Schätze in jeder Kodierung Verhältnisse und finde heraus, welche du am genauesten liest.'
	},
	docs: [
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.pie' },
		{ lib: 'matplotlib', api: 'axes.Axes.bar' },
		{ lib: 'matplotlib', api: 'axes.Axes.tick_params' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xlabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'countplot' },
		{ lib: 'plotly', api: 'express.bar' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', guide: 'marks/bar' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', api: 'channels/Y' },
		{ lib: 'altair', guide: 'customization' },
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.value_counts' },
		{ lib: 'pandas', api: 'Series.sort_index' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.DataFrameGroupBy.size' },
		{ lib: 'pandas', api: 'Series.reset_index' },
		{ lib: 'pandas', api: 'Series.dropna' },
		{ lib: 'pandas', api: 'Series.unique' }
	]
} satisfies ModuleMetaInput;
