import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 20,
	title: {
		en: 'What pops out at a glance',
		de: 'Was auf einen Blick heraussticht'
	},
	summary: {
		en: 'Find one redstart among robins: by colour it pops out, however many birds there are; by colour and shape together you search bird by bird. Then colour and shape for the same species in four libraries.',
		de: 'Finde einen Gartenrotschwanz unter Rotkehlchen: An der Farbe springt er ins Auge, egal wie viele Vögel es sind; an Farbe und Form zusammen suchst du Vogel für Vogel. Dann Farbe und Form für dieselbe Art in vier Bibliotheken.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.isin' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.scatter' },
		{ lib: 'matplotlib', guide: 'gallery/lines_bars_and_markers/marker_reference' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xlabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.legend' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'scatterplot' },
		{ lib: 'seaborn', guide: 'tutorial/relational' },
		{ lib: 'plotly', api: 'express.scatter' },
		{ lib: 'plotly', guide: 'marker-style' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', guide: 'marks/point' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', api: 'channels/X' },
		{ lib: 'altair', api: 'channels/Y' },
		{ lib: 'altair', api: 'channels/Shape' },
		{ lib: 'altair', api: 'core/Scale' },
		{ lib: 'altair', guide: 'customization' }
	],
	related: ['perception/encoding-ranking', 'choosing/relationship']
} satisfies ModuleMetaInput;
