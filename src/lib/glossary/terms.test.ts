import { describe, expect, it } from 'vitest';
import { getModule } from '#lib/modules/registry.ts';
import { AA_LARGE, AA_TEXT, contrastRatio } from '#lib/viz/contrast.ts';
import { JET, VIRIDIS, lightness } from '#lib/viz/palettes.ts';
import { hasVenvPython, runSnippet } from '#lib/python/testing.ts';
import { terms } from './terms.ts';

describe('glossary', () => {
	it('every term has both languages and links 1–3 modules that exist', () => {
		for (const x of terms) {
			for (const lang of ['en', 'de'] as const) {
				expect(x.term[lang].trim(), `${x.id} term.${lang}`).not.toBe('');
				expect(x.definition[lang].trim(), `${x.id} definition.${lang}`).not.toBe('');
			}
			expect(x.modules.length, x.id).toBeGreaterThan(0);
			expect(x.modules.length, x.id).toBeLessThanOrEqual(3);
			for (const m of x.modules) {
				const [chapter, slug] = m.split('/');
				expect(getModule(chapter, slug), `${x.id} → ${m}`).toBeDefined();
			}
		}
	});

	it('ids are unique kebab-case, and every see-also points to a term', () => {
		const ids = terms.map((x) => x.id);
		expect(new Set(ids).size).toBe(ids.length);
		for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
		for (const x of terms) for (const s of x.see ?? []) expect(ids, `${x.id} → ${s}`).toContain(s);
	});

	it('contrast ratio: 1:1 to 21:1; 4.5:1 for text and 3:1 for large text and marks', () => {
		expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1);
		expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21);
		expect([AA_TEXT, AA_LARGE]).toEqual([4.5, 3]);
	});

	it('perceptual uniformity: viridis gets lighter all the way, jet goes up and down', () => {
		// viridis' 8-bit table has three steps of at most 0.03 L* down: rounding, not a turn.
		const l = VIRIDIS.map(lightness);
		expect(Math.min(...l.slice(1).map((x, i) => x - l[i]))).toBeGreaterThan(-0.05);
		expect(l.at(-1)! - l[0]).toBeGreaterThan(70);
		const j = JET.map(lightness);
		const top = j.indexOf(Math.max(...j));
		expect(j[top] - j.at(-1)!).toBeGreaterThan(30);
		expect(j[top] - j[0]).toBeGreaterThan(30);
	});
});

// The definitions' claims about library defaults, checked against the real libraries.
describe.skipIf(!hasVenvPython())('glossary claims (.venv)', () => {
	const py = (code: string) => runSnippet(code).trim();

	it('bin: plt.hist draws 10 bins; histplot uses NumPy "auto"; an edge value goes right, except in the last bin', () => {
		expect(
			py(String.raw`import numpy as np, pandas as pd, matplotlib.pyplot as plt, seaborn as sns
w = pd.read_csv("captures.csv")["wing_mm"]
n, edges, _ = plt.hist(w)
print(len(n))
plt.close("all")
ax = sns.histplot(x=w)
print(len(ax.patches) == len(np.histogram_bin_edges(w, "auto")) - 1)
print(np.histogram([1, 2, 3], bins=[1, 2, 3])[0].tolist())`)
		).toBe('10\nTrue\n[1, 2]');
	});

	it('kde: kdeplot picks the bandwidth with Scott’s rule by default', () => {
		expect(
			py(String.raw`import inspect, seaborn as sns
print(inspect.signature(sns.kdeplot).parameters["bw_method"].default)`)
		).toBe('scott');
	});

	it('box plot: whiskers at 1.5 × the box in matplotlib and seaborn', () => {
		expect(
			py(String.raw`import inspect, matplotlib as mpl, seaborn as sns
print(mpl.rcParams["boxplot.whiskers"], inspect.signature(sns.boxplot).parameters["whis"].default)`)
		).toBe('1.5 1.5');
	});

	it('regression line: regplot’s band is a 95 % bootstrap interval', () => {
		expect(
			py(String.raw`import inspect, seaborn as sns
p = inspect.signature(sns.regplot).parameters
print(p["ci"].default, p["n_boot"].default)`)
		).toBe('95 1000');
	});

	it('categorical palette: tab10 and plotly’s default have 10 colours, then start again', () => {
		expect(
			py(String.raw`import matplotlib as mpl, plotly.express as px
print(len(mpl.colormaps["tab10"].colors), len(px.colors.qualitative.Plotly), mpl.rcParams["axes.prop_cycle"].by_key()["color"] == [mpl.colors.to_hex(c) for c in mpl.colormaps["tab10"].colors])`)
		).toBe('10 10 True');
	});

	it('perceptual uniformity: viridis is matplotlib’s default colour map', () => {
		expect(py('import matplotlib as mpl\nprint(mpl.rcParams["image.cmap"])')).toBe('viridis');
	});

	it('figure and dpi: 6.4 × 4.8 in at 100 dpi, so 640 × 480 px', () => {
		expect(
			py(String.raw`import matplotlib.pyplot as plt
fig = plt.figure()
fig.canvas.draw()
print(list(fig.get_size_inches()), fig.dpi, fig.canvas.get_width_height())`)
		).toBe('[np.float64(6.4), np.float64(4.8)] 100.0 (640, 480)');
	});

	it('rcParams: about 300 settings', () => {
		const n = Number(py('import matplotlib as mpl\nprint(len(mpl.rcParams))'));
		expect(n).toBeGreaterThan(250);
		expect(n).toBeLessThan(350);
	});

	it('trace: plotly express makes one trace per colour group', () => {
		expect(
			py(String.raw`import pandas as pd, plotly.express as px
n = pd.read_csv("captures.csv")
fig = px.scatter(n, x="wing_mm", y="mass_g", color="age")
print(len(fig.data), n["age"].nunique())`)
		).toBe('2 2');
	});

	it('hue: a numeric hue gets colours that go one way in lightness', () => {
		expect(
			py(String.raw`import colorsys, pandas as pd, seaborn as sns
c = pd.read_csv("captures.csv")
ax = sns.scatterplot(c, x="wing_mm", y="mass_g", hue="fat")
rgb = [h.get_color() if hasattr(h, "get_color") else h.get_facecolor() for h in ax.get_legend().legend_handles]
import matplotlib.colors as mc
l = [colorsys.rgb_to_hls(*mc.to_rgb(x if isinstance(x, str) else x[0] if hasattr(x[0], "__len__") else x))[1] for x in rgb]
d = [b - a for a, b in zip(l, l[1:])]
print(len(l) > 2, all(x < 0 for x in d) or all(x > 0 for x in d))`)
		).toBe('True True');
	});

	it('figure-level: relplot returns a FacetGrid', () => {
		expect(
			py(String.raw`import pandas as pd, seaborn as sns
c = pd.read_csv("captures.csv")
print(type(sns.relplot(c, x="wing_mm", y="mass_g")).__name__)`)
		).toBe('FacetGrid');
	});
});
