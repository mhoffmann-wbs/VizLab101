import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 60,
	title: {
		en: 'Coordinates',
		de: 'Koordinaten'
	},
	summary: {
		en: 'The same bars, bent round a circle: 365 days of wind on Skerryholm in Cartesian and in polar coordinates. Round the circle the last direction meets the first, so the order of the categories becomes part of the picture.',
		de: 'Dieselben Balken, um einen Kreis gebogen: 365 Tage Wind auf Skerryholm in kartesischen und in Polarkoordinaten. Im Kreis trifft die letzte Richtung auf die erste, also wird die Reihenfolge der Kategorien Teil des Bildes.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.value_counts' },
		{ lib: 'pandas', api: 'Series.reindex' },
		{ lib: 'pandas', api: 'Series.to_dict' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.DataFrameGroupBy.size' },
		{ lib: 'pandas', api: 'Series.reset_index' },
		{ lib: 'matplotlib', api: 'pyplot.figure' },
		{ lib: 'matplotlib', api: 'figure.Figure.add_subplot' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.bar' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xticks' },
		{ lib: 'matplotlib', api: 'projections.polar#PolarAxes.set_theta_zero_location' },
		{ lib: 'matplotlib', api: 'projections.polar#PolarAxes.set_theta_direction' },
		{ lib: 'matplotlib', api: 'axes.Axes.get_xlim' },
		{ lib: 'matplotlib', api: 'axes.Axes.get_ylim' },
		{ lib: 'matplotlib', guide: 'gallery/pie_and_polar_charts/polar_bar' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'plotly', api: 'express.bar_polar' },
		{ lib: 'plotly', guide: 'wind-rose-charts' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', guide: 'marks/arc' },
		{ lib: 'altair', guide: 'marks/text' },
		{ lib: 'altair', guide: 'marks/bar' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', api: 'channels/Theta' },
		{ lib: 'altair', api: 'channels/Radius' },
		{ lib: 'altair', api: 'channels/X' },
		{ lib: 'altair', api: 'channels/Y' },
		{ lib: 'altair', api: 'core/Scale' },
		{ lib: 'altair', guide: 'compound_charts' }
	],
	related: ['grammar/layers', 'choosing/composition', 'perception/encoding-ranking']
} satisfies ModuleMetaInput;
