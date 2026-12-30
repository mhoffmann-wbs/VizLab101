import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 10,
	title: {
		en: 'The EDA loop: question, chart, finding, next question',
		de: 'Die EDA-Schleife: Frage, Diagramm, Befund, nächste Frage'
	},
	summary: {
		en: 'Exploring a dataset is a loop, not a checklist: a question, the chart that answers it, what you see, and the question that raises. Four turns through the captures: one October day with 286 birds, whether it is an error, the weather that brought them down, and the two migrations of the year. The log ends with two new questions.',
		de: 'Einen Datensatz zu erkunden ist eine Schleife, keine Checkliste: eine Frage, das Diagramm, das sie beantwortet, was du siehst, und die Frage, die das aufwirft. Vier Runden durch die Fänge: ein Oktobertag mit 286 Vögeln, ob er ein Fehler ist, das Wetter, das sie heruntergeholt hat, und die zwei Zugwellen des Jahres. Das Protokoll endet mit zwei neuen Fragen.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'DataFrame.merge' },
		{ lib: 'pandas', api: 'Series.dt.normalize' },
		{ lib: 'pandas', api: 'Series.dt.month' },
		{ lib: 'pandas', api: 'Series.dt.day' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.DataFrameGroupBy.size' },
		{ lib: 'pandas', api: 'Series.nlargest' },
		{ lib: 'pandas', api: 'Series.median' },
		{ lib: 'pandas', api: 'Series.value_counts' },
		{ lib: 'pandas', api: 'Series.between' },
		{ lib: 'pandas', api: 'DataFrame.to_string' },
		{ lib: 'pandas', api: 'Series.reset_index' },
		{ lib: 'pandas', api: 'crosstab' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.plot' },
		{ lib: 'matplotlib', api: 'axes.Axes.bar' },
		{ lib: 'matplotlib', api: 'axes.Axes.text' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.tick_params' },
		{ lib: 'seaborn', api: 'countplot' },
		{ lib: 'seaborn', api: 'lineplot' }
	],
	related: ['why-look/questions-to-charts', 'why-look/first-look', 'choosing/change-over-time']
} satisfies ModuleMetaInput;
