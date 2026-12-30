import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 50,
	title: {
		en: 'When interactive helps, and when paper wins',
		de: 'Wann Interaktivität hilft und wann Papier gewinnt'
	},
	summary: {
		en: 'The five impossible birds once more, read on a screen and on paper. A hover label names each of them, but only while a pointer finds it; on a printed page it is gone. A title, a highlight and an annotation per bird carry the finding anywhere. Then six jobs at the observatory, each for a static chart, an interactive one or a table, and what an interactive file weighs: 5 MB for one scatter.',
		de: 'Noch einmal die fünf unmöglichen Vögel, gelesen auf dem Bildschirm und auf Papier. Ein Hover-Label nennt jeden von ihnen, aber nur, solange ein Mauszeiger ihn findet; auf einer gedruckten Seite ist es weg. Ein Titel, eine Hervorhebung und eine Annotation pro Vogel tragen den Befund überallhin. Dann sechs Aufgaben auf der Station, jede für ein statisches Diagramm, ein interaktives oder eine Tabelle, und was eine interaktive Datei wiegt: 5 MB für ein Streudiagramm.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.map' },
		{ lib: 'pandas', api: 'DataFrame.itertuples' },
		{ lib: 'plotly', api: 'express.scatter' },
		{ lib: 'plotly', api: 'graph_objects.Figure#update_traces' },
		{ lib: 'plotly', api: 'graph_objects.Figure#add_annotation' },
		{ lib: 'plotly', api: 'graph_objects.Figure#write_html' },
		{ lib: 'plotly', api: 'graph_objects.Figure#write_image' },
		{ lib: 'plotly', guide: 'text-and-annotations' },
		{ lib: 'plotly', guide: 'interactive-html-export' },
		{ lib: 'plotly', guide: 'static-image-export' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', guide: 'marks/circle' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', guide: 'saving_charts' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.scatter' },
		{ lib: 'matplotlib', api: 'axes.Axes.annotate' },
		{ lib: 'matplotlib', api: 'axes.Axes.set' },
		{ lib: 'matplotlib', api: 'figure.Figure.savefig' }
	],
	related: ['interactive/hover-and-tooltips', 'colour/grey-plus-one', 'matplotlib/saving']
} satisfies ModuleMetaInput;
