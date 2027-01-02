// Pins every number content.{en,de}.md and the lesson state: the classes and their birds, the boxes
// (matplotlib's statistics, the fliers seaborn draws), every violin vertex for all six violin states,
// the strip's jitter range, how many birds the swarm puts on the band's edge (and seaborn's warning),
// the y axis of every state; the snippets' printouts and what each TryThis edit does; and that
// meta.docs covers every call.
import { describe, expect, it } from 'vitest';
import { docMembers, usedMembers } from '#lib/docs/index.ts';
import { hasVenvPython, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import { CI_SEED0, DESCRIBES, ERRORBARS, MEANS, intervals } from './intervals.ts';
import meta from './meta.ts';
import {
	BOXES,
	CLAMPED,
	CLASSES,
	MASS,
	MEDIAN,
	N,
	PILE,
	SWARMS,
	allStates,
	call,
	code,
	violins,
	yDomain,
	yTicks,
	type State
} from './goldcrests.ts';

const TRY = {
	size3: [
		'sns.swarmplot(goldcrests, x="fat", y="mass_g")',
		'sns.swarmplot(goldcrests, x="fat", y="mass_g", size=3)'
	],
	whis: [
		'sns.boxplot(goldcrests, x="fat", y="mass_g")',
		'sns.boxplot(goldcrests, x="fat", y="mass_g", whis=(0, 100))'
	]
} as const;
const box: State = { kind: 'boxplot', norm: 'area', cut: 2 };
const pct = (k: number, n: number) => ((k / n) * 100).toFixed(1);

describe('the model', () => {
	it('six fat classes: 78, 116, 124, 73, 26 and 4 goldcrests; medians 5.40 to 6.95 g', () => {
		expect(CLASSES).toEqual([0, 1, 2, 3, 4, 5]);
		expect(N).toEqual([78, 116, 124, 73, 26, 4]);
		expect(MEDIAN.map((m) => m.toFixed(2))).toEqual([
			'5.40',
			'5.70',
			'5.95',
			'6.30',
			'6.55',
			'6.95'
		]);
		expect(Math.min(...MASS.flat())).toBe(4.8);
		expect(Math.max(...MASS.flat())).toBe(7.1);
		expect(PILE).toEqual([12, 18, 15, 16, 4, 1]);
	});

	it('the boxes: six fliers, none for fat 5, whose box stands on 4 birds', () => {
		expect(BOXES.map((b) => b.outliers)).toEqual([[4.8, 6.3], [4.9], [], [5.4, 5.5, 7.0], [], []]);
		expect([BOXES[5].q1, BOXES[5].q3].map((v) => v.toFixed(3))).toEqual(['6.875', '7.025']);
	});

	it('violins: "area" gives the 4 birds the widest violin, "count" a sliver, "width" all alike', () => {
		const half = (norm: 'area' | 'count' | 'width') =>
			violins(norm, 2).map((v) => v.half.toFixed(3));
		expect(half('area')).toEqual(['0.231', '0.200', '0.182', '0.231', '0.191', '0.400']);
		expect(half('count')).toEqual(['0.252', '0.374', '0.400', '0.235', '0.084', '0.013']);
		expect(half('width')).toEqual(Array(6).fill('0.400'));
	});

	it('cut=2 reaches past the lightest and heaviest bird; cut=0 stops at them', () => {
		const ext = (cut: 2 | 0) => {
			const ys = violins('area', cut).flatMap((v) => v.points.map((p) => p.y));
			return [Math.min(...ys).toFixed(2), Math.max(...ys).toFixed(2)];
		};
		expect(ext(2)).toEqual(['4.56', '7.32']);
		expect(ext(0)).toEqual(['4.80', '7.10']);
		const fat5 = violins('area', 2)[5].points;
		expect([fat5[0].y.toFixed(2), fat5.at(-1)!.y.toFixed(2)]).toEqual(['6.60', '7.30']);
	});

	it('the swarm: 9, 23, 26 and 9 birds pushed back to the edge (11.5, 19.8, 21.0, 12.3 %)', () => {
		expect(CLAMPED).toEqual([9, 23, 26, 9, 0, 0]);
		expect(CLAMPED.slice(0, 4).map((k, i) => pct(k, N[i]))).toEqual([
			'11.5',
			'19.8',
			'21.0',
			'12.3'
		]);
		SWARMS.forEach((s, i) =>
			s.forEach((p) => expect(Math.abs(p.x - i)).toBeLessThanOrEqual(0.4 + 1e-12))
		);
	});

	it('nine states, each with its own code', () => {
		expect(allStates()).toHaveLength(9);
		expect(new Set(allStates().map(code)).size).toBe(9);
		expect(call({ kind: 'violinplot', norm: 'count', cut: 0 })).toBe(
			'sns.violinplot(goldcrests, x="fat", y="mass_g", density_norm="count", cut=0)'
		);
	});
});

describe('docs', () => {
	it('meta.docs covers every call of the lesson code, the snippets and the TryThis edits', () => {
		const docs = meta.docs.flatMap(docMembers);
		const snippets = [
			...allStates().map(code),
			...Object.values(examples),
			examples.swarm.replace(...TRY.size3),
			code(box).replace(...TRY.whis)
		];
		for (const s of snippets) for (const m of usedMembers(s)) expect(docs, m).toContain(m);
	});
});

// ---- Against seaborn ---------------------------------------------------------------------------------

const PROBE = String.raw`
import json as _json, warnings as _w
import numpy as _np
import matplotlib.pyplot as _plt
_ax = _plt.gca()
with _w.catch_warnings(record=True) as _caught:
    _w.simplefilter("always")
    _ax.figure.canvas.draw()
_out = {"ylim": list(_ax.get_ylim()),
        "yticks": [t for t in _ax.get_yticks().tolist() if _ax.get_ylim()[0] - 1e-9 <= t <= _ax.get_ylim()[1] + 1e-9],
        "warnings": sorted({str(c.message) for c in _caught}),
        "polys": [], "points": [], "fliers": []}
for c in _ax.collections:
    name = type(c).__name__
    if "Poly" in name:
        _out["polys"].append(c.get_paths()[0].vertices.tolist())
    elif name == "PathCollection":
        _out["points"].append(c.get_offsets().tolist())
for l in _ax.lines:
    if l.get_marker() not in ("None", None, "") and len(l.get_ydata()) and l.get_linestyle() == "None":
        _out["fliers"].append([float(v) for v in l.get_ydata()])
print("@@" + _json.dumps(_out))
_plt.close("all")
`;

interface Probe {
	ylim: [number, number];
	yticks: number[];
	warnings: string[];
	polys: [number, number][][];
	points: [number, number][][];
	fliers: number[][];
}

describe.skipIf(!hasVenvPython())('seaborn draws what the lesson draws', () => {
	const states = allStates();
	const probes: Probe[] = runSnippet(states.map((s) => code(s) + PROBE).join('\n'))
		.split('\n')
		.filter((l) => l.startsWith('@@'))
		.map((l) => JSON.parse(l.slice(2)));

	it('all nine states: y limits and ticks', () => {
		expect(probes).toHaveLength(states.length);
		states.forEach((s, i) => {
			const at = call(s);
			yDomain(s).forEach((v, j) => expect(probes[i].ylim[j], at).toBeCloseTo(v, 9));
			expect(probes[i].yticks.length, at).toBe(yTicks(s).length);
			probes[i].yticks.forEach((t, j) => expect(t, at).toBeCloseTo(yTicks(s)[j], 9));
		});
	});

	it('boxplot: the fliers', () => {
		const p = probes[states.findIndex((s) => s.kind === 'boxplot')];
		// The flier lines that hold points, one per class with fliers, in class order.
		expect(p.fliers.filter((f) => f.length).map((f) => [...f].sort())).toEqual(
			BOXES.map((b) => b.outliers).filter((o) => o.length)
		);
	});

	it('violinplot: every vertex of the right half of every violin, in all six states', () => {
		states.forEach((s, i) => {
			if (s.kind !== 'violinplot') return;
			const vs = violins(s.norm, s.cut);
			expect(probes[i].polys).toHaveLength(6);
			probes[i].polys.forEach((poly, c) => {
				const right = poly.filter(([x]) => x >= c);
				for (const p of vs[c].points) {
					const v = right.find(([, y]) => Math.abs(y - p.y) < 1e-9);
					expect(v, `${call(s)} fat ${c} at ${p.y}`).toBeDefined();
					expect(v![0] - c, call(s)).toBeCloseTo(p.half, 9);
				}
			});
		});
	});

	it('stripplot: every bird in its class, jittered by at most 0.1', () => {
		const p = probes[states.findIndex((s) => s.kind === 'stripplot')];
		p.points.forEach((pts, c) => {
			expect(pts.map(([, y]) => y)).toEqual(MASS[c]);
			pts.forEach(([x]) => expect(Math.abs(x - c)).toBeLessThanOrEqual(0.1));
		});
	});

	it('swarmplot: as many birds on the edge as the port, and seaborn says so', () => {
		const p = probes[states.findIndex((s) => s.kind === 'swarmplot')];
		const onEdge = p.points.map(
			(pts, c) => pts.filter(([x]) => Math.abs(Math.abs(x - c) - 0.4) < 1e-9).length
		);
		expect(onEdge).toEqual(CLAMPED);
		for (const k of ['11.5', '19.8', '21.0', '12.3'])
			expect(p.warnings).toContain(
				`${k}% of the points cannot be placed; you may want to decrease the size of the markers or use stripplot.`
			);
		p.points.forEach((pts, c) => expect(pts.map(([, y]) => y)).toEqual(MASS[c]));
	});

	it('the swarm snippet prints the birds on the edge per class', () => {
		const out = runSnippet(examples.swarm);
		for (const [i, n] of N.entries())
			expect(out).toContain(`fat ${i}: ${n} birds, ${CLAMPED[i]} on the edge of the band`);
	});

	it('the box-and-birds snippet: count and median per class', () => {
		const out = runSnippet(examples.boxAndBirds);
		expect(out).toMatch(/0\s+78\s+5\.40\s*\n1\s+116\s+5\.70/);
		expect(out).toMatch(/5\s+4\s+6\.95/);
	});

	it('TryThis: size=3 leaves 4 birds on an edge instead of 67', () => {
		const out = runSnippet(examples.swarm.replace(...TRY.size3));
		[0, 3, 0, 1, 0, 0].forEach((k, i) =>
			expect(out).toContain(`fat ${i}: ${N[i]} birds, ${k} on the edge`)
		);
		expect(CLAMPED.reduce((a, b) => a + b)).toBe(67);
	});

	it('TryThis: whis=(0, 100) draws the whiskers to the lightest and heaviest bird, no fliers', () => {
		const out = runSnippet(code(box).replace(...TRY.whis) + PROBE);
		const p: Probe = JSON.parse(
			out
				.split('\n')
				.find((l) => l.startsWith('@@'))!
				.slice(2)
		);
		expect(p.fliers.every((f) => f.length === 0)).toBe(true);
	});
});

// ---- second example: mean ± what? ------------------------------------------------------------------

/** Reads each error bar (a vertical line of two points) off the figures a snippet draws, as JSON. */
const READ_BARS = String.raw`
import json as _json
import matplotlib.pyplot as _plt
def _bars(ax):
    return [[round(float(v), 4) for v in l.get_ydata()] for l in ax.lines if len(l.get_xdata()) == 2 and l.get_xdata()[0] == l.get_xdata()[1]]
print(_json.dumps({"bars": [_bars(ax) for ax in _plt.gcf().axes], "ylim": [float(v) for v in _plt.gca().get_ylim()]}))
`;
const bars = (code: string) =>
	JSON.parse(
		runSnippet(code + '\n' + READ_BARS)
			.trim()
			.split('\n')
			.at(-1)!
	) as {
		bars: number[][][];
		ylim: number[];
	};
const round = (v: number, d = 2) => Number(v.toFixed(d));

describe('the intervals (model)', () => {
	it('fat 2: pi 5.30–6.69 (1.39 g), ci 5.90–6.01, a twelfth of it; sd and se as pandas', () => {
		const [pi, ci, sdI, seI] = (['pi', 'ci', 'sd', 'se'] as const).map((k) => intervals(k)[2]);
		expect(pi.map((v) => round(v))).toEqual([5.3, 6.69]);
		expect(round(pi[1] - pi[0])).toBe(1.39);
		expect(ci.map((v) => round(v))).toEqual([5.9, 6.01]);
		expect(Math.round((pi[1] - pi[0]) / (ci[1] - ci[0]))).toBe(12);
		expect(round((sdI[1] - sdI[0]) / 2, 3)).toBe(0.346);
		expect(round((seI[1] - seI[0]) / 2, 3)).toBe(0.031);
		expect([N[2], N[5]]).toEqual([124, 4]);
	});

	it('fat 5: four birds 6.8–7.1, 13 different bootstrap means; ci 6.85–7.05 inside ±2 se 6.82–7.08', () => {
		expect([...MASS[5]].sort()).toEqual([6.8, 6.9, 7.0, 7.1]);
		const means = new Set<string>();
		const m = MASS[5];
		for (const a of m)
			for (const b of m)
				for (const c of m) for (const d of m) means.add(((a + b + c + d) / 4).toFixed(6));
		expect(means.size).toBe(13);
		expect(intervals('ci')[5]).toEqual([6.85, 7.05]);
		const se = intervals('se')[5];
		const mu = MEANS[5];
		expect([mu - 2 * (mu - se[0]), mu + 2 * (se[1] - mu)].map((v) => round(v))).toEqual([
			6.82, 7.08
		]);
	});

	it('the two kinds that describe the mean are far shorter than those of the birds (factor ten and more at fat 2)', () => {
		const len = (k: (typeof ERRORBARS)[number]) => intervals(k)[2][1] - intervals(k)[2][0];
		expect(len('sd') / len('se')).toBeGreaterThan(10);
		expect(len('pi') / len('ci')).toBeGreaterThan(10);
		expect(DESCRIBES).toEqual({ ci: 'mean', se: 'mean', sd: 'birds', pi: 'birds' });
	});
});

describe.skipIf(!hasVenvPython())('seaborn draws the intervals the lesson draws', () => {
	const order = ['ci', 'se', 'sd', 'pi'] as const;

	it('the snippet: four Axes, one per kind, six bars each, as intervals() (ci: CI_SEED0)', () => {
		const out = bars(examples.errorbars);
		expect(out.bars).toHaveLength(4);
		out.bars.forEach((axBars, k) => {
			const want = intervals(order[k]);
			expect(axBars).toHaveLength(6);
			axBars.forEach((b, i) => {
				expect(b[0], `${order[k]} fat ${i}`).toBeCloseTo(want[i][0], 3);
				expect(b[1], `${order[k]} fat ${i}`).toBeCloseTo(want[i][1], 3);
			});
		});
	});

	it('TryThis: seed=1 moves the ci top at fat 2 from 6.015 to 6.008', () => {
		const out = bars(examples.errorbars.replace('seed=0, ', 'seed=1, '));
		expect(out.bars[0][2][1]).toBe(6.0081);
		expect(CI_SEED0[2][1]).toBe(6.0145);
	});

	it('TryThis: ("se", 2) gives 5.89–6.02 at fat 2 and 6.82–7.08 at fat 5', () => {
		const code = examples.errorbars.replace('"se", "sd"', '("se", 2), "sd"');
		expect(code).not.toBe(examples.errorbars);
		const se2 = bars(code).bars[1];
		expect(se2[2].map((v) => round(v))).toEqual([5.89, 6.02]);
		expect(se2[5].map((v) => round(v))).toEqual([6.82, 7.08]);
	});

	it('TryThis: barplot draws the same bars on an axis from 0 to 7.4', () => {
		const code = examples.errorbars.replace('sns.pointplot(', 'sns.barplot(');
		expect(code).not.toBe(examples.errorbars);
		const out = bars(code);
		expect(out.bars[0]).toEqual(bars(examples.errorbars).bars[0]);
		expect(out.ylim[0]).toBe(0);
		expect(round(out.ylim[1], 1)).toBe(7.4);
	});

	it('the printed table: count, mean, std (n − 1) and sem as the lesson computes them', () => {
		const out = runSnippet(examples.errorbars.replace(/\nfig, axs[\s\S]*$/, ''));
		expect(out).toMatch(/2\s+124\s+5\.954\s+0\.346\s+0\.031/);
		expect(out).toMatch(/5\s+4\s+6\.950\s+0\.129\s+0\.065/);
	});
});
