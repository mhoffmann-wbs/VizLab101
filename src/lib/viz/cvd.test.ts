// cvd.ts against independent numbers: CIEDE2000 against the test data Sharma, Wu & Dalal (2005)
// published with the formula; CIELAB against palettes.ts' lightness; the simulation against the same
// matrices run in NumPy (.venv) as colorspacious applies them (linear sRGB, clipped for display).
import { describe, expect, it } from 'vitest';
import { hasVenvPython, runSnippet } from '#lib/python/testing.ts';
import { CVD_MATRICES, deltaE2000, difference, lab, simulate } from './cvd.ts';
import { lightness, TAB10, SEABORN_COLORBLIND } from './palettes.ts';

describe('CIEDE2000', () => {
	// Sharma, Wu & Dalal (2005), Table 1: pairs 1, 2, 3, 7, 17–20, 26, 31 and 34 (rounded to 4 places).
	const pairs: [[number, number, number], [number, number, number], number][] = [
		[[50, 2.6772, -79.7751], [50, 0, -82.7485], 2.0425],
		[[50, 3.1571, -77.2803], [50, 0, -82.7485], 2.8615],
		[[50, 2.8361, -74.02], [50, 0, -82.7485], 3.4412],
		[[50, 0, 0], [50, -1, 2], 2.3669],
		[[50, 2.5, 0], [73, 25, -18], 27.1492],
		[[50, 2.5, 0], [61, -5, 29], 22.8977],
		[[50, 2.5, 0], [56, -27, -3], 31.903],
		[[50, 2.5, 0], [58, 24, 15], 19.4535],
		[[50, 2.5, 0], [50, 3.1736, 0.5854], 1],
		[[2.0776, 0.0795, -1.135], [0.9033, -0.0636, -0.5514], 0.9082],
		[[60.2574, -34.0099, 36.2677], [60.4626, -34.1751, 39.4387], 1.2644]
	];
	it.each(pairs)('%j vs %j: %d', (a, b, want) => {
		expect(deltaE2000(a, b)).toBeCloseTo(want, 4);
		expect(deltaE2000(b, a)).toBeCloseTo(want, 4);
	});

	it('a colour against itself: 0', () => {
		for (const c of TAB10) expect(difference(c, c)).toBe(0);
	});
});

describe('CIELAB', () => {
	it('white is L* 100 with a*, b* 0; black is 0', () => {
		const [l, a, b] = lab('#ffffff');
		expect(l).toBeCloseTo(100, 3);
		expect(Math.abs(a) + Math.abs(b)).toBeLessThan(0.01);
		expect(lab('#000000')[0]).toBe(0);
	});

	it('L* is palettes.ts’ lightness', () => {
		for (const c of [...TAB10, ...SEABORN_COLORBLIND])
			expect(lab(c)[0]).toBeCloseTo(lightness(c), 9);
	});
});

describe('simulation', () => {
	it('normal vision changes nothing; grey stays grey (rows sum to 1)', () => {
		expect(simulate('#1F77B4', 'normal')).toBe('#1f77b4');
		for (const m of Object.values(CVD_MATRICES))
			for (const row of m) expect(row.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 5);
		for (const v of ['protanopia', 'deuteranopia'] as const)
			for (const g of ['#000000', '#808080', '#ffffff']) expect(simulate(g, v)).toBe(g);
	});

	describe.skipIf(!hasVenvPython())('against NumPy', () => {
		it('every tab10 and colorblind colour, both kinds', () => {
			const colours = [...TAB10, ...SEABORN_COLORBLIND, '#ff0000', '#00ff00', '#0000ff'];
			const out = runSnippet(String.raw`
import json, numpy as np
from matplotlib.colors import to_hex, to_rgb
M = ${JSON.stringify(CVD_MATRICES)}
def simulate(colour, kind):
    rgb = np.array(to_rgb(colour))
    lin = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    seen = np.clip(np.array(M[kind]) @ lin, 0, 1)
    return to_hex(np.where(seen <= 0.0031308, 12.92 * seen, 1.055 * seen ** (1 / 2.4) - 0.055))
print(json.dumps({k: [simulate(c, k) for c in ${JSON.stringify(colours)}] for k in M}))`);
			const py = JSON.parse(out.trim()) as Record<string, string[]>;
			for (const k of ['protanopia', 'deuteranopia'] as const)
				expect(colours.map((c) => simulate(c, k))).toEqual(py[k]);
		});
	});
});
