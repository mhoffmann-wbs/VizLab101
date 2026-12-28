import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 40,
	title: {
		en: 'Altair selections: brush the days, see the birds',
		de: 'Altair-Auswahlen: Tage markieren, Vögel sehen'
	},
	summary: {
		en: 'An interval selection on a bar chart of the captures per day, linked to the scatter of wing against mass below it. Brush May and the thrushes are gone, brush October and a third of the birds are thrushes. A colour condition keeps the season’s axes but buries the brushed birds under later ones, a filtered layer puts them on top, a filter fits the axes to them. And a day counts when the brush covers the left edge of its bar.',
		de: 'Eine Intervall-Auswahl auf einem Balkendiagramm der Fänge pro Tag, verknüpft mit dem Streudiagramm von Flügel gegen Masse darunter. Markier den Mai, und die Drosseln sind weg; markier den Oktober, und ein Drittel der Vögel sind Drosseln. Eine Farbbedingung behält die Achsen der Saison, begräbt die markierten Vögel aber unter späteren, eine gefilterte Ebene legt sie obenauf, ein Filter passt die Achsen an sie an. Und ein Tag zählt, wenn der Pinsel die linke Kante seines Balkens bedeckt.'
	},
	docs: [
		{ lib: 'pandas', api: 'read_csv' },
		{ lib: 'altair', api: 'toplevel/Chart' },
		{ lib: 'altair', api: 'api/selection_interval' },
		{ lib: 'altair', api: 'api/selection_point' },
		{ lib: 'altair', api: 'api/when' },
		{ lib: 'altair', api: 'api/value' },
		{ lib: 'altair', api: 'core/DateTime' },
		{ lib: 'altair', api: 'channels/X' },
		{ lib: 'altair', api: 'channels/Y' },
		{ lib: 'altair', api: 'api/layer' },
		{ lib: 'altair', api: 'toplevel/VConcatChart' },
		{ lib: 'altair', guide: 'interactions/index' },
		{ lib: 'altair', guide: 'interactions/parameters' },
		{ lib: 'altair', guide: 'interactions/bindings_widgets' },
		{ lib: 'altair', guide: 'transform/filter' },
		{ lib: 'altair', guide: 'marks/bar' },
		{ lib: 'altair', guide: 'marks/circle' },
		{ lib: 'altair', guide: 'encodings/index' },
		{ lib: 'altair', guide: 'customization' },
		{ lib: 'altair', guide: 'compound_charts' },
		{ lib: 'altair', guide: 'internals' }
	],
	related: ['interactive/hover-and-tooltips', 'grammar/facets', 'grammar/data-aesthetics-marks']
} satisfies ModuleMetaInput;
