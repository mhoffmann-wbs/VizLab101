import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 30,
	title: {
		en: 'Annotate: say it on the chart',
		de: 'Beschriften: Sag es im Diagramm'
	},
	summary: {
		en: 'The season by day with three kinds of annotation: a note with an arrow at 14 October (286 birds, after two days of east wind), the median day of 14 birds as a reference line, October as a shaded span. What each tells your reader that the line can’t, and how each library draws it; the note texts computed from the data.',
		de: 'Die Saison Tag für Tag mit drei Arten von Beschriftung: eine Notiz mit Pfeil am 14. Oktober (286 Vögel, nach zwei Tagen Ostwind), der Mediantag mit 14 Vögeln als Bezugslinie, der Oktober als schattierter Bereich. Was jede deinem Leser sagt, das die Linie nicht kann, und wie jede Bibliothek sie zeichnet; die Texte aus den Daten berechnet.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'DataFrame.resample' },
		{ lib: 'pandas', api: 'api.typing.Resampler.size' },
		{ lib: 'pandas', api: 'Timestamp' },
		{ lib: 'pandas', api: 'Series.median' },
		{ lib: 'pandas', api: 'Series.loc' },
		{ lib: 'pandas', api: 'Series.sum' },
		{ lib: 'pandas', api: 'Series.nlargest' },
		{ lib: 'pandas', api: 'DataFrame.set_index' },
		{ lib: 'pandas', api: 'DataFrame.loc' },
		{ lib: 'pandas', api: 'Series.rename_axis' },
		{ lib: 'pandas', api: 'Series.reset_index' },
		{ lib: 'pandas', api: 'DataFrame' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.plot' },
		{ lib: 'matplotlib', api: 'axes.Axes.annotate' },
		{ lib: 'matplotlib', api: 'axes.Axes.text' },
		{ lib: 'matplotlib', api: 'axes.Axes.axhline' },
		{ lib: 'matplotlib', api: 'axes.Axes.axvspan' },
		{ lib: 'matplotlib', api: 'axes.Axes.set' },
		{ lib: 'matplotlib', api: 'spines#Spine' },
		{ lib: 'matplotlib', api: 'artist.Artist.set_visible' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'lineplot' },
		{ lib: 'seaborn', api: 'despine' },
		{ lib: 'plotly', api: 'express.line' },
		{ lib: 'plotly', api: 'graph_objects.Figure#add_annotation' },
		{ lib: 'plotly', api: 'graph_objects.Figure#add_hline' },
		{ lib: 'plotly', api: 'graph_objects.Figure#add_vrect' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', api: 'api/layer' },
		{ lib: 'altair', guide: 'marks/line' },
		{ lib: 'altair', guide: 'marks/rect' },
		{ lib: 'altair', guide: 'marks/rule' },
		{ lib: 'altair', guide: 'marks/point' },
		{ lib: 'altair', guide: 'marks/text' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', api: 'channels/X' },
		{ lib: 'altair', api: 'channels/Y' },
		{ lib: 'altair', guide: 'customization' }
	],
	related: [
		'story/title-states-finding',
		'story/declutter',
		'choosing/change-over-time',
		'eda/from-patterns-to-questions'
	]
} satisfies ModuleMetaInput;
