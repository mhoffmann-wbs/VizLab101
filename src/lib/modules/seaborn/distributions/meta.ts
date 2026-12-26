import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 10,
	title: {
		en: 'Distributions in seaborn',
		de: 'Verteilungen in seaborn'
	},
	summary: {
		en: 'histplot, kdeplot and ecdfplot with hue: 264 chiffchaffs and 34 yellow-browed warblers. The default bins leave a gap that isn’t in the data, and common_norm decides whether the rare species gets a curve of its own.',
		de: 'histplot, kdeplot und ecdfplot mit hue: 264 Zilpzalpe und 34 Gelbbrauen-Laubsänger. Die Standard-Bins lassen eine Lücke, die nicht in den Daten steckt, und common_norm entscheidet, ob die seltene Art eine eigene Kurve bekommt.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.isin' },
		{ lib: 'pandas', api: 'crosstab' },
		{ lib: 'pandas', api: 'DataFrame' },
		{ lib: 'pandas', api: 'DataFrame.loc' },
		{ lib: 'pandas', api: 'DataFrame.sum' },
		{ lib: 'pandas', api: 'DataFrame.round' },
		{ lib: 'pandas', api: 'DataFrame.T' },
		{ lib: 'seaborn', api: 'histplot' },
		{ lib: 'seaborn', api: 'kdeplot' },
		{ lib: 'seaborn', api: 'ecdfplot' },
		{ lib: 'seaborn', guide: 'tutorial/distributions' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'pyplot.show' }
	],
	related: ['choosing/distribution', 'grammar/stat-transforms', 'grammar/facets']
} satisfies ModuleMetaInput;
