import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 60,
	title: {
		en: 'Pies and 3D: the wedge in front wins',
		de: 'Torten und 3D: Das Stück vorne gewinnt'
	},
	summary: {
		en: 'Captures per habitat as a 3D pie: turn it, and the scrub nets’ wedge takes between 18.5 and 33 % of the ink, the reed nets’ between 17.3 and 31.1 %, though scrub caught 66 birds more. Sorted bars with the shares written on show it the same way from every side.',
		de: 'Fänge pro Lebensraum als 3D-Torte: Dreh sie, und das Stück der Gebüschnetze bekommt zwischen 18,5 und 33 % der Farbe, das der Schilfnetze zwischen 17,3 und 31,1 %, obwohl Gebüsch 66 Vögel mehr gefangen hat. Sortierte Balken mit den Anteilen daran zeigen es von jeder Seite gleich.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'DataFrame.merge' },
		{ lib: 'pandas', api: 'Series.value_counts' },
		{ lib: 'pandas', api: 'Series.sum' },
		{ lib: 'pandas', api: 'Series.round' },
		{ lib: 'pandas', api: 'Series.rename_axis' },
		{ lib: 'pandas', api: 'Series.reset_index' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.pie' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.barh' },
		{ lib: 'matplotlib', api: 'axes.Axes.invert_yaxis' },
		{ lib: 'matplotlib', api: 'axes.Axes.bar_label' },
		{ lib: 'matplotlib', api: 'axes.Axes.set' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'barplot' },
		{ lib: 'plotly', api: 'express.bar' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', guide: 'marks/bar' },
		{ lib: 'altair', guide: 'marks/text' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', api: 'channels/X' },
		{ lib: 'altair', api: 'channels/Y' },
		{ lib: 'altair', api: 'channels/Text' },
		{ lib: 'altair', guide: 'customization' }
	],
	related: ['perception/encoding-ranking', 'choosing/composition', 'honest/normalise-first']
} satisfies ModuleMetaInput;
