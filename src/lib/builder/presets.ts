// Charts the builder can start from, one per kind of question in chapter 1, all in the storyline.
// builder.test.ts checks that each draws and that every library writes it (or says why not).
import type { Localized } from '#lib/i18n/langs.ts';
import { emptySlot, slotOn, startState, type BuilderState } from './state.ts';

export interface Preset {
	id: string;
	label: Localized;
	state: BuilderState;
}

const base = startState();
const count = { ...emptySlot(), type: 'quantitative' as const, aggregate: 'count' as const };

export const PRESETS: Preset[] = [
	{
		id: 'wings',
		label: { en: 'Wing lengths (histogram)', de: 'Flügellängen (Histogramm)' },
		state: base
	},
	{
		id: 'months',
		label: {
			en: 'Captures per month by strategy',
			de: 'Fänge pro Monat nach Zugstrategie'
		},
		state: {
			...base,
			mark: 'bar',
			x: slotOn('captures', 'month'),
			y: count,
			color: slotOn('captures', 'strategy')
		}
	},
	{
		id: 'wing-mass',
		label: { en: 'Wing against mass, by age', de: 'Flügel gegen Masse, nach Alter' },
		state: {
			...base,
			mark: 'point',
			x: slotOn('captures', 'wing_mm'),
			y: slotOn('captures', 'mass_g'),
			color: slotOn('captures', 'age')
		}
	},
	{
		id: 'species',
		label: { en: 'Captures per species, sorted', de: 'Fänge pro Art, sortiert' },
		state: {
			...base,
			mark: 'bar',
			x: { ...count },
			y: slotOn('captures', 'species'),
			sort: 'descending'
		}
	},
	{
		id: 'nets',
		label: { en: 'Captures per net and month', de: 'Fänge pro Netz und Monat' },
		state: {
			...base,
			mark: 'rect',
			x: slotOn('captures', 'month'),
			y: slotOn('captures', 'net_id'),
			color: count
		}
	},
	{
		id: 'habitat',
		label: {
			en: 'Wing length per habitat (box plots)',
			de: 'Flügellänge pro Lebensraum (Boxplots)'
		},
		state: {
			...base,
			mark: 'boxplot',
			x: slotOn('captures', 'wing_mm'),
			y: slotOn('captures', 'habitat')
		}
	},
	{
		id: 'temperature',
		label: { en: 'Temperature through the year', de: 'Temperatur im Jahresverlauf' },
		state: {
			...base,
			table: 'weather',
			mark: 'line',
			x: slotOn('weather', 'date'),
			y: slotOn('weather', 'temp_c')
		}
	},
	{
		id: 'recoveries',
		label: {
			en: 'How far recovered birds flew (ECDF)',
			de: 'Wie weit wiedergefundene Vögel flogen (ECDF)'
		},
		state: {
			...base,
			table: 'recoveries',
			mark: 'ecdf',
			x: slotOn('recoveries', 'distance_km'),
			y: emptySlot()
		}
	}
];
