// seaborn docs. API names as in the URL after `seaborn.` (`histplot`, `objects.Plot`); guides as the
// path after the site root without `.html` (`tutorial/distributions`).

import { lastName, type LibDocs } from './libs.ts';

const BASE = 'https://seaborn.pydata.org/';

const apis = [
	'histplot',
	'move_legend',
	'kdeplot',
	'ecdfplot',
	'swarmplot',
	'boxplot',
	'violinplot',
	'stripplot',
	'countplot',
	'barplot',
	'despine',
	'pointplot',
	'jointplot',
	'JointGrid',
	'scatterplot',
	'lineplot',
	'regplot',
	'lmplot',
	'displot',
	'catplot',
	'relplot',
	'pairplot',
	'heatmap',
	'FacetGrid',
	'FacetGrid.set_ylabels',
	'FacetGrid.set_titles',
	'FacetGrid.set_axis_labels',
	'set_theme',
	'color_palette',
	'objects.Plot',
	'objects.Plot.add',
	'objects.Plot.facet',
	'objects.Plot.label',
	'objects.Plot.on',
	'objects.Plot.plot',
	'objects.Plot.scale',
	'objects.Dots',
	'objects.Line',
	'objects.Agg',
	'objects.PolyFit',
	'objects.Jitter'
] as const;

const guides = {
	'tutorial/function_overview': { title: 'Overview of seaborn plotting functions' },
	'tutorial/distributions': { title: 'Visualizing distributions of data' },
	'tutorial/categorical': { title: 'Visualizing categorical data' },
	'tutorial/error_bars': { title: 'Statistical estimation and error bars' },
	'tutorial/relational': { title: 'Visualizing statistical relationships' },
	'tutorial/regression': { title: 'Estimating regression fits' },
	'tutorial/axis_grids': { title: 'Building structured multi-plot grids' },
	'tutorial/color_palettes': { title: 'Choosing color palettes' },
	'tutorial/objects_interface': { title: 'The seaborn.objects interface' }
} as const;

export type SeabornApi = (typeof apis)[number];
export type SeabornGuide = keyof typeof guides;

export const seabornDocs: LibDocs<SeabornApi, SeabornGuide> = {
	name: 'seaborn',
	apis,
	guides,
	apiUrl: (api) => `${BASE}generated/seaborn.${api}.html`,
	guideUrl: (guide) => `${BASE}${guide}.html`,
	label: (api) => api.replace(/^objects\./, 'so.').replace(/^(?!so\.)/, 'sns.'),
	members: (api) => [lastName(api)]
};
