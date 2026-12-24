import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 60,
	title: {
		en: 'The chart chooser',
		de: 'Der Diagramm-Wegweiser'
	},
	summary: {
		en: 'Pick one or two columns: their kinds (number, category, date) decide which charts can show them, and your question picks among those.',
		de: 'Wähle eine oder zwei Spalten: Ihre Arten (Zahl, Kategorie, Datum) entscheiden, welche Diagramme sie zeigen können, und deine Frage wählt unter diesen aus.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'api.types.is_datetime64_any_dtype' },
		{ lib: 'pandas', api: 'api.types.is_numeric_dtype' },
		{ lib: 'pandas', api: 'Series.nunique' },
		{ lib: 'pandas', api: 'DataFrame' },
		{ lib: 'pandas', api: 'Series.astype' },
		{ lib: 'pandas', api: 'DataFrame.nunique' },
		{ lib: 'pandas', api: 'DataFrame.apply' },
		{ lib: 'pandas', api: 'Series.map' },
		{ lib: 'pandas', api: 'DataFrame.set_index' },
		{ lib: 'pandas', api: 'crosstab' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.imshow' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xticks' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_yticks' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xlabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'matplotlib', api: 'figure.Figure.colorbar' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'heatmap' },
		{ lib: 'plotly', api: 'express.imshow' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', guide: 'marks/rect' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', api: 'channels/Color' },
		{ lib: 'altair', api: 'core/Scale' },
		{ lib: 'altair', guide: 'customization' }
	],
	related: ['why-look/questions-to-charts', 'choosing/composition']
} satisfies ModuleMetaInput;
