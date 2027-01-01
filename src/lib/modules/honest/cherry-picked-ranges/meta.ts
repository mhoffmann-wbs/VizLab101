import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 50,
	title: {
		en: 'Cherry-picked ranges: the window tells the story',
		de: 'Herausgepickte Zeiträume: Das Fenster erzählt die Geschichte'
	},
	summary: {
		en: 'One season of captures per week, five headlines: up 5,855 %, down 96 %, no change, up 32 %, down 92 %. Each one compares two weeks someone picked. Show the whole season, shade the window and name it.',
		de: 'Eine Saison Fänge pro Woche, fünf Schlagzeilen: plus 5.855 %, minus 96 %, keine Änderung, plus 32 %, minus 92 %. Jede vergleicht zwei Wochen, die jemand ausgesucht hat. Zeig die ganze Saison, schattiere das Fenster und nenn es.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'DataFrame.resample' },
		{ lib: 'pandas', api: 'api.typing.Resampler.size' },
		{ lib: 'pandas', api: 'Series.tail' },
		{ lib: 'pandas', api: 'Series.iloc' },
		{ lib: 'pandas', api: 'Series.loc' },
		{ lib: 'pandas', api: 'Timestamp' },
		{ lib: 'pandas', api: 'Series.rename_axis' },
		{ lib: 'pandas', api: 'Series.reset_index' },
		{ lib: 'pandas', api: 'DataFrame' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.plot' },
		{ lib: 'matplotlib', api: 'axes.Axes.axvspan' },
		{ lib: 'matplotlib', api: 'axes.Axes.set' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'lineplot' },
		{ lib: 'plotly', api: 'express.line' },
		{ lib: 'plotly', api: 'graph_objects.Figure#add_vrect' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', api: 'api/layer' },
		{ lib: 'altair', guide: 'marks/line' },
		{ lib: 'altair', guide: 'marks/rect' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', api: 'channels/X' },
		{ lib: 'altair', api: 'channels/Y' },
		{ lib: 'altair', guide: 'customization' }
	],
	related: ['honest/truncated-axes', 'story/annotate', 'choosing/change-over-time']
} satisfies ModuleMetaInput;
