import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 10,
	title: {
		en: 'plotly express: one call, a figure of traces',
		de: 'plotly express: ein Aufruf, eine Figure aus Traces'
	},
	summary: {
		en: 'Wing against mass of all 4,499 captures in one px.scatter call. px splits the rows into one trace per colour level, and the legend hides and isolates traces. With 25 species and 10 colours, the 192 g bird shares its blue with two other species.',
		de: 'Flügel gegen Masse aller 4.499 Fänge mit einem px.scatter-Aufruf. px teilt die Zeilen in einen Trace pro Farbstufe, und die Legende blendet Traces aus und isoliert sie. Bei 25 Arten und 10 Farben teilt der 192-g-Vogel sein Blau mit zwei anderen Arten.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'plotly', api: 'express.scatter' },
		{ lib: 'plotly', api: 'graph_objects.Figure' },
		{ lib: 'plotly', api: 'graph_objects.Figure#add_trace' },
		{ lib: 'plotly', api: 'graph_objects.Figure#update_layout' },
		{ lib: 'plotly', api: 'graph_objects.Figure#update_traces' },
		{ lib: 'plotly', api: 'graph_objects.Scattergl' },
		{ lib: 'plotly', guide: 'plotly-express' },
		{ lib: 'plotly', guide: 'figure-structure' },
		{ lib: 'plotly', guide: 'legend' },
		{ lib: 'plotly', guide: 'discrete-color' },
		{ lib: 'plotly', guide: 'performance' }
	],
	related: [
		'seaborn/relational',
		'grammar/data-aesthetics-marks',
		'colour/palette-types',
		'perception/overplotting'
	]
} satisfies ModuleMetaInput;
