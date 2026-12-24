// Mean mass of the robins per fat class (0–4), the chart the module draws with bars and with dots. Fat
// birds are heavier, by about a fifth from class 0 to 4: a real difference, but far from zero. The 192 g
// robin (a decimal slip) is left out, and so are fat classes 5 and 6 (7 birds). Means from the grammar
// engine, from the same spec the four-library panel draws; bars-start-at-zero.test.ts pins them
// against pandas.
import type { ChartSpec } from '#lib/gg/spec.ts';
import { render } from '#lib/gg/render.ts';

export const spec: ChartSpec = {
	table: 'captures',
	filter: [
		{ field: 'species', oneOf: ['ROBIN'] },
		{ field: 'mass_g', lt: 100 },
		{ field: 'fat', lt: 5 }
	],
	mark: 'bar',
	x: { field: 'fat', type: 'ordinal' },
	y: { field: 'mass_g', type: 'quantitative', aggregate: 'mean' },
	title: 'Mean mass of robins by fat score'
};

export interface FatMean {
	fat: string;
	mass: number;
}

export const MEANS: FatMean[] = render(spec).panels[0].bars.map((b) => ({
	fat: b.x as string,
	mass: b.y1
}));

/** How many times as long the last bar is as the first when the axis starts at `start` (g). */
export function lengthRatio(start: number, means = MEANS): number {
	return (means.at(-1)!.mass - start) / (means[0].mass - start);
}

/** How many times as heavy the fat-4 robins are as the fat-0 robins. */
export const MASS_RATIO = MEANS.at(-1)!.mass / MEANS[0].mass;

/** Where the lesson's axis starts at first: cut just below the lightest mean. */
export const FIRST_START = 16.5;
/** The slider's top: just below the lightest mean (17.07 g), so every bar keeps some length. */
export const MAX_START = 17;
