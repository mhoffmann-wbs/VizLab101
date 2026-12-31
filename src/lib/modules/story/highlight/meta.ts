import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 40,
	title: {
		en: 'Highlight what the question asks',
		de: 'Hervorheben, wonach die Frage fragt'
	},
	summary: {
		en: 'One chart of captures per species, three questions, three highlights: the robin on top, eleven long-distance migrants scattered from place 3 to 25, four species under 60 captures. The question picks the bars with one condition in pandas; colour, numbers and title follow it in all four libraries.',
		de: 'Ein Diagramm der Fänge pro Art, drei Fragen, drei Hervorhebungen: das Rotkehlchen oben, elf Langstreckenzieher verstreut von Platz 3 bis 25, vier Arten unter 60 Fängen. Die Frage wählt die Balken mit einer Bedingung in pandas; Farbe, Zahlen und Titel folgen ihr in allen vier Bibliotheken.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'DataFrame.set_index' },
		{ lib: 'pandas', api: 'DataFrame.join' },
		{ lib: 'pandas', api: 'Series.value_counts' },
		{ lib: 'pandas', api: 'DataFrame.sort_values' },
		{ lib: 'pandas', api: 'DataFrame.iloc' },
		{ lib: 'pandas', api: 'DataFrame.head' },
		{ lib: 'pandas', api: 'Series.sum' },
		{ lib: 'pandas', api: 'Series.map' },
		{ lib: 'pandas', api: 'Series.tolist' },
		{ lib: 'pandas', api: 'Series.astype' },
		{ lib: 'pandas', api: 'Series.where' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.barh' },
		{ lib: 'matplotlib', api: 'axes.Axes.invert_yaxis' },
		{ lib: 'matplotlib', api: 'axes.Axes.bar_label' },
		{ lib: 'matplotlib', api: 'axes.Axes.set' },
		{ lib: 'matplotlib', api: 'spines#Spine' },
		{ lib: 'matplotlib', api: 'artist.Artist.set_visible' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'barplot' },
		{ lib: 'seaborn', api: 'despine' },
		{ lib: 'plotly', api: 'express.bar' },
		{ lib: 'plotly', api: 'graph_objects.Figure#update_traces' },
		{ lib: 'plotly', api: 'graph_objects.Figure#update_layout' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', guide: 'marks/bar' },
		{ lib: 'altair', guide: 'marks/text' },
		{ lib: 'altair', api: 'channels/X' },
		{ lib: 'altair', api: 'channels/Y' },
		{ lib: 'altair', api: 'api/when' },
		{ lib: 'altair', api: 'api/value' },
		{ lib: 'altair', guide: 'interactions/parameters' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', guide: 'customization' }
	],
	related: [
		'colour/grey-plus-one',
		'story/title-states-finding',
		'choosing/comparison',
		'perception/preattentive'
	]
} satisfies ModuleMetaInput;
