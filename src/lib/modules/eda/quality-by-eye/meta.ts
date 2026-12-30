import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 70,
	title: {
		en: 'Quality by eye: every kind of error has a shape',
		de: 'Qualität mit bloßem Auge: Jede Art von Fehler hat eine Form'
	},
	summary: {
		en: 'One ringer rounds every wing to 0 or 5. In seaborn’s default bins you can’t tell that from the comb the bins make themselves; in 1 mm bins and in a chart of last digits it is plain, and it moves the robins’ median from 73 to 70 mm. Four masses lost their decimal point and one bird had wing and mass swapped: on log axes each slip sits one decade above its species, and the swap is a bird mirrored across the line mass = wing.',
		de: 'Ein Beringer rundet jeden Flügel auf 0 oder 5. In seaborns Standardklassen kannst du das nicht vom Kamm unterscheiden, den die Klassen selbst erzeugen; in Klassen von 1 mm und in einem Diagramm der letzten Ziffern ist es deutlich, und es verschiebt den Median der Rotkehlchen von 73 auf 70 mm. Vier Massen haben ihr Komma verloren, und bei einem Vogel sind Flügel und Masse vertauscht: Auf logarithmischen Achsen liegt jeder Kommafehler eine Dekade über seiner Art, und der Tausch ist ein Vogel, gespiegelt an der Linie Masse = Flügel.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'crosstab' },
		{ lib: 'pandas', api: 'Series.where' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.SeriesGroupBy.agg' },
		{ lib: 'pandas', api: 'api.typing.SeriesGroupBy.transform' },
		{ lib: 'pandas', api: 'DataFrame.copy' },
		{ lib: 'pandas', api: 'Series.round' },
		{ lib: 'pandas', api: 'DataFrame.round' },
		{ lib: 'pandas', api: 'DataFrame.to_string' },
		{ lib: 'pandas', api: 'DataFrame.iterrows' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.annotate' },
		{ lib: 'matplotlib', api: 'axes.Axes.axline' },
		{ lib: 'matplotlib', api: 'axes.Axes.set' },
		{ lib: 'seaborn', api: 'heatmap' },
		{ lib: 'seaborn', api: 'histplot' },
		{ lib: 'seaborn', api: 'scatterplot' }
	],
	related: ['eda/univariate', 'eda/bivariate', 'choosing/distribution']
} satisfies ModuleMetaInput;
