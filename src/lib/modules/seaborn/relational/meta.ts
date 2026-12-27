import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 30,
	title: {
		en: 'hue, size and style in seaborn',
		de: 'hue, size und style in seaborn'
	},
	summary: {
		en: 'Wing against mass of 323 blackcaps, with fat, sex and age on colour, size and marker. A number becomes a range from light to dark and from small to large, a category a list in the order of the file: the lean birds almost vanish, and the males look four times as big.',
		de: 'Flügel gegen Masse von 323 Mönchsgrasmücken, mit Fett, Geschlecht und Alter auf Farbe, Größe und Marker. Eine Zahl wird zu einer Spanne von hell nach dunkel und von klein nach groß, eine Kategorie zu einer Liste in der Reihenfolge der Datei: Die mageren Vögel verschwinden fast, und die Männchen wirken viermal so groß.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'DataFrame' },
		{ lib: 'pandas', api: 'Series.to_numpy' },
		{ lib: 'pandas', api: 'DataFrame.drop_duplicates' },
		{ lib: 'pandas', api: 'DataFrame.sort_values' },
		{ lib: 'pandas', api: 'DataFrame.to_string' },
		{ lib: 'seaborn', api: 'scatterplot' },
		{ lib: 'seaborn', guide: 'tutorial/relational' },
		{ lib: 'seaborn', guide: 'tutorial/color_palettes' },
		{ lib: 'matplotlib', api: 'colors.to_hex' },
		{ lib: 'matplotlib', api: 'collections#Collection.get_facecolor' },
		{ lib: 'matplotlib', api: 'collections#PathCollection.get_sizes' }
	],
	related: [
		'seaborn/categorical',
		'choosing/relationship',
		'perception/preattentive',
		'colour/contrast-and-labels'
	]
} satisfies ModuleMetaInput;
