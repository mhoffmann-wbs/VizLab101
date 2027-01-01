import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 40,
	title: {
		en: 'Binning choices: one hump or two',
		de: 'Klassen wählen: ein Gipfel oder zwei'
	},
	summary: {
		en: 'The wings of 265 whitethroats, two species in one column. In 2 or 3 mm bins a dip between them shows from every start; in 4 mm bins the start decides; from 6 mm one hump is all you see. Look at several bin widths and starts, and say which one you show.',
		de: 'Die Flügel von 265 Grasmücken, zwei Arten in einer Spalte. In Klassen von 2 oder 3 mm zeigt sich bei jedem Start eine Senke zwischen ihnen, bei 4 mm entscheidet der Start, ab 6 mm siehst du nur einen Gipfel. Sieh dir mehrere Breiten und Starts an, und sag, welche du zeigst.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.isin' },
		{ lib: 'pandas', api: 'Series.min' },
		{ lib: 'pandas', api: 'Series.max' },
		{ lib: 'pandas', api: 'Series.all' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.hist' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xlabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'histplot' },
		{ lib: 'plotly', api: 'express.histogram' },
		{ lib: 'plotly', api: 'graph_objects.Figure#update_traces' },
		{ lib: 'plotly', api: 'graph_objects.Figure#update_layout' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', guide: 'marks/bar' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', api: 'channels/X' },
		{ lib: 'altair', api: 'channels/Y' },
		{ lib: 'altair', api: 'core/BinParams' },
		{ lib: 'altair', guide: 'transform/bin' },
		{ lib: 'altair', guide: 'customization' }
	],
	related: ['choosing/distribution', 'eda/quality-by-eye', 'seaborn/distributions']
} satisfies ModuleMetaInput;
