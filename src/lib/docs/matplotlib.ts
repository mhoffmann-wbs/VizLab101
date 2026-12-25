// matplotlib docs. API names as in the URL after `matplotlib.` (`pyplot.subplots`,
// `axes.Axes.scatter`, `figure.Figure.savefig`); a method without a page of its own is an anchor on
// its module's page: `projections.polar#PolarAxes.set_theta_direction`. Guides as the path after
// `/stable/` without `.html`.

import { lastName, type LibDocs } from './libs.ts';

const BASE = 'https://matplotlib.org/stable/';

const apis = [
	'pyplot.subplots',
	'pyplot.figure',
	'pyplot.show',
	'axes.Axes.plot',
	'axes.Axes.scatter',
	'axes.Axes.bar',
	'axes.Axes.barh',
	'axes.Axes.invert_yaxis',
	'axes.Axes.hist',
	'axes.Axes.hexbin',
	'axes.Axes.pie',
	'axes.Axes.boxplot',
	'axes.Axes.ecdf',
	'axes.Axes.imshow',
	'axes.Axes.set_xticks',
	'axes.Axes.set_yticks',
	'axes.Axes.set_title',
	'axes.Axes.tick_params',
	'axes.Axes.set_xlabel',
	'axes.Axes.set_ylabel',
	'axes.Axes.set_ylim',
	'axes.Axes.get_xlim',
	'axes.Axes.set_xscale',
	'axes.Axes.get_xscale',
	'axes.Axes.set',
	'axes.Axes.set_box_aspect',
	'axes.Axes.set_aspect',
	'axes.Axes.legend',
	'axes.Axes.annotate',
	'axes.Axes.text',
	'figure.Figure.savefig',
	'figure.Figure.colorbar',
	'figure.Figure.suptitle',
	'colors.CenteredNorm',
	'colors.ListedColormap',
	'colors.to_rgb',
	'colors.to_hex',
	'figure.Figure.tight_layout',
	'figure.Figure.set_size_inches',
	'axes.Axes.get_title',
	'artist.Artist.get_zorder',
	'axes.Axes.get_ylim',
	'figure.Figure.add_subplot',
	'projections.polar#PolarAxes.set_theta_zero_location',
	'projections.polar#PolarAxes.set_theta_direction',
	'figure.Figure.draw_without_rendering',
	'figure.Figure.get_size_inches',
	'axes.Axes.get_position',
	'axes.Axes.get_children',
	'axes.Axes.get_xticks',
	'artist.Artist.get_window_extent',
	'artist.Artist.set_visible',
	'pyplot.subplot',
	'pyplot.plot',
	'pyplot.title',
	'pyplot.ylabel',
	'pyplot.xlim',
	'pyplot.xticks',
	'pyplot.gca',
	'pyplot.gcf',
	'pyplot.sca',
	'axes.Axes.get_ylabel',
	'figure.Figure.axes',
	'pyplot.subplot_mosaic',
	'figure.Figure.subplots_adjust',
	'axes.Axes.get_subplotspec'
] as const;

const guides = {
	'users/explain/quick_start': { title: 'Quick start guide' },
	'users/explain/colors/colormaps': {
		title: 'Choosing Colormaps in Matplotlib',
		covers: ['colormaps', 'cmap']
	},
	'users/explain/colors/colormapnorms': { title: 'Colormap normalization', covers: ['norm'] },
	'gallery/lines_bars_and_markers/marker_reference': { title: 'Marker reference' },
	'users/explain/colors/colors': { title: 'Specifying colors' },
	'users/explain/axes/axes_scales': { title: 'Axis scales' },
	'gallery/misc/zorder_demo': { title: 'Zorder Demo', covers: ['zorder'] },
	'gallery/pie_and_polar_charts/polar_bar': { title: 'Bar chart on polar axis' },
	'users/explain/artists/transforms_tutorial': {
		title: 'Transformations Tutorial',
		covers: ['transform']
	},
	'gallery/showcase/anatomy': { title: 'Anatomy of a figure' },
	'users/explain/figure/figure_intro': { title: 'Introduction to Figures' },
	'users/explain/artists/artist_intro': { title: 'Introduction to Artists' },
	'gallery/spines/spines': { title: 'Spines', covers: ['spines'] },
	'users/explain/figure/api_interfaces': { title: 'Matplotlib Application Interfaces (APIs)' },
	'users/explain/axes/arranging_axes': { title: 'Arranging multiple Axes in a Figure' },
	'users/explain/axes/mosaic': {
		title: 'Complex and semantic figure composition (subplot_mosaic)'
	},
	'users/explain/axes/constrainedlayout_guide': {
		title: 'Constrained layout guide',
		covers: ['layout']
	}
} as const;

export type MatplotlibApi = (typeof apis)[number];
export type MatplotlibGuide = keyof typeof guides;

export const matplotlibDocs: LibDocs<MatplotlibApi, MatplotlibGuide> = {
	name: 'Matplotlib',
	apis,
	guides,
	apiUrl: (api) => {
		const [page, anchor] = api.split('#');
		return anchor
			? `${BASE}api/${page.replace(/\./g, '/')}.html#matplotlib.${page}.${anchor}`
			: `${BASE}api/_as_gen/matplotlib.${api}.html`;
	},
	guideUrl: (guide) => `${BASE}${guide}.html`,
	// `pyplot.subplots` → `plt.subplots`; `axes.Axes.scatter` → `Axes.scatter`;
	// `projections.polar#PolarAxes.set_theta_direction` → `PolarAxes.set_theta_direction`.
	label: (api) =>
		api
			.replace(/^pyplot\./, 'plt.')
			.replace(/^[a-z_.]+#/, '')
			.replace(/^[a-z_]+\.(?=[A-Z])/, ''),
	members: (api) => [lastName(api)]
};
