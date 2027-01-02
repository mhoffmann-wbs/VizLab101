// Altair docs. API names are `<section>/<name>` as in the URL under user_guide/generated/
// (`toplevel/Chart`, `channels/X`, `core/Scale`, `api/selection_interval`). Chart methods such as
// `mark_bar` and `encode` have no API page: they are documented in the user guide, whose entries say so
// in `covers`.

import { lastName, type LibDocs } from './libs.ts';

const BASE = 'https://altair-viz.github.io/user_guide/';

const apis = [
	'toplevel/Chart',
	'channels/X',
	'channels/Y',
	'channels/XOffset',
	'channels/Color',
	'channels/Size',
	'channels/Shape',
	'channels/Column',
	'channels/Facet',
	'channels/Theta',
	'channels/Radius',
	'channels/Tooltip',
	'channels/Text',
	'channels/Opacity',
	'core/Scale',
	'core/Data',
	'core/BinParams',
	'core/TitleParams',
	'core/Axis',
	'api/selection_interval',
	'api/selection_point',
	'api/when',
	'api/layer',
	'core/DateTime',
	'toplevel/VConcatChart',
	'api/condition',
	'api/value'
] as const;

const guides = {
	'encodings/index': { title: 'Encodings', covers: ['encode'] },
	'encodings/channel_options': { title: 'Channel Options' },
	'marks/index': { title: 'Marks', covers: ['mark_point', 'mark_bar', 'mark_line', 'mark_area'] },
	'marks/bar': { title: 'Bar', covers: ['mark_bar'] },
	'marks/boxplot': { title: 'Box Plot', covers: ['mark_boxplot'] },
	'marks/point': { title: 'Point', covers: ['mark_point'] },
	'marks/circle': { title: 'Circle', covers: ['mark_circle'] },
	'marks/line': { title: 'Line', covers: ['mark_line'] },
	'marks/rect': { title: 'Rect', covers: ['mark_rect'] },
	'marks/geoshape': { title: 'Geoshape', covers: ['mark_geoshape', 'project'] },
	'marks/rule': { title: 'Rule', covers: ['mark_rule'] },
	'marks/text': { title: 'Text', covers: ['mark_text'] },
	'marks/arc': { title: 'Arc', covers: ['mark_arc'] },
	customization: {
		title: 'Customizing Visualizations',
		covers: ['properties', 'configure_view']
	},
	'transform/filter': { title: 'Filter', covers: ['transform_filter'] },
	'transform/aggregate': { title: 'Aggregate', covers: ['transform_aggregate'] },
	'transform/bin': { title: 'Bin' },
	'transform/regression': { title: 'Regression', covers: ['transform_regression'] },
	'transform/loess': { title: 'LOESS', covers: ['transform_loess'] },
	'transform/window': { title: 'Window', covers: ['transform_window'] },
	compound_charts: { title: 'Layered & Multi-View Charts', covers: ['facet'] },
	scale_resolve: { title: 'Scale & Guide Resolution', covers: ['resolve_scale'] },
	internals: { title: 'Altair Internals', covers: ['to_dict'] },
	'interactions/index': { title: 'Interactive Charts', covers: ['add_params'] },
	'interactions/parameters': {
		title: 'Parameters, Conditions, & Filters',
		covers: ['then', 'otherwise']
	},
	'interactions/bindings_widgets': { title: 'Bindings & Widgets', covers: ['interactive'] },
	times_and_dates: { title: 'Times & Dates' },
	saving_charts: { title: 'Saving Altair Charts', covers: ['save'] }
} as const;

export type AltairApi = (typeof apis)[number];

/** Classes code writes by a shorter name than their page's (`alt.Bin` is `alt.BinParams`). */
const ALIAS: Partial<Record<AltairApi, string>> = {
	'core/BinParams': 'Bin',
	'core/TitleParams': 'Title'
};
export type AltairGuide = keyof typeof guides;

export const altairDocs: LibDocs<AltairApi, AltairGuide> = {
	name: 'Vega-Altair',
	apis,
	guides,
	apiUrl: (api) => `${BASE}generated/${api.replace('/', '/altair.')}.html`,
	guideUrl: (guide) => `${BASE}${guide}.html`,
	label: (api) => `alt.${ALIAS[api] ?? lastName(api)}`,
	members: (api) => [lastName(api), ...(ALIAS[api] ? [ALIAS[api]] : [])]
};
