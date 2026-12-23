// What the hand-built charts compute and the libraries compute too (quantiles, box stats, bin edges and
// counts, the KDE curve, axis limits and ticks) against NumPy, matplotlib and seaborn in .venv, on
// Skerryholm columns and a few edge cases. One Python process computes everything; TS must match it.
import { describe, expect, it } from 'vitest';
import { numbers } from '#lib/data/index.ts';
import { hasVenvPython, runSnippet } from '#lib/python/testing.ts';
import { histogram, histogramEdges, type BinRule } from './bins.ts';
import { kde } from './kde.ts';
import { boxStats, quantile } from './stats.ts';
import { maxNLocator, mplLimits, mplNbins, mplTicks } from './ticks.ts';

const COLUMNS: [string, string, boolean][] = [
	['captures', 'wing_mm', false],
	['captures', 'mass_g', false],
	['captures', 'fat', true],
	['recoveries', 'distance_km', true],
	['weather', 'temp_c', false],
	['weather', 'rain_mm', false],
	['effort', 'net_hours', false],
	['nets', 'x_km', false]
];
const SMALL: Record<string, number[]> = {
	one: [5],
	same: [2, 2, 2],
	two: [0, 1],
	mixed: [-3.2, 7.7, 1.1, 4.0, 4.0]
};
const PS = [0, 0.05, 0.25, 0.5, 0.75, 0.95, 1];
const RULES: (number | BinRule)[] = [10, 'auto', 'fd', 'sturges', 'sqrt', 'rice', 'scott'];
/** Locator cases: ranges with offsets, negatives, tiny and huge spans; nbins as AutoLocator gets them. */
const RANGES: [number, number, number][] = [
	[0, 1, 9],
	[-0.37, 0.52, 9],
	[42.3, 87.9, 9],
	[2026.1, 2026.9, 9],
	[1e6 + 3, 1e6 + 19, 9],
	[-1500, 7300, 5],
	[0.0012, 0.0031, 9],
	[3, 4, 3],
	[-5, -2, 9],
	[0, 168.4, 7],
	[7.5, 21.8, 4]
];

const PY = String.raw`
import json, numpy as np, pandas as pd, matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt, matplotlib.cbook as cbook, matplotlib.ticker as mt, seaborn as sns
from seaborn._statistics import KDE
cols = json.loads(COLS)
small = json.loads(SMALL)
out = {"cols": {}, "small": {}, "ranges": []}

def summary(x, integer):
    x = np.asarray(x)
    b = cbook.boxplot_stats(x, whis=1.5)[0]
    res = {
        "q": np.percentile(x.astype(float), [p * 100 for p in PS]).tolist(),
        "box": {k: (b[k].tolist() if hasattr(b[k], "tolist") else b[k]) for k in ["q1", "med", "q3", "iqr", "whislo", "whishi", "fliers"]},
        "bins": {},
    }
    for rule in RULES:
        edges = np.histogram_bin_edges(x, rule)
        res["bins"][str(rule)] = {"edges": edges.tolist(), "counts": np.histogram(x, edges)[0].tolist()}
    return res

for table, name, integer in cols:
    s = pd.read_csv(table + ".csv")[name].dropna()
    res = summary(s.to_numpy(), integer)
    # seaborn's KDE as kdeplot computes it, and the curve kdeplot actually draws
    density, support = KDE()(s.to_numpy(dtype=float))
    fig, ax = plt.subplots()
    sns.kdeplot(x=s, ax=ax)
    line = ax.lines[0].get_xydata()
    res["kde"] = {"x": support.tolist(), "y": density.tolist(), "drawn": line.tolist()}
    res["kde_adj"] = KDE(bw_adjust=0.5, cut=0)(s.to_numpy(dtype=float))[0].tolist()
    plt.close(fig)
    # the bins histplot and plt.hist draw by default
    fig, ax = plt.subplots()
    sns.histplot(x=s, ax=ax)
    res["sns_edges"] = sorted({round(p.get_x(), 9) for p in ax.patches} | {round(max(p.get_x() + p.get_width() for p in ax.patches), 9)})
    plt.close(fig)
    fig, ax = plt.subplots()
    counts, edges, _ = ax.hist(s)
    res["plt_hist"] = {"edges": edges.tolist(), "xlim": list(ax.get_xlim()), "ylim": list(ax.get_ylim())}
    plt.close(fig)
    # limits and visible ticks of a default line plot of the column against itself
    fig, ax = plt.subplots()
    ax.plot(s.to_numpy(), s.to_numpy(), "o")
    fig.canvas.draw()
    lim = ax.get_xlim()
    ticks = [t for t in ax.get_xticks() if lim[0] - 1e-10 * (lim[1] - lim[0]) <= t <= lim[1] + 1e-10 * (lim[1] - lim[0])]
    res["plot"] = {"xlim": list(lim), "xticks": ticks}
    plt.close(fig)
    out["cols"][name] = res

for key, x in small.items():
    out["small"][key] = summary(np.array(x, dtype=float), False)

for lo, hi, n in json.loads(RANGES):
    out["ranges"].append(mt.MaxNLocator(nbins=n, steps=[1, 2, 2.5, 5, 10]).tick_values(lo, hi).tolist())

# a bar chart: the value axis stops at 0 (sticky edge); a small figure gets fewer ticks
fig, ax = plt.subplots()
ax.bar(["N01", "N02", "N03"], [412, 97, 263])
fig.canvas.draw()
out["bar_ylim"] = list(ax.get_ylim())
plt.close(fig)
fig, ax = plt.subplots(figsize=(3, 2))
ax.plot([0, 168.4], [7.5, 21.8])
fig.canvas.draw()
out["small_fig"] = {
    "space": [ax.xaxis.get_tick_space(), ax.yaxis.get_tick_space()],
    "width_in": ax.get_position().width * 3, "height_in": ax.get_position().height * 2,
    "xticks": ax.get_xticks().tolist(), "yticks": ax.get_yticks().tolist(),
    "xlim": list(ax.get_xlim()), "ylim": list(ax.get_ylim()),
}
fig, ax = plt.subplots()
out["default_space"] = [ax.xaxis.get_tick_space(), ax.yaxis.get_tick_space(), ax.get_position().width * 6.4, ax.get_position().height * 4.8]
print(json.dumps(out))
`;

interface Summary {
	q: number[];
	box: {
		q1: number;
		med: number;
		q3: number;
		iqr: number;
		whislo: number;
		whishi: number;
		fliers: number[];
	};
	bins: Record<string, { edges: number[]; counts: number[] }>;
}
interface ColumnResult extends Summary {
	kde: { x: number[]; y: number[]; drawn: [number, number][] };
	kde_adj: number[];
	sns_edges: number[];
	plt_hist: { edges: number[]; xlim: [number, number]; ylim: [number, number] };
	plot: { xlim: [number, number]; xticks: number[] };
}
interface Result {
	cols: Record<string, ColumnResult>;
	small: Record<string, Summary>;
	ranges: number[][];
	bar_ylim: [number, number];
	small_fig: {
		space: [number, number];
		width_in: number;
		height_in: number;
		xticks: number[];
		yticks: number[];
		xlim: [number, number];
		ylim: [number, number];
	};
	default_space: [number, number, number, number];
}

/** Equal up to float noise relative to the values' size. */
function close(actual: number[], expected: number[], rel = 1e-12) {
	expect(actual).toHaveLength(expected.length);
	const scale = Math.max(1, ...expected.map(Math.abs));
	actual.forEach((a, i) => expect(Math.abs(a - expected[i])).toBeLessThanOrEqual(rel * scale));
}

function checkSummary(x: number[], py: Summary, integer: boolean) {
	close(
		PS.map((p) => quantile(x, p)),
		py.q
	);
	const b = boxStats(x);
	close(
		[b.q1, b.median, b.q3, b.iqr, b.whiskerLow, b.whiskerHigh],
		[py.box.q1, py.box.med, py.box.q3, py.box.iqr, py.box.whislo, py.box.whishi]
	);
	expect(b.outliers).toEqual([...py.box.fliers].sort((a, c) => a - c));
	for (const rule of RULES) {
		const edges = histogramEdges(x, rule, { integer });
		// Edges come from the same linspace, so they agree exactly; then so do the counts.
		expect(edges, `edges ${rule}`).toEqual(py.bins[String(rule)].edges);
		expect(
			histogram(x, edges).map((d) => d.count),
			`counts ${rule}`
		).toEqual(py.bins[String(rule)].counts);
	}
}

describe.skipIf(!hasVenvPython())('crosscheck against numpy / matplotlib / seaborn', () => {
	const code = PY.replace(
		'json.loads(COLS)',
		`json.loads(${JSON.stringify(JSON.stringify(COLUMNS))})`
	)
		.replace('json.loads(SMALL)', `json.loads(${JSON.stringify(JSON.stringify(SMALL))})`)
		.replace('json.loads(RANGES)', `json.loads(${JSON.stringify(JSON.stringify(RANGES))})`)
		.replaceAll('PS', JSON.stringify(PS))
		.replace('RULES', JSON.stringify(RULES));
	const py: Result = JSON.parse(runSnippet(code));

	it.each(COLUMNS)('%s.%s: quantiles, box stats, bin edges and counts', (table, name, integer) => {
		checkSummary(numbers(table, name), py.cols[name], integer);
	});

	it.each(Object.keys(SMALL))('%s: edge cases of the same numbers', (key) => {
		checkSummary(SMALL[key], py.small[key], false);
	});

	it.each(COLUMNS)(
		'%s.%s: default bins of histplot ("auto") and plt.hist (10)',
		(table, name, integer) => {
			const x = numbers(table, name);
			// seaborn passes the values on as floats, so NumPy's "width ≥ 1 for integers" never applies.
			close(histogramEdges(x, 'auto'), py.cols[name].sns_edges, 1e-9);
			expect(histogramEdges(x)).toEqual(py.cols[name].plt_hist.edges);
			if (integer)
				expect(histogramEdges(x, 'auto', { integer })).toEqual(py.cols[name].bins.auto.edges);
		}
	);

	it('histplot on the integer fat score: 29 narrow bins, most of them empty', () => {
		const x = numbers('captures', 'fat');
		expect(py.cols.fat.sns_edges).toHaveLength(30);
		expect(histogramEdges(x, 'auto', { integer: true })).toHaveLength(8);
		const counts = histogram(x, histogramEdges(x, 'auto')).map((b) => b.count);
		expect(counts.filter((c) => c === 0)).toHaveLength(21);
	});

	it.each(COLUMNS)('%s.%s: seaborn KDE grid and the curve kdeplot draws', (table, name) => {
		const x = numbers(table, name);
		const k = kde(x);
		const { kde: ref, kde_adj } = py.cols[name];
		close(
			k.grid.map((p) => p.x),
			ref.x,
			1e-12
		);
		close(
			k.grid.map((p) => p.y),
			ref.y,
			1e-9
		);
		close(
			ref.drawn.map((p) => p[1]),
			ref.y,
			1e-12
		);
		close(
			kde(x, { bwAdjust: 0.5, cut: 0 }).grid.map((p) => p.y),
			kde_adj,
			1e-9
		);
	});

	it('MaxNLocator tick values for awkward ranges', () => {
		RANGES.forEach(([lo, hi, nbins], i) =>
			close(maxNLocator(lo, hi, { nbins }), py.ranges[i], 1e-12)
		);
	});

	it.each(COLUMNS)('%s.%s: plot limits (5 %% margins) and the ticks drawn', (table, name) => {
		const x = numbers(table, name);
		const lim = mplLimits(Math.min(...x), Math.max(...x));
		close(lim, py.cols[name].plot.xlim);
		close(mplTicks(...lim), py.cols[name].plot.xticks);
	});

	it.each(COLUMNS)('%s.%s: hist limits (sticky edge at count 0)', (table, name) => {
		const x = numbers(table, name);
		const edges = histogramEdges(x);
		const max = Math.max(...histogram(x, edges).map((b) => b.count));
		const ref = py.cols[name].plt_hist;
		close(mplLimits(edges[0], edges.at(-1)!), ref.xlim);
		close(mplLimits(0, max, { sticky: [0] }), ref.ylim);
	});

	it('bar chart value axis starts at 0; nbins follow the figure size', () => {
		close(mplLimits(0, 412, { sticky: [0] }), py.bar_ylim);
		const [sx, sy, w, h] = py.default_space;
		expect([mplNbins(w, 'x'), mplNbins(h, 'y')]).toEqual([Math.min(9, sx), Math.min(9, sy)]);
		expect([sx, sy]).toEqual([11, 13]);
		const f = py.small_fig;
		const nx = mplNbins(f.width_in, 'x');
		const ny = mplNbins(f.height_in, 'y');
		expect([nx, ny]).toEqual(f.space.map((s) => Math.min(9, Math.max(1, s))));
		const xlim = mplLimits(0, 168.4);
		const ylim = mplLimits(7.5, 21.8);
		close(xlim, f.xlim);
		close(ylim, f.ylim);
		close(maxNLocator(...xlim, { nbins: nx }), f.xticks);
		close(maxNLocator(...ylim, { nbins: ny }), f.yticks);
	});
});
