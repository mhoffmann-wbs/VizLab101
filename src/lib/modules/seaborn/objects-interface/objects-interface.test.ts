// Pins every number content.{en,de}.md and the lesson state: the layers of all 66 states against
// seaborn.objects in .venv (every dot's place and colour, every line's points and colour, the jitter's
// spread, the axes' limits and ticks, the legend, the Axes' place in the figure, the theme); the
// snippets' printouts and what each TryThis edit does; and that meta.docs covers every call.
import { describe, expect, it } from 'vitest';
import { docMembers, usedMembers } from '#lib/docs/index.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import { mplLimits } from '#lib/viz/ticks.ts';
import examples from './examples.ts';
import meta from './meta.ts';
import {
	BIRDS,
	C0,
	COLOR,
	DEFAULT,
	JITTER_SCALE,
	LEVELS,
	SPOTS,
	THEME,
	allStates,
	axes,
	axesBox,
	code,
	layers,
	legend,
	means,
	plotCall,
	polyfit,
	type State
} from './objects.ts';

const st = (s: Partial<State>): State => ({ ...DEFAULT, ...s });
const TRY = {
	seed: ['so.Jitter(x=.5)', 'so.Jitter(x=.5, seed=0)'],
	median: ['so.Agg()', 'so.Agg("median")'],
	facet: ['.facet(col="sex")', '.facet(col="age", row="sex")']
} as const;

describe('the model', () => {
	it('323 blackcaps on 12 whole-mm wings; 116 sit on another bird, up to 8 on one spot', () => {
		expect(BIRDS).toHaveLength(323);
		expect(new Set(BIRDS.map((b) => b.wing_mm)).size).toBe(12);
		expect(SPOTS).toEqual({ hidden: 116, most: 8 });
	});

	it('the sexes: M first (C0 blue), F second; same mass per wing, heavier overall by their wings', () => {
		expect(LEVELS).toEqual(['M', 'F']);
		expect(COLOR).toEqual({ M: '#4c72b0', F: '#dd8452' });
		expect(C0).toBe(COLOR.M);
		const of = (s: string) => BIRDS.filter((b) => b.sex === s);
		const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
		expect([of('M').length, of('F').length]).toEqual([149, 174]);
		expect(mean(of('M').map((b) => b.mass_g))).toBeCloseTo(19.75, 2);
		expect(mean(of('F').map((b) => b.mass_g))).toBeCloseTo(19.41, 2);
		expect(mean(of('M').map((b) => b.wing_mm))).toBeCloseTo(74.87, 2);
		expect(mean(of('F').map((b) => b.wing_mm))).toBeCloseTo(73.88, 2);
		const at75 = (s: string) => means(of(s)).find(([w]) => w === 75)![1];
		expect([at75('M'), at75('F')].map((v) => v.toFixed(2))).toEqual(['19.66', '19.72']);
	});

	it('the means and fits the text names', () => {
		const all = means(BIRDS);
		expect(all).toHaveLength(12);
		expect(all[0]).toEqual([69, 15.8]);
		expect(layers(st({ means: 'on', color: 'plot' }))[1].rows).toBe(21);
		const f = polyfit(BIRDS, 2);
		expect(f).toHaveLength(100);
		expect([f[0][1], f[99][1]].map((v) => v.toFixed(2))).toEqual(['17.59', '22.30']);
		const fF = polyfit(
			BIRDS.filter((b) => b.sex === 'F'),
			2
		);
		expect([fF[0][0], fF[99][0], +fF[99][1].toFixed(2)]).toEqual([69, 78, 21.97]);
	});

	it('without dots the axis fits the means: 15.47–22.68 g; order 1: 0.42 g per mm', () => {
		const a = axes(layers(st({ points: 'none', means: 'on' })));
		expect(a.y.map((v) => v.toFixed(2))).toEqual(['15.47', '22.68']);
		expect(Math.min(...BIRDS.map((b) => b.mass_g))).toBe(15.8);
		expect(Math.max(...BIRDS.map((b) => b.mass_g))).toBe(23.8);
		const line = polyfit(BIRDS, 1);
		expect(((line[99][1] - line[0][1]) / 11).toFixed(2)).toBe('0.42');
	});

	it('66 states, each with its own code', () => {
		expect(allStates()).toHaveLength(66);
		expect(new Set(allStates().map(code)).size).toBe(66);
		expect(plotCall(DEFAULT)).toBe(
			'(\n    so.Plot(blackcaps, x="wing_mm", y="mass_g")\n    .add(so.Dots())\n)'
		);
		expect(plotCall(st({ points: 'none' }))).toBe('so.Plot(blackcaps, x="wing_mm", y="mass_g")');
		expect(plotCall(st({ points: 'jitter5', means: 'on', fit: '2', color: 'dots' }))).toBe(
			'(\n    so.Plot(blackcaps, x="wing_mm", y="mass_g")\n    .add(so.Dots(), so.Jitter(x=.5), color="sex")\n    .add(so.Line(), so.Agg())\n    .add(so.Line(), so.PolyFit())\n)'
		);
	});
});

describe('docs', () => {
	it('meta.docs covers every call of the lesson code, the snippets and the TryThis edits', () => {
		const docs = meta.docs.flatMap(docMembers);
		const snippets = [...allStates().map(code), ...Object.values(examples)];
		for (const s of snippets) for (const m of usedMembers(s)) expect(docs, m).toContain(m);
	});
});

// ---- Against seaborn ---------------------------------------------------------------------------------

const PRELUDE = String.raw`
import json as _json
import matplotlib.colors as _mc
import matplotlib.pyplot as _plt
from matplotlib.backends.backend_agg import FigureCanvasAgg as _Canvas
import pandas as pd
import seaborn.objects as so
captures = pd.read_csv("captures.csv")
blackcaps = captures[captures["species"] == "BLACA"]

def _probe(p):
    f = p.plot()._figure
    _Canvas(f)
    f.canvas.draw()
    ax = f.axes[0]
    hexa = lambda c: [_mc.to_hex(c), round(float(_mc.to_rgba(c)[3]), 3)]
    print("@@" + _json.dumps({
        "dots": [{"xy": c.get_offsets().tolist(), "edge": [_mc.to_hex(e) for e in c.get_edgecolor()],
                  "face": hexa(c.get_facecolor()[0]), "size": c.get_sizes().tolist()[0],
                  "lw": float(c.get_linewidths()[0])} for c in ax.collections],
        "lines": [{"xy": l.get_xydata().tolist(), "color": _mc.to_hex(l.get_color()),
                   "lw": l.get_linewidth()} for l in ax.lines],
        "xlim": list(ax.get_xlim()), "ylim": list(ax.get_ylim()),
        "xticks": ax.get_xticks().tolist(), "yticks": ax.get_yticks().tolist(),
        "box": [round(v, 4) for v in ax.get_position().bounds], "size": f.get_size_inches().tolist(),
        "legend": [{"title": g.get_title().get_text(), "texts": [t.get_text() for t in g.get_texts()]}
                   for g in f.legends],
        "theme": [_mc.to_hex(ax.get_facecolor()), _mc.to_hex(f.get_facecolor())],
        "labels": [ax.get_xlabel(), ax.get_ylabel()]}))
    _plt.close("all")
`;

interface Probe {
	dots: {
		xy: [number, number][];
		edge: string[];
		face: [string, number];
		size: number;
		lw: number;
	}[];
	lines: { xy: [number, number][]; color: string; lw: number }[];
	xlim: [number, number];
	ylim: [number, number];
	xticks: number[];
	yticks: number[];
	box: number[];
	size: number[];
	legend: { title: string; texts: string[] }[];
	theme: string[];
	labels: string[];
}

const probes = (src: string): Probe[] =>
	src
		.split('\n')
		.filter((l) => l.startsWith('@@'))
		.map((l) => JSON.parse(l.slice(2)));
const inView = (ts: number[], [lo, hi]: [number, number]) =>
	ts.filter((t) => t >= lo - 1e-9 && t <= hi + 1e-9);

describe.skipIf(!hasVenvPython())('seaborn.objects draws what the lesson draws', () => {
	const states = allStates();
	const ps = probes(runSnippet(PRELUDE + states.map((s) => `_probe(${plotCall(s)})\n`).join('')));

	it('every dot: the bird, its colour; the jitter moves x only, within ±scale/2', () => {
		expect(ps).toHaveLength(66);
		states.forEach((s, k) => {
			const at = plotCall(s);
			const dl = layers(s).find((l) => l.kind === 'dots');
			expect(ps[k].dots.length, at).toBe(dl ? 1 : 0);
			if (!dl) return;
			const d = ps[k].dots[0];
			expect(d.edge, at).toEqual(dl.dots!.map((p) => p.color));
			expect(d.face, at).toEqual([C0, THEME.dot.fillAlpha]);
			expect([d.size, d.lw], at).toEqual([(2 * THEME.dot.r) ** 2, THEME.dot.stroke]);
			const half = s.points === 'dots' ? 0 : JITTER_SCALE[s.points as 'jitter' | 'jitter5'] / 2;
			d.xy.forEach(([x, y], i) => {
				expect(y).toBe(BIRDS[i].mass_g);
				expect(Math.abs(x - BIRDS[i].wing_mm)).toBeLessThanOrEqual(half + 1e-12);
			});
			if (half) {
				const spread = Math.max(...d.xy.map(([x], i) => Math.abs(x - BIRDS[i].wing_mm)));
				expect(spread, at).toBeGreaterThan(half * 0.95);
			}
		});
	});

	it('every line: its points (Agg per wing, PolyFit on 100 points) and colour, per group', () => {
		states.forEach((s, k) => {
			const at = plotCall(s);
			const paths = layers(s).flatMap((l) => l.paths ?? []);
			const got = ps[k].lines;
			expect(got.length, at).toBe(paths.length);
			// seaborn draws the groups of a layer in its own order: match each path by colour and layer.
			const pool = [...got];
			for (const p of paths) {
				const j = pool.findIndex(
					(g) =>
						g.color === p.color &&
						g.xy.length === p.points.length &&
						Math.abs(g.xy[0][0] - p.points[0][0]) < 1e-9 &&
						Math.abs(g.xy[0][1] - p.points[0][1]) < 1e-6
				);
				expect(j, `${at} ${p.group}`).toBeGreaterThanOrEqual(0);
				const g = pool.splice(j, 1)[0];
				g.xy.forEach(([x, y], i) => {
					expect(x).toBeCloseTo(p.points[i][0], 9);
					expect(y).toBeCloseTo(p.points[i][1], 6);
				});
				expect(g.lw).toBe(THEME.line);
			}
		});
	});

	it('the axes: limits from what the layers draw (0–1 with none), ticks, labels', () => {
		states.forEach((s, k) => {
			const at = plotCall(s);
			const a = axes(layers(s));
			const p = ps[k];
			p.ylim.forEach((v, j) => expect(v, at).toBeCloseTo(a.y[j], 9));
			if (s.points === 'dots' || s.points === 'none')
				p.xlim.forEach((v, j) => expect(v, at).toBeCloseTo(a.x[j], 9));
			else {
				// Jittered: the limits fit seaborn's own draw; the lesson's draw lands within the spread.
				const xs = [
					...p.dots[0].xy.map(([x]) => x),
					...p.lines.flatMap((l) => l.xy.map(([x]) => x))
				];
				const own = mplLimits(Math.min(...xs), Math.max(...xs));
				p.xlim.forEach((v, j) => expect(v, at).toBeCloseTo(own[j], 9));
				const half = JITTER_SCALE[s.points] / 2;
				p.xlim.forEach((v, j) => expect(Math.abs(v - a.x[j]), at).toBeLessThan(half * 1.2));
			}
			expect(inView(p.xticks, p.xlim), at).toEqual(a.xticks);
			expect(inView(p.yticks, p.ylim), at).toEqual(a.yticks);
			expect(p.labels).toEqual(['wing_mm', 'mass_g']);
		});
	});

	it('the figure: 6.4 × 4.8 in, the Axes in place, the theme; a legend "sex" M, F with colour', () => {
		states.forEach((s, k) => {
			const p = ps[k];
			expect(p.size).toEqual([6.4, 4.8]);
			expect(p.box, plotCall(s)).toEqual([...axesBox(s)]);
			expect(p.theme).toEqual([THEME.axes, THEME.face]);
			expect(p.legend, plotCall(s)).toEqual(legend(s) ? [{ title: 'sex', texts: ['M', 'F'] }] : []);
		});
	});

	it('TryThis seed=0: the same offsets on every draw; without a seed, others', () => {
		const lesson = code(st({ points: 'jitter5' })).replace('(\n    so.Plot', 'p = (\n    so.Plot');
		const twice =
			'\nxs = [p.plot()._figure.axes[0].collections[0].get_offsets()[:, 0].tolist() for _ in range(2)]\nprint(xs[0] == xs[1])';
		expect(runSnippet(lesson + twice).trim()).toBe('False');
		expect(runSnippet(lesson.replace(...TRY.seed) + twice).trim()).toBe('True');
	});

	it('TryThis median: within 0.4 g of the means at every wing', () => {
		const lesson = code(st({ points: 'none', means: 'on' }))
			.replace(...TRY.median)
			.replace('(\n    so.Plot', 'p = (\n    so.Plot');
		const [p] = probes(runSnippet(PRELUDE + lesson + '\n_probe(p)\n'));
		const m = means(BIRDS);
		expect(p.lines[0].xy.map(([x]) => x)).toEqual(m.map(([x]) => x));
		const gap = Math.max(...p.lines[0].xy.map(([, y], i) => Math.abs(y - m[i][1])));
		expect(gap).toBeGreaterThan(0.3);
		expect(gap).toBeLessThan(0.4);
	});

	it('the branch snippet: a new Plot, one figure of two panels M, F; TryThis facet → four', () => {
		const r = runFigures(examples.branch);
		expect(r.stdout.trim()).toBe('False');
		expect(r.figures).toHaveLength(1);
		const titles = (src: string) =>
			runSnippet(
				src.replace(/\(\n {4}dots/, 'p = (\n    dots') +
					'\nprint([a.get_title() for a in p.plot()._figure.axes], [a.get_xlabel() for a in p.plot()._figure.axes])'
			)
				.trim()
				.split('\n')
				.at(-1);
		expect(titles(examples.branch)).toBe("['M', 'F'] ['wing (mm)', 'wing (mm)']");
		expect(titles(examples.branch.replace(...TRY.facet))).toBe(
			"['adult | M', 'first-year | M', 'adult | F', 'first-year | F'] ['wing (mm)', 'wing (mm)', 'wing (mm)', 'wing (mm)']"
		);
	});

	it('the on snippet: the mean per fat score into your Axes, in matplotlib’s white', () => {
		const r = runFigures(examples.on);
		expect(r.stdout.trim()).toBe(
			'0.0    17.92\n1.0    18.77\n2.0    19.99\n3.0    20.65\n4.0    21.30\n5.0    22.08\ndtype: float64'
		);
		expect(r.figures).toHaveLength(1);
		const face = runSnippet(
			examples.on +
				'\nimport matplotlib.colors as mc\nprint(mc.to_hex(left.get_facecolor()), mc.to_hex(right.get_facecolor()), len(fig.axes))'
		);
		expect(face.trim().split('\n').at(-1)).toBe('#ffffff #ffffff 2');
	});

	it('the lesson code ends with the Plot, and the panel draws it', () => {
		const r = runFigures(code(st({ means: 'on', fit: '2', color: 'plot' })));
		expect(r.stdout.trim()).toBe('');
		expect(r.figures.map((f) => f.kind)).toEqual(['png']);
	});
});
