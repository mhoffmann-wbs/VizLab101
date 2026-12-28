import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 30,
	title: {
		en: 'plotly facets and animation: nine months, side by side or one after another',
		de: 'plotly-Facetten und Animation: neun Monate, nebeneinander oder nacheinander'
	},
	summary: {
		en: 'One more column turns the season into nine panels (facet_col) or nine frames (animation_frame). The panels show every month at once. The animation, as px builds it, never shows the 1,523 long-distance migrants, because March had none, and it keeps March’s axes all year.',
		de: 'Eine Spalte mehr macht aus der Saison neun Panels (facet_col) oder neun Frames (animation_frame). Die Panels zeigen jeden Monat auf einmal. Die Animation, wie px sie baut, zeigt die 1.523 Langstreckenzieher nie, weil der März keine hatte, und behält das ganze Jahr die Achsen des März.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'DataFrame.merge' },
		{ lib: 'pandas', api: 'to_datetime' },
		{ lib: 'pandas', api: 'Series.dt.month' },
		{ lib: 'pandas', api: 'Series.unique' },
		{ lib: 'pandas', api: 'MultiIndex.from_product' },
		{ lib: 'pandas', api: 'MultiIndex.to_frame' },
		{ lib: 'plotly', api: 'express.scatter' },
		{ lib: 'plotly', api: 'graph_objects.Figure#update_yaxes' },
		{ lib: 'plotly', guide: 'facet-plots' },
		{ lib: 'plotly', guide: 'animations' },
		{ lib: 'plotly', guide: 'figure-structure' }
	],
	related: [
		'grammar/facets',
		'interactive/plotly-express',
		'seaborn/figure-level',
		'choosing/composition'
	]
} satisfies ModuleMetaInput;
