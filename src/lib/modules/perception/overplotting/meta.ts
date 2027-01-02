import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 50,
	title: {
		en: 'Overplotting: when dots hide dots',
		de: 'Overplotting: wenn Punkte Punkte verdecken'
	},
	summary: {
		en: '4,499 captures as dots: opaque, the thrushes look as many as the small birds, which are 82 % of them. Transparency and hexagons show where the birds really are. Then 421 goldcrests on 78 spots: jitter or a 2D histogram.',
		de: '4.499 Fänge als Punkte: deckend wirken die Drosseln so zahlreich wie die Kleinvögel, die 82 % ausmachen. Transparenz und Sechsecke zeigen, wo die Vögel wirklich sind. Dann 421 Wintergoldhähnchen auf 78 Stellen: Jitter oder ein 2D-Histogramm.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'pandas', api: 'Series.sum' },
		{ lib: 'pandas', api: 'Series.mean' },
		{ lib: 'pandas', api: 'DataFrame.groupby' },
		{ lib: 'pandas', api: 'api.typing.DataFrameGroupBy.size' },
		{ lib: 'pandas', api: 'Series.max' },
		{ lib: 'matplotlib', api: 'axes.Axes.hist2d' },
		{ lib: 'matplotlib', api: 'pyplot.subplots' },
		{ lib: 'matplotlib', api: 'axes.Axes.scatter' },
		{ lib: 'matplotlib', api: 'axes.Axes.hexbin' },
		{ lib: 'matplotlib', api: 'figure.Figure.colorbar' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_xlabel' },
		{ lib: 'matplotlib', api: 'axes.Axes.set_ylabel' },
		{ lib: 'matplotlib', api: 'pyplot.show' },
		{ lib: 'seaborn', api: 'scatterplot' },
		{ lib: 'seaborn', api: 'kdeplot' },
		{ lib: 'plotly', api: 'express.scatter' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', guide: 'marks/point' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', guide: 'customization' }
	],
	related: ['perception/encoding-ranking', 'choosing/relationship']
} satisfies ModuleMetaInput;
