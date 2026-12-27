import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 40,
	title: {
		en: 'Regression lines in seaborn',
		de: 'Regressionslinien in seaborn'
	},
	summary: {
		en: 'regplot on wing and mass of 323 blackcaps, 81 redstarts and 27 wheatears. The band says how sure the line is, not where the birds are: it holds 31 of the 323 blackcaps. It narrows with more birds, widens at the ends and with order=2, and seaborn bootstraps it, so it moves from run to run.',
		de: 'regplot auf Flügel und Masse von 323 Mönchsgrasmücken, 81 Gartenrotschwänzen und 27 Steinschmätzern. Das Band sagt, wie sicher die Linie ist, nicht, wo die Vögel liegen: Es enthält 31 der 323 Mönchsgrasmücken. Es wird mit mehr Vögeln schmaler, an den Enden und mit order=2 breiter, und seaborn bootstrappt es, also bewegt es sich von Lauf zu Lauf.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.isin' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'Series.std' },
		{ lib: 'seaborn', api: 'regplot' },
		{ lib: 'seaborn', guide: 'tutorial/regression' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'collections#Collection.get_paths' }
	],
	related: ['seaborn/relational', 'choosing/relationship', 'grammar/layers', 'why-look/same-stats']
} satisfies ModuleMetaInput;
