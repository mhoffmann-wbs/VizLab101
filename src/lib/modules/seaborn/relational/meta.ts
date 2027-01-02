import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 30,
	title: {
		en: 'hue, size and style in seaborn',
		de: 'hue, size und style in seaborn'
	},
	summary: {
		en: 'Wing against mass of 323 blackcaps, with fat, sex and age on colour, size and marker. A number becomes a range from light to dark and from small to large, a category a list in the order of the file: the lean birds almost vanish, and the males look four times as big. Then the band of lineplot: the mean captures per day, and how sure that mean is.',
		de: 'Flügel gegen Masse von 323 Mönchsgrasmücken, mit Fett, Geschlecht und Alter auf Farbe, Größe und Marker. Eine Zahl wird zu einer Spanne von hell nach dunkel und von klein nach groß, eine Kategorie zu einer Liste in der Reihenfolge der Datei: Die mageren Vögel verschwinden fast, und die Männchen wirken viermal so groß. Dann das Band von lineplot: Mittelwert der Fänge pro Tag, und wie sicher er ist.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'DataFrame' },
		{ lib: 'pandas', api: 'Series.to_numpy' },
		{ lib: 'pandas', api: 'DataFrame.drop_duplicates' },
		{ lib: 'pandas', api: 'DataFrame.sort_values' },
		{ lib: 'pandas', api: 'DataFrame.to_string' },
		{ lib: 'pandas', api: 'DataFrame.merge' },
		{ lib: 'pandas', api: 'Series.dt.normalize' },
		{ lib: 'pandas', api: 'Series.dt.month' },
		{ lib: 'pandas', api: 'MultiIndex.from_product' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'Series.reindex' },
		{ lib: 'pandas', api: 'Series.rename' },
		{ lib: 'pandas', api: 'Series.reset_index' },
		{ lib: 'pandas', api: 'Series.unique' },
		{ lib: 'pandas', api: 'DataFrame.nlargest' },
		{ lib: 'pandas', api: 'DataFrame.head' },
		{ lib: 'pandas', api: 'api.typing.DataFrameGroupBy.size' },
		{ lib: 'pandas', api: 'api.typing.SeriesGroupBy.mean' },
		{ lib: 'pandas', api: 'DataFrame.round' },
		{ lib: 'seaborn', api: 'scatterplot' },
		{ lib: 'seaborn', api: 'lineplot' },
		{ lib: 'seaborn', guide: 'tutorial/error_bars' },
		{ lib: 'seaborn', guide: 'tutorial/relational' },
		{ lib: 'seaborn', guide: 'tutorial/color_palettes' },
		{ lib: 'matplotlib', api: 'colors.to_hex' },
		{ lib: 'matplotlib', api: 'collections#Collection.get_facecolor' },
		{ lib: 'matplotlib', api: 'collections#PathCollection.get_sizes' },
		{ lib: 'matplotlib', api: 'collections#Collection.get_paths' }
	],
	related: [
		'seaborn/categorical',
		'choosing/relationship',
		'perception/preattentive',
		'colour/contrast-and-labels'
	]
} satisfies ModuleMetaInput;
