// matplotlib docs. API names as in the URL after `matplotlib.` (`pyplot.subplots`,
// `axes.Axes.scatter`, `figure.Figure.savefig`); a method without a page of its own is an anchor on
// its module's page: `projections.polar#PolarAxes.set_theta_direction`; a top-level module's page is
// `<module>_api.html` (`style#use`), and the functions of `matplotlib` itself are on
// `matplotlib_configuration` (`matplotlib_configuration#rc_context`); a method without a page that
// its class's page lists is an anchor there (`lines.Line2D#get_color`). Guides as the path after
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
	'axes.Axes.fill_between',
	'axes.Axes.invert_yaxis',
	'axes.Axes.hist',
	'axes.Axes.hexbin',
	'axes.Axes.hist2d',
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
	'axes.Axes.set_xlim',
	'axes.Axes.fill',
	'axes.Axes.get_xlim',
	'axes.Axes.set_xscale',
	'axes.Axes.get_xscale',
	'axes.Axes.set',
	'axes.Axes.set_box_aspect',
	'axes.Axes.set_aspect',
	'axes.Axes.legend',
	'axes.Axes.grid',
	'axes.Axes.axvspan',
	'axes.Axes.bar_label',
	'spines#Spine',
	'axes.Axes.annotate',
	'axes.Axes.axline',
	'axes.Axes.axhline',
	'axes.Axes.text',
	'figure.Figure.savefig',
	'figure.Figure.colorbar',
	'figure.Figure.suptitle',
	'figure.Figure.supylabel',
	'figure.Figure.supxlabel',
	'figure.Figure.add_gridspec',
	'gridspec.GridSpec',
	'colors.CenteredNorm',
	'colors.ListedColormap',
	'colors.to_rgb',
	'colors.to_hex',
	'figure.Figure.tight_layout',
	'figure.Figure.set_size_inches',
	'axes.Axes.get_title',
	'artist.Artist.get_zorder',
	'axes.Axes.get_ylim',
	'axes.Axes.twinx',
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
	'axes.Axes.get_subplotspec',
	'style#use',
	'style#context',
	'matplotlib_configuration#rc_context',
	'axes.Axes.get_lines',
	'axes.Axes.get_facecolor',
	'axis.Axis.get_gridlines',
	'axis.Axis.get_ticklabels',
	'artist.Artist.get_visible',
	'lines.Line2D#get_color',
	'lines.Line2D#get_linewidth',
	'lines.Line2D#get_xdata',
	'lines.Line2D#get_ydata',
	'text#Text.get_fontsize',
	'text#Text.get_text',
	'collections#Collection.get_offsets',
	'collections#Collection.get_facecolor',
	'collections#PathCollection.get_sizes',
	'collections#Collection.get_paths',
	'backend_bases#FigureCanvasBase.draw',
	'axes.Axes.set_xticklabels',
	'axes.Axes.get_xticklabels',
	'axes.Axes.get_yticklabels',
	'axis.Axis.set_major_formatter',
	'axis.Axis.set_major_locator',
	'axis.Axis.get_major_locator',
	'axis.Axis.get_major_formatter',
	'ticker#MultipleLocator',
	'ticker#FuncFormatter',
	'ticker#StrMethodFormatter',
	'ticker#PercentFormatter',
	'dates#MonthLocator',
	'dates#DateFormatter',
	'dates#ConciseDateFormatter',
	'dates#AutoDateLocator',
	'dates#AutoDateFormatter',
	'dates#num2date',
	'axis.Axis.get_offset_text',
	'pyplot.savefig',
	'pyplot.close',
	'pyplot.imread',
	'figure.Figure.get_tightbbox',
	'axes.Axes.get_legend'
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
	},
	'users/explain/customizing': {
		title: 'Customizing Matplotlib with style sheets and rcParams',
		covers: ['rcParams', 'update', 'library']
	},
	'gallery/style_sheets/style_sheets_reference': { title: 'Style sheets reference' },
	'users/explain/axes/axes_ticks': { title: 'Axis ticks' },
	'gallery/ticks/tick-locators': { title: 'Tick locators' },
	'gallery/ticks/tick-formatters': { title: 'Tick formatters' },
	'gallery/ticks/date_concise_formatter': {
		title: 'Format date ticks using ConciseDateFormatter'
	},
	'users/explain/axes/legend_guide': { title: 'Legend guide' }
} as const;

export type MatplotlibApi = (typeof apis)[number];

/**
 * Attributes without a page of their own, covered by the page that documents what they hold:
 * `ax.spines[…]` by `Spine`, `ax.containers[0]` (the bars seaborn drew) by `bar_label`, which takes one.
 */
const EXTRA_MEMBERS: Partial<Record<MatplotlibApi, string[]>> = {
	'spines#Spine': ['spines'],
	'axes.Axes.bar_label': ['containers']
};
export type MatplotlibGuide = keyof typeof guides;

export const matplotlibDocs: LibDocs<MatplotlibApi, MatplotlibGuide> = {
	name: 'Matplotlib',
	apis,
	guides,
	apiUrl: (api) => {
		const [page, anchor] = api.split('#');
		if (!anchor) return `${BASE}api/_as_gen/matplotlib.${api}.html`;
		// A method listed on its class's page: `lines.Line2D#get_color`.
		if (/\.[A-Z]\w*$/.test(page))
			return `${BASE}api/_as_gen/matplotlib.${page}.html#matplotlib.${page}.${anchor}`;
		if (page === 'matplotlib_configuration')
			return `${BASE}api/${page}_api.html#matplotlib.${anchor}`;
		if (!page.includes('.')) return `${BASE}api/${page}_api.html#matplotlib.${page}.${anchor}`;
		return `${BASE}api/${page.replace(/\./g, '/')}.html#matplotlib.${page}.${anchor}`;
	},
	guideUrl: (guide) => `${BASE}${guide}.html`,
	// `pyplot.subplots` → `plt.subplots`; `axes.Axes.scatter` → `Axes.scatter`;
	// `projections.polar#PolarAxes.set_theta_direction` → `PolarAxes.set_theta_direction`;
	// `style#use` → `plt.style.use`; `matplotlib_configuration#rc_context` → `mpl.rc_context`.
	label: (api) =>
		api
			.replace(/^pyplot\./, 'plt.')
			.replace(/^style#/, 'plt.style.')
			.replace(/^matplotlib_configuration#/, 'mpl.')
			.replace(/^[a-z_.]+\.([A-Z]\w*)#/, '$1.')
			.replace(/^[a-z_.]+#/, '')
			.replace(/^[a-z_]+\.(?=[A-Z])/, ''),
	members: (api) => [lastName(api), ...(EXTRA_MEMBERS[api] ?? [])]
};
