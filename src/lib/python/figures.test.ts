// The figures a run hands to the panel (figures.ts), for each of the four libraries, in .venv.
import { describe, expect, it } from 'vitest';
import { hasVenvPython, runFigures } from './testing.ts';

const DATA = `import pandas as pd
birds = pd.DataFrame({
    "species": ["robin", "wren", "robin", "chiffchaff", "wren", "robin"],
    "wing_mm": [74.0, 48.5, 76.0, 59.0, 47.0, 73.5],
    "mass_g": [18.2, 9.1, 19.0, 7.8, 8.6, 17.9],
})
`;

describe.skipIf(!hasVenvPython())('figures from each library', () => {
	it('matplotlib: every open figure as a PNG, after plt.show()', () => {
		const { figures } = runFigures(
			`${DATA}import matplotlib.pyplot as plt\nfig, ax = plt.subplots()\nax.scatter(birds["wing_mm"], birds["mass_g"])\nplt.show()\nplt.figure()\nplt.plot([1, 2])`
		);
		expect(figures.map((f) => f.kind)).toEqual(['png', 'png']);
		const png = Buffer.from((figures[0] as { data: string }).data, 'base64');
		expect(png.subarray(1, 4).toString()).toBe('PNG');
	});

	it('seaborn: drawn by matplotlib, so a PNG', () => {
		const { figures } = runFigures(
			`${DATA}import seaborn as sns\nsns.histplot(birds, x="wing_mm", hue="species")`
		);
		expect(figures.map((f) => f.kind)).toEqual(['png']);
	});

	it('seaborn.objects: a Plot the cell ends with, p.show() and a Plotter, each one PNG', () => {
		const so = `${DATA}import seaborn.objects as so\np = so.Plot(birds, x="wing_mm", y="mass_g").add(so.Dot())\n`;
		for (const end of ['p', 'p.show()', 'p.plot()', 'p.plot(pyplot=True)']) {
			const { figures } = runFigures(so + end);
			expect(
				figures.map((f) => f.kind),
				end
			).toEqual(['png']);
		}
		expect(runFigures(so).figures).toEqual([]);
	});

	it('plotly: the figure the cell ends with, as plotly.js JSON', () => {
		const { figures } = runFigures(
			`${DATA}import plotly.express as px\npx.scatter(birds, x="wing_mm", y="mass_g", color="species")`
		);
		expect(figures).toHaveLength(1);
		expect(figures[0]).toMatchObject({ kind: 'plotly', parsed: { data: expect.any(Array) } });
	});

	it('plotly: fig.show() hands the figure over once, even when the cell also ends with it', () => {
		const { figures } = runFigures(
			`${DATA}import plotly.express as px\nfig = px.histogram(birds, x="wing_mm")\nfig.show()\nfig`
		);
		expect(figures.map((f) => f.kind)).toEqual(['plotly']);
	});

	it('Altair: the chart as a Vega-Lite v6 spec with the data inline', () => {
		const { figures } = runFigures(
			`${DATA}import altair as alt\nalt.Chart(birds).mark_point().encode(x="wing_mm", y="mass_g", color="species")`
		);
		expect(figures).toHaveLength(1);
		const f = figures[0] as { kind: string; parsed: Record<string, unknown> };
		expect(f.kind).toBe('vegalite');
		expect(f.parsed.$schema).toMatch(/vega-lite\/v6\./);
		expect(f.parsed.mark).toMatchObject({ type: 'point' });
		expect(f.parsed.datasets).toBeTruthy();
	});

	it('Altair: a missing value is null in the spec, also in a string column', () => {
		// Altair 6 with pandas 3 writes NaN for a missing string by itself, which isn't JSON.
		const { figures } = runFigures(
			`import pandas as pd, altair as alt\nc = pd.read_csv("captures.csv")\nalt.Chart(c).mark_point().encode(x="wing_mm", y="mass_g")`
		);
		const f = figures[0] as { kind: string; spec: string; parsed: Record<string, unknown> };
		expect(f.spec).not.toContain('NaN');
		const rows = Object.values(f.parsed.datasets as Record<string, Record<string, unknown>[]>)[0];
		expect(rows.length).toBeGreaterThan(4000);
		expect(rows.some((r) => r.sex === null)).toBe(true);
	});

	it('nothing for code that draws nothing', () => {
		expect(runFigures(`${DATA}print(len(birds))`)).toEqual({
			stdout: '6\n',
			figures: [],
			files: []
		});
	});

	it("saved files: the pictures the code wrote, with a PNG's size in pixels; not the dataset or a CSV", () => {
		const { files } = runFigures(
			`${DATA}import matplotlib.pyplot as plt\nfig, ax = plt.subplots(figsize=(4, 3))\nax.plot([1, 2])\nfig.savefig("b.png", dpi=50)\nfig.savefig("a.svg")\nbirds.to_csv("birds.csv")`
		);
		expect(files.map((f) => [f.name, f.kind, f.width, f.height])).toEqual([
			['a.svg', 'svg', undefined, undefined],
			['b.png', 'png', 200, 150]
		]);
		const png = Buffer.from(files[1].data!, 'base64');
		expect(png.length).toBe(files[1].bytes);
		expect(png.subarray(1, 4).toString()).toBe('PNG');
	});
});
