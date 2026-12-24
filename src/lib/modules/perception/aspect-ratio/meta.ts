import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 40,
	title: {
		en: 'Aspect ratio and banking to 45°',
		de: 'Seitenverhältnis und Banking auf 45°'
	},
	summary: {
		en: 'The shape of the frame sets the angles of a line. Autumn passage ends 2.5 times as fast as it builds up: in a tall chart both look like cliffs, banked to 45° you see it.',
		de: 'Die Form des Rahmens bestimmt die Winkel einer Linie. Der Herbstzug endet 2,5-mal so schnell, wie er sich aufbaut: In einem hohen Diagramm sehen beide wie Steilwände aus, auf 45° geneigt siehst du es.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'DataFrame.set_index' },
		{ lib: 'pandas', api: 'DataFrame.resample' },
		{ lib: 'pandas', api: 'api.typing.Resampler.size' },
		{ lib: 'pandas', api: 'Series.rolling' },
		{ lib: 'pandas', api: 'api.typing.Rolling.mean' },
		{ lib: 'pandas', api: 'Series.dropna' },
		{ lib: 'pandas', api: 'Series.diff' },
		{ lib: 'pandas', api: 'Series.abs' },
		{ lib: 'pandas', api: 'Series.max' },
		{ lib: 'pandas', api: 'Series.min' },
		{ lib: 'pandas', api: 'Series.median' },
		{ lib: 'pandas', api: 'Series.dt.normalize' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.DataFrameGroupBy.size' },
		{ lib: 'pandas', api: 'Series.reset_index' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.plot' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_box_aspect' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_aspect' },
		{ lib: 'matplotlib', api: 'figure.Figure.set_size_inches' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xlabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'lineplot' },
		{ lib: 'plotly', api: 'express.line' },
		{ lib: 'plotly', api: 'graph_objects.Figure#update_layout' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', guide: 'marks/line' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', api: 'channels/Y' },
		{ lib: 'altair', guide: 'customization' }
	],
	related: ['choosing/change-over-time', 'perception/encoding-ranking']
} satisfies ModuleMetaInput;
