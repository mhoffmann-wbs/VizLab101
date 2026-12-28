import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 20,
	title: {
		en: 'Hover labels and tooltips: what the point can tell you',
		de: 'Hover-Labels und Tooltips: was der Punkt verraten kann'
	},
	summary: {
		en: 'Five of the 4,499 captures cannot be right, and their hover label says only wing and mass. hover_name and hover_data put the ring, the time and the ringer into it, enough to find each entry in the log. Then the same label written by hand in a hovertemplate, and in Altair, which shows none until you encode one.',
		de: 'Fünf der 4.499 Fänge können nicht stimmen, und ihr Hover-Label nennt nur Flügel und Masse. hover_name und hover_data bringen Ring, Zeit und Beringer hinein, genug, um jeden Eintrag im Protokoll zu finden. Dann dasselbe Label von Hand als hovertemplate, und in Altair, das keins zeigt, bis du eins kodierst.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'plotly', api: 'express.scatter' },
		{ lib: 'plotly', api: 'graph_objects.Figure#update_traces' },
		{ lib: 'plotly', guide: 'hover-text-and-formatting' },
		{ lib: 'plotly', guide: 'figure-structure' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', api: 'channels/Tooltip' },
		{ lib: 'altair', guide: 'marks/circle' },
		{ lib: 'altair', guide: 'encodings/index' }
	],
	related: [
		'interactive/plotly-express',
		'grammar/data-aesthetics-marks',
		'perception/overplotting'
	]
} satisfies ModuleMetaInput;
