import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 30,
	title: {
		en: 'Stat transforms',
		de: 'Statistische Transformationen'
	},
	summary: {
		en: "A stat turns your table into a new one before the mark draws it: bins and counts, a mean per bin, a fitted line. 421 goldcrests become 14 rows, or two numbers. Then a mean with the count it rests on, as the bar's shade.",
		de: 'Eine Statistik macht aus deiner Tabelle eine neue, bevor das Mark sie zeichnet: Klassen und Anzahlen, ein Mittelwert pro Klasse, eine angepasste Gerade. Aus 421 Wintergoldhähnchen werden 14 Zeilen oder zwei Zahlen. Dann der Mittelwert samt der Anzahl, auf der er ruht, als Tönung des Balkens.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.dt.hour' },
		{ lib: 'pandas', api: 'Series.dt.minute' },
		{ lib: 'pandas', api: 'Series.isin' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.DataFrameGroupBy.agg' },
		{ lib: 'pandas', api: 'api.typing.SeriesGroupBy.mean' },
		{ lib: 'pandas', api: 'DataFrame.round' },
		{ lib: 'pandas', api: 'DataFrame.to_string' },
		{ lib: 'pandas', api: 'Series.min' },
		{ lib: 'pandas', api: 'Series.max' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.scatter' },
		{ lib: 'matplotlib', api: 'axes.Axes.bar' },
		{ lib: 'matplotlib', api: 'axes.Axes.plot' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xlabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'plotly', api: 'express.histogram' },
		{ lib: 'plotly', guide: 'histograms' },
		{ lib: 'plotly', api: 'graph_objects.Figure#update_yaxes' },
		{ lib: 'plotly', api: 'graph_objects.Figure#update_traces' },
		{ lib: 'seaborn', api: 'regplot' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', guide: 'marks/index' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', api: 'channels/X' },
		{ lib: 'altair', api: 'channels/Y' },
		{ lib: 'altair', api: 'core/BinParams' },
		{ lib: 'altair', api: 'core/Scale' },
		{ lib: 'altair', guide: 'transform/bin' },
		{ lib: 'altair', guide: 'transform/aggregate' },
		{ lib: 'altair', guide: 'transform/regression' },
		{ lib: 'altair', guide: 'transform/loess' },
		{ lib: 'altair', api: 'channels/Opacity' },
		{ lib: 'altair', api: 'channels/Text' },
		{ lib: 'altair', guide: 'marks/text' },
		{ lib: 'altair', api: 'api/layer' }
	],
	related: ['grammar/data-aesthetics-marks', 'grammar/scales', 'choosing/distribution']
} satisfies ModuleMetaInput;
