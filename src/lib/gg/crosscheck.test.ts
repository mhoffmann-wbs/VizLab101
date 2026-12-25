// The corpus through the crosscheck (gg/crosscheck.ts), and what each library refuses to write.
import { describe, expect, it } from 'vitest';
import { codegen, LIBRARIES, type Library } from './codegen/index.ts';
import { corpus } from './corpus.ts';
import { crosscheck } from './crosscheck.ts';

const NAMES = Object.keys(corpus);

/** What a library refuses to write, on purpose (codegen returns a reason). */
const REFUSED: Record<Library, string[]> = {
	matplotlib: ['density'],
	seaborn: ['barPolar', 'barPolarListed', 'barPolarSum', 'histogramMean'],
	plotly: ['layerFitOverPoints', 'layerPointsOverFit', 'density', 'fitLine'],
	altair: []
};

describe('gg codegen: what each library refuses', () => {
	it.each(LIBRARIES)('%s', (lib) => {
		const refused = NAMES.filter((n) => !codegen(corpus[n], lib).ok);
		expect(refused).toEqual(REFUSED[lib]);
	});
});

crosscheck('gg crosscheck: every corpus spec in every library', corpus);
