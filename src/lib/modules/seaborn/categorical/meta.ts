import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 20,
	title: {
		en: 'Categories in seaborn',
		de: 'Kategorien in seaborn'
	},
	summary: {
		en: 'The mass of 421 goldcrests per fat score as box, violin, strip and swarm plot. The four birds of the fattest class get the widest violin, the box hides how few they are, and the swarm runs out of room. Then the mean with an error bar: ± what?',
		de: 'Die Masse von 421 Wintergoldhähnchen pro Fettstufe als Box-, Violin-, Streifen- und Schwarmdiagramm. Die vier Vögel der fettesten Stufe bekommen die breiteste Violine, die Box verschweigt, wie wenige es sind, und dem Schwarm geht der Platz aus. Dann der Mittelwert mit Fehlerbalken: ± was?'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.DataFrameGroupBy.size' },
		{ lib: 'pandas', api: 'api.typing.SeriesGroupBy.agg' },
		{ lib: 'pandas', api: 'Series.unique' },
		{ lib: 'pandas', api: 'Series.items' },
		{ lib: 'pandas', api: 'DataFrame.round' },
		{ lib: 'seaborn', api: 'boxplot' },
		{ lib: 'seaborn', api: 'violinplot' },
		{ lib: 'seaborn', api: 'stripplot' },
		{ lib: 'seaborn', api: 'swarmplot' },
		{ lib: 'seaborn', guide: 'tutorial/categorical' },
		{ lib: 'seaborn', api: 'pointplot' },
		{ lib: 'seaborn', api: 'barplot' },
		{ lib: 'seaborn', guide: 'tutorial/error_bars' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xticks' },
		{ lib: 'matplotlib', api: 'collections#Collection.get_offsets' },
		{ lib: 'matplotlib', api: 'backend_bases#FigureCanvasBase.draw' },
		{ lib: 'matplotlib', api: 'pyplot.show' }
	],
	related: ['seaborn/distributions', 'choosing/distribution', 'perception/overplotting']
} satisfies ModuleMetaInput;
