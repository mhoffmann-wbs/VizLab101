import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 20,
	title: {
		en: 'A first look: describe() and a histogram',
		de: 'Ein erster Blick: describe() und ein Histogramm'
	},
	summary: {
		en: 'Eight numbers per column, and a picture of the same column. What each one shows, and what the numbers cover up.',
		de: 'Acht Zahlen pro Spalte und ein Bild derselben Spalte. Was beide zeigen, und was die Zahlen verdecken.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'DataFrame.describe' },
		{ lib: 'pandas', api: 'DataFrame.round' },
		{ lib: 'pandas', api: 'DataFrame.hist' },
		{ lib: 'pandas', api: 'DataFrame.nsmallest' },
		{ lib: 'pandas', guide: 'visualization' },
		{ lib: 'matplotlib', api: 'pyplot.show' }
	],
	related: ['why-look/same-stats']
} satisfies ModuleMetaInput;
