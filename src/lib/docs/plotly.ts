// plotly docs. API names as in the API reference after `plotly.` (`express.histogram`,
// `graph_objects.Figure`); a method without a page of its own is an anchor on its class page:
// `graph_objects.Figure#update_layout`. Guides are the tutorials at plotly.com/python/<slug>/.

import { lastName, type LibDocs } from './libs.ts';

const API = 'https://plotly.com/python-api-reference/generated/';

const apis = [
	'express.histogram',
	'express.scatter',
	'express.line',
	'express.bar',
	'express.box',
	'express.ecdf',
	'express.imshow',
	'express.bar_polar',
	'graph_objects.Figure',
	'graph_objects.Figure#update_layout',
	'graph_objects.Figure#update_xaxes',
	'graph_objects.Figure#update_yaxes',
	'graph_objects.Figure#update_traces',
	'graph_objects.Figure#add_annotation',
	'graph_objects.Figure#add_hline',
	'graph_objects.Figure#add_vrect',
	'graph_objects.Figure#add_scatter',
	'graph_objects.Figure#add_trace',
	'graph_objects.Figure#for_each_annotation',
	'graph_objects.Figure#write_html',
	'graph_objects.Figure#write_image',
	'graph_objects.Scattergl',
	'graph_objects.Scatter'
] as const;

const guides = {
	'plotly-express': { title: 'Plotly Express in Python' },
	'figure-structure': { title: 'The Figure Data Structure in Python', covers: ['data'] },
	'hover-text-and-formatting': {
		title: 'Hover Text and Formatting in Python',
		covers: ['customdata']
	},
	'facet-plots': { title: 'Facet and Trellis Plots in Python', covers: ['update'] },
	animations: { title: 'Intro to Animations in Python' },
	'discrete-color': { title: 'Discrete Colors in Python' },
	colorscales: { title: 'Continuous Color Scales and Color Bars in Python' },
	'horizontal-bar-charts': { title: 'Horizontal Bar Charts in Python' },
	'bar-charts': { title: 'Bar Charts in Python' },
	'marker-style': { title: 'Styling Markers in Python' },
	'log-plot': { title: 'Log Plots in Python' },
	histograms: { title: 'Histograms in Python' },
	legend: { title: 'Legends in Python' },
	performance: { title: 'High Performance Visualization in Python' },
	'text-and-annotations': { title: 'Text and Annotations in Python' },
	'interactive-html-export': { title: 'Interactive HTML Export in Python' },
	'static-image-export': { title: 'Static Image Export in Python' },
	'wind-rose-charts': { title: 'Wind Rose and Polar Bar Charts in Python' }
} as const;

export type PlotlyApi = (typeof apis)[number];
export type PlotlyGuide = keyof typeof guides;

export const plotlyDocs: LibDocs<PlotlyApi, PlotlyGuide> = {
	name: 'Plotly',
	apis,
	guides,
	apiUrl: (api) => {
		const [page, anchor] = api.split('#');
		return `${API}plotly.${page}.html` + (anchor ? `#plotly.${page}.${anchor}` : '');
	},
	guideUrl: (guide) => `https://plotly.com/python/${guide}/`,
	// `express.histogram` → `px.histogram`; `graph_objects.Figure` → `go.Figure`; methods → `Figure.update_layout`.
	label: (api) =>
		api.includes('#')
			? api.replace(/^graph_objects\./, '').replace('#', '.')
			: api.replace(/^express\./, 'px.').replace(/^graph_objects\./, 'go.'),
	members: (api) => [lastName(api)]
};
