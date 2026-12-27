import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 50,
	title: {
		en: 'Figure-level functions: relplot, catplot, pairplot',
		de: 'Figure-Level-Funktionen: relplot, catplot, pairplot'
	},
	summary: {
		en: 'relplot, displot, catplot and lmplot make the figure themselves: a FacetGrid of one panel per level, sized from the panel. Eight months of blackcaps at the default height make a figure 40 inches wide; col_wrap folds it. pairplot plots every numeric column it finds, the capture ID too.',
		de: 'relplot, displot, catplot und lmplot machen die Figure selbst: ein FacetGrid mit einem Panel pro Stufe, bemessen vom Panel aus. Acht Monate Mönchsgrasmücken in der Standardhöhe ergeben eine 40 Zoll breite Figure; col_wrap faltet sie. pairplot zeichnet jede Zahlenspalte, die es findet, auch die Fang-ID.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.dt.month' },
		{ lib: 'seaborn', api: 'relplot' },
		{ lib: 'seaborn', api: 'FacetGrid' },
		{ lib: 'seaborn', api: 'FacetGrid.set_titles' },
		{ lib: 'seaborn', api: 'FacetGrid.set_axis_labels' },
		{ lib: 'seaborn', api: 'pairplot' },
		{ lib: 'seaborn', api: 'lmplot' },
		{ lib: 'seaborn', guide: 'tutorial/function_overview' },
		{ lib: 'seaborn', guide: 'tutorial/axis_grids' },
		{ lib: 'matplotlib', api: 'figure.Figure.get_size_inches' }
	],
	related: [
		'grammar/facets',
		'seaborn/relational',
		'seaborn/regression',
		'matplotlib/subplots-layout'
	]
} satisfies ModuleMetaInput;
