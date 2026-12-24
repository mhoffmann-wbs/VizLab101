// Every palette in palettes.ts against the library that defines it (.venv for matplotlib / seaborn /
// plotly, the vega runtime the Altair panels load for tableau10).
import { describe, expect, it } from 'vitest';
import * as vega from 'vega';
import { compile } from 'vega-lite';
import { hasVenvPython, runSnippet } from '#lib/python/testing.ts';
import {
	JET,
	PLOTLY,
	PLOTLY_VIRIDIS,
	RDBU,
	SEABORN_COLORBLIND,
	SEABORN_DEEP,
	TAB10,
	TABLEAU10,
	VIRIDIS,
	lightness,
	sampleColormap,
	sampleStops
} from './palettes.ts';

const TS = [0, 0.001, 0.25, 0.5, 0.5019, 0.75, 0.999, 1, -0.2, 1.3];

describe.skipIf(!hasVenvPython())('palettes against the Python libraries', () => {
	const py = JSON.parse(
		runSnippet(String.raw`
import json, numpy as np, matplotlib as mpl, seaborn as sns, plotly.colors as pc, plotly.io as pio
from matplotlib.colors import to_hex
grid = np.linspace(0, 1, 256)
out = {
    "viridis": [to_hex(c) for c in mpl.colormaps["viridis"](grid)],
    "jet": [to_hex(c) for c in mpl.colormaps["jet"](grid)],
    "rdbu": [to_hex(c) for c in mpl.colormaps["RdBu"](grid)],
    "tab10_at": [to_hex(mpl.colormaps["tab10"](float(t))) for t in ${JSON.stringify(TS)}],
    "viridis_at": [to_hex(mpl.colormaps["viridis"](float(t))) for t in ${JSON.stringify(TS)}],
    "cycle": mpl.rcParams["axes.prop_cycle"].by_key()["color"],
    "deep": sns.color_palette("deep").as_hex(),
    "colorblind": sns.color_palette("colorblind").as_hex(),
    "sns_default": sns.color_palette().as_hex(),
    "plotly": [c.lower() for c in pc.qualitative.Plotly],
    "plotly_viridis": [c.lower() for c in pc.sequential.Viridis],
    "viridis_scale": pc.get_colorscale("viridis"),
    "plotly_at": [pc.find_intermediate_color(*[pc.hex_to_rgb(c) for c in pc.sequential.Viridis[int(min(t * 9, 8)):int(min(t * 9, 8)) + 2]], t * 9 - int(min(t * 9, 8))) for t in (0, 0.1, 0.5, 0.77, 1)],
    "template": [c.lower() for c in pio.templates[pio.templates.default].layout.colorway],
}
sns.set_theme()
out["sns_themed"] = sns.color_palette().as_hex()
print(json.dumps(out))`)
	);

	it('viridis, jet and RdBu: all 256 entries', () => {
		expect(VIRIDIS).toEqual(py.viridis);
		expect(JET).toEqual(py.jet);
		expect(RDBU).toEqual(py.rdbu);
		expect(sampleColormap(RDBU, 0.5)).toBe('#f6f7f7');
	});

	it('sampleColormap picks the entry cmap(t) picks, clamped at both ends', () => {
		expect(TS.map((t) => sampleColormap(VIRIDIS, t))).toEqual(py.viridis_at);
		// A listed map: cmap="tab10" cuts [0, 1] into ten equal bands.
		expect(TS.map((t) => sampleColormap(TAB10, t))).toEqual(py.tab10_at);
	});

	it('default categorical colours of matplotlib, seaborn and plotly', () => {
		expect(TAB10).toEqual(py.cycle);
		expect(SEABORN_DEEP).toEqual(py.deep);
		expect(SEABORN_COLORBLIND).toEqual(py.colorblind);
		// seaborn's default palette is matplotlib's cycle until sns.set_theme() switches it to "deep".
		expect(py.sns_default).toEqual(TAB10);
		expect(py.sns_themed).toEqual(SEABORN_DEEP);
		expect(PLOTLY).toEqual(py.plotly);
		expect(PLOTLY).toEqual(py.template);
	});

	it('plotly’s viridis: ten even stops, blended in RGB', () => {
		expect(PLOTLY_VIRIDIS).toEqual(py.plotly_viridis);
		py.viridis_scale.forEach((s: [number, string], i: number) =>
			expect(s[0]).toBeCloseTo(i / 9, 12)
		);
		const hex = (rgb: number[]) =>
			'#' + rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
		expect([0, 0.1, 0.5, 0.77, 1].map((t) => sampleStops(PLOTLY_VIRIDIS, t))).toEqual(
			py.plotly_at.map(hex)
		);
		// a unit or two per channel from matplotlib's 256 colours
		expect(sampleStops(PLOTLY_VIRIDIS, 0.5)).toBe('#23908c');
		expect(sampleColormap(VIRIDIS, 0.5)).toBe('#21918c');
	});
});

it("tableau10 is Vega's scheme and what a nominal colour gets in Vega-Lite", async () => {
	expect(TABLEAU10).toEqual(vega.scheme('tableau10'));
	const spec = compile({
		data: { values: ['dune', 'reed', 'garden'].map((habitat, i) => ({ habitat, n: i })) },
		mark: 'point',
		encoding: {
			x: { field: 'n', type: 'quantitative' },
			color: { field: 'habitat', type: 'nominal' }
		}
	}).spec;
	const view = new vega.View(vega.parse(spec), { renderer: 'none' });
	await view.runAsync();
	// Vega sorts a nominal domain alphabetically.
	expect(view.scale('color').domain()).toEqual(['dune', 'garden', 'reed']);
	expect(view.scale('color').range()).toEqual(TABLEAU10);
});

it('lightness is CIELAB L* (D65): the published values of black, white, grey and the primaries', () => {
	const L = (hex: string) => Math.round(lightness(hex) * 100) / 100;
	expect([L('#000000'), L('#ffffff')]).toEqual([0, 100]);
	expect(L('#808080')).toBeCloseTo(53.59, 1);
	expect([L('#ff0000'), L('#00ff00'), L('#0000ff')].map((v) => Math.round(v * 10) / 10)).toEqual([
		53.2, 87.7, 32.3
	]);
	// Very dark colours sit on the linear part of the L* curve.
	expect(lightness('#010101')).toBeCloseTo(0.27, 2);
});
