import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 60,
	title: {
		en: 'The objects interface: so.Plot, layer by layer',
		de: 'Das Objects-Interface: so.Plot, Ebene für Ebene'
	},
	summary: {
		en: 'seaborn.objects is the grammar of graphics in seaborn: a Plot with its variables, and layers of mark, stat and move. Where color= goes decides which layers split by sex. PolyFit fits a parabola unless you say otherwise, and a line without colour takes the males’ blue.',
		de: 'seaborn.objects ist die Grammatik der Grafik in seaborn: ein Plot mit seinen Variablen und Ebenen aus Mark, Stat und Move. Wo color= steht, entscheidet, welche Ebenen sich nach Geschlecht teilen. PolyFit passt eine Parabel an, wenn du nichts anderes sagst, und eine Linie ohne Farbe nimmt das Blau der Männchen.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'seaborn', api: 'objects.Plot' },
		{ lib: 'seaborn', api: 'objects.Plot.add' },
		{ lib: 'seaborn', api: 'objects.Dots' },
		{ lib: 'seaborn', api: 'objects.Line' },
		{ lib: 'seaborn', api: 'objects.Agg' },
		{ lib: 'seaborn', api: 'objects.PolyFit' },
		{ lib: 'seaborn', api: 'objects.Jitter' },
		{ lib: 'seaborn', api: 'objects.Plot.facet' },
		{ lib: 'seaborn', api: 'objects.Plot.label' },
		{ lib: 'seaborn', api: 'objects.Plot.on' },
		{ lib: 'seaborn', api: 'objects.Plot.plot' },
		{ lib: 'seaborn', guide: 'tutorial/objects_interface' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'pandas', api: 'Series' },
		{ lib: 'pandas', api: 'Series.round' },
		{ lib: 'matplotlib', api: 'lines.Line2D#get_xdata' },
		{ lib: 'matplotlib', api: 'lines.Line2D#get_ydata' }
	],
	related: [
		'grammar/data-aesthetics-marks',
		'grammar/layers',
		'seaborn/regression',
		'perception/overplotting'
	]
} satisfies ModuleMetaInput;
