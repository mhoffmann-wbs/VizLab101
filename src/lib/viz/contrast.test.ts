// contrast.ts: WCAG luminance and contrast ratio (published values), seaborn's annotation rule against
// seaborn's heatmap in .venv, and what each rule does across viridis. plotly.js's rule is read from
// its source (plotly.js 4.4, components/color: isDark = wcagContrast(c, '#fff') > wcagContrast(c,
// '#444'); the heatmap's auto text colour is contrast(cell colour)); the module checks it in the
// browser.
import { describe, expect, it } from 'vitest';
import { hasVenvPython, runSnippet } from '#lib/python/testing.ts';
import {
	BLACK_WHITE_SWITCH,
	PLOTLY_DARK,
	SEABORN_DARK,
	TEXT_RULES,
	contrastRatio,
	luminance,
	switchLuminance,
	textColor,
	toHex
} from './contrast.ts';
import { VIRIDIS, VIRIDIS_RGB } from './palettes.ts';

describe('WCAG', () => {
	it('luminance: 0 for black, 1 for white, the primaries’ coefficients', () => {
		expect(luminance('#000000')).toBe(0);
		expect(luminance('#ffffff')).toBeCloseTo(1, 12);
		expect(luminance('#ff0000')).toBeCloseTo(0.2126, 12);
		expect(luminance('#00ff00')).toBeCloseTo(0.7152, 12);
		expect(luminance('#fff')).toBe(luminance('#ffffff'));
	});

	it('contrast: 21 for black on white, 1 for a colour on itself; the published greys', () => {
		expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 12);
		expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21, 12);
		expect(contrastRatio('#21918c', '#21918c')).toBe(1);
		// #767676 is the lightest grey that passes 4.5:1 on white; #777777 fails
		expect(contrastRatio('#767676', '#ffffff')).toBeGreaterThan(4.5);
		expect(contrastRatio('#777777', '#ffffff')).toBeLessThan(4.5);
	});

	it('black and white contrast equally at luminance 0.179, both √21 ≈ 4.58', () => {
		expect(BLACK_WHITE_SWITCH).toBeCloseTo(0.1791, 4);
		const atSwitch = (text: number) =>
			(Math.max(text, BLACK_WHITE_SWITCH) + 0.05) / (Math.min(text, BLACK_WHITE_SWITCH) + 0.05);
		expect(atSwitch(0)).toBeCloseTo(Math.sqrt(21), 12);
		expect(atSwitch(1)).toBeCloseTo(Math.sqrt(21), 12);
	});
});

describe('the rules across viridis', () => {
	const worst = (rule: (typeof TEXT_RULES)[number]) =>
		Math.min(...VIRIDIS_RGB.map((c) => contrastRatio(c, textColor(rule, c))));

	it('where each rule switches to dark text', () => {
		expect(switchLuminance('best')).toBeCloseTo(0.1791, 4);
		expect(switchLuminance('plotly')).toBeCloseTo(0.2864, 4);
		expect(switchLuminance('seaborn')).toBe(0.408);
		expect(switchLuminance('black')).toBeUndefined();
		// on viridis: the first of 256 entries that gets dark text
		const first = (rule: 'best' | 'plotly' | 'seaborn') =>
			VIRIDIS_RGB.findIndex((c) => textColor(rule, c) !== '#ffffff');
		expect([first('best'), first('plotly'), first('seaborn')]).toEqual([111, 149, 182]);
	});

	it('the worst contrast each rule leaves on any viridis colour', () => {
		const w = Object.fromEntries(TEXT_RULES.map((r) => [r, Math.round(worst(r) * 100) / 100]));
		expect(w).toEqual({ black: 1.38, white: 1.26, seaborn: 2.31, plotly: 3.12, best: 4.6 });
	});

	it('the dark colours: seaborn’s ".15" grey and plotly.js’s defaultLine', () => {
		expect(SEABORN_DARK).toBe('#262626');
		expect(PLOTLY_DARK).toBe('#444444');
	});
});

describe.skipIf(!hasVenvPython())('seaborn in .venv', () => {
	it('heatmap(annot=True): the same text colour as textColor("seaborn") on all 256 viridis cells', () => {
		const out = runSnippet(String.raw`
import json, numpy as np, seaborn as sns, matplotlib as mpl
from matplotlib.colors import to_hex
from seaborn.utils import relative_luminance
ax = sns.heatmap(np.arange(256).reshape(16, 16), cmap="viridis", annot=True, fmt="d", cbar=False)
cells = ax.collections[0].get_facecolors()
print(json.dumps({
    "cells": [to_hex(c) for c in cells],
    "texts": [to_hex(t.get_color()) for t in ax.texts],
    "rgb": mpl.colormaps["viridis"](np.linspace(0, 1, 256))[:, :3].tolist(),
    "lum": [float(relative_luminance(c)) for c in mpl.colormaps["viridis"](np.linspace(0, 1, 256))],
}))`);
		const py = JSON.parse(out.trim().split('\n').at(-1)!);
		expect(py.cells).toEqual(VIRIDIS);
		// VIRIDIS_RGB: matplotlib's floats to six decimals, which round to VIRIDIS
		VIRIDIS_RGB.forEach((c, i) =>
			c.forEach((v, k) => expect(Math.abs(v - py.rgb[i][k])).toBeLessThanOrEqual(5e-7))
		);
		expect(VIRIDIS_RGB.map(toHex)).toEqual(VIRIDIS);
		expect(py.texts).toEqual(VIRIDIS_RGB.map((c) => textColor('seaborn', c)));
		// seaborn's luminance (threshold 0.03928) and WCAG's (0.04045) agree on viridis
		VIRIDIS_RGB.forEach((c, i) => expect(luminance(c)).toBeCloseTo(py.lum[i], 6));
		// the 8-bit colours would flip entry 182 (luminance 0.40865 in floats, below 0.408 rounded)
		expect(textColor('seaborn', VIRIDIS_RGB[182])).toBe(SEABORN_DARK);
		expect(textColor('seaborn', VIRIDIS[182])).toBe('#ffffff');
	});
});
