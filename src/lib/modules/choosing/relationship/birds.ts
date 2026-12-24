// Wing and mass of the robins and redstarts, the two columns the module puts against each other. One
// line through all birds falls; one line per species rises (Simpson's paradox): redstarts have longer
// wings but weigh less. The 192 g robin (a decimal slip, see why-look/first-look) is left out, as the
// panel's `mass_g < 100` does. Lines and r as `np.polyfit(x, y, 1)` / `Series.corr` (summarise from
// same-stats); relationship.test.ts pins them against seaborn and pandas in .venv.
import { skerryholm } from '#lib/data/index.ts';
import type { ChartSpec } from '#lib/gg/spec.ts';
import { summarise, type Summary } from '#lib/modules/why-look/same-stats/summary.ts';

export const SPECIES = ['ROBIN', 'REDST'] as const;
export type Species = (typeof SPECIES)[number];
/** Masses at or above this are slips (the 192 g robin); the panel drops them with `mass_g < 100`. */
export const MASS_BELOW = 100;

const captures = skerryholm.find((t) => t.name === 'captures')!;
const col = (name: string) => captures.columns.findIndex((c) => c.name === name);
const [iSpecies, iWing, iMass] = [col('species'), col('wing_mm'), col('mass_g')];

export interface Bird {
	species: Species;
	wing: number;
	mass: number;
}

/** Every robin and redstart with both measurements, in the order of captures.csv (the slip included). */
export const ALL: Bird[] = captures.rows
	.filter(
		(r) =>
			SPECIES.includes(r[iSpecies] as Species) &&
			typeof r[iWing] === 'number' &&
			typeof r[iMass] === 'number'
	)
	.map((r) => ({
		species: r[iSpecies] as Species,
		wing: r[iWing] as number,
		mass: r[iMass] as number
	}));

/** The birds the lesson and the panels draw: without the slip. */
export const BIRDS = ALL.filter((b) => b.mass < MASS_BELOW);
export const SLIPS = ALL.filter((b) => b.mass >= MASS_BELOW);

/** x = wing, y = mass. */
export const fit = (birds: Bird[]): Summary =>
	summarise(birds.map((b) => ({ x: b.wing, y: b.mass })));

export const ofSpecies = (sp: Species, birds = BIRDS) => birds.filter((b) => b.species === sp);

/** The pooled line and one line per species. */
export const FITS = {
	all: fit(BIRDS),
	ROBIN: fit(ofSpecies('ROBIN')),
	REDST: fit(ofSpecies('REDST'))
};

/** The four-library panel: the scatter, coloured by species (the grammar engine writes the code). */
export const spec: ChartSpec = {
	table: 'captures',
	filter: [
		{ field: 'species', oneOf: [...SPECIES] },
		{ field: 'mass_g', lt: MASS_BELOW }
	],
	mark: 'point',
	x: { field: 'wing_mm', type: 'quantitative', scale: { zero: false } },
	y: { field: 'mass_g', type: 'quantitative', scale: { zero: false } },
	color: { field: 'species', type: 'nominal' },
	title: 'Wing and mass of robins and redstarts'
};
