// Pins every number content.{en,de}.md and the lesson state: the facet levels, the grid and figure
// size of all 108 states, which panels carry tick labels and axis labels, their titles, the birds in
// each panel, the shared limits and the ticks, and the two errors, all against seaborn in .venv; the
// snippets' printouts and what each TryThis edit does; and that meta.docs covers every call.
import { describe, expect, it } from 'vitest';
import { docMembers, usedMembers } from '#lib/docs/index.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import meta from './meta.ts';
import {
	BIRDS,
	DEFAULT,
	ERRORS,
	X_DOMAIN,
	Y_DOMAIN,
	allStates,
	call,
	code,
	error,
	grid,
	levels,
	ticks,
	type State
} from './grid.ts';

const TRY = {
	order: ['col="sex"', 'col="sex", col_order=["F", "M"]'],
	noHue: [', hue="fat")', ')'],
	lmplot: ['sns.relplot(', 'sns.lmplot('],
	corner: [
		'sns.pairplot(blackcaps)',
		'sns.pairplot(blackcaps, vars=["wing_mm", "mass_g", "fat"], corner=True)'
	]
} as const;
const st = (s: Partial<State>): State => ({ ...DEFAULT, ...s });

describe('the model', () => {
	it('323 blackcaps; facets M, F / adult, first-year in file order; eight months, no July', () => {
		expect(BIRDS).toHaveLength(323);
		expect(levels('sex')).toEqual(['M', 'F']);
		expect(levels('age')).toEqual(['adult', 'first-year']);
		expect(levels('month')).toEqual([3, 4, 5, 6, 8, 9, 10, 11]);
		const per = levels('month').map((m) => BIRDS.filter((b) => b.month === m).length);
		expect(per).toEqual([1, 50, 44, 1, 1, 122, 103, 1]);
	});

	it('the sizes the text names', () => {
		const size = (s: Partial<State>) => {
			const g = grid(st(s))!;
			return [g.nrow, g.ncol, g.width, g.height, g.empty];
		};
		expect(size({})).toEqual([1, 1, 5, 5, 0]);
		expect(size({ col: 'month' })).toEqual([1, 8, 40, 5, 0]);
		expect(size({ col: 'month', aspect: 1.5 })).toEqual([1, 8, 60, 5, 0]);
		expect(size({ col: 'month', wrap: 4 })).toEqual([2, 4, 20, 10, 0]);
		expect(size({ col: 'month', wrap: 3, height: 2.5 })).toEqual([3, 3, 7.5, 7.5, 1]);
		expect(size({ col: 'sex', wrap: 3 })).toEqual([1, 3, 15, 5, 1]);
		expect(size({ col: 'sex', row: 'age' })).toEqual([2, 2, 10, 10, 0]);
		expect(error(st({ wrap: 3 }))).toBe('noCol');
		expect(error(st({ col: 'sex', row: 'age', wrap: 3 }))).toBe('rowWrap');
	});

	it('108 states, each with its own code', () => {
		expect(allStates()).toHaveLength(108);
		expect(new Set(allStates().map(code)).size).toBe(108);
		expect(call(DEFAULT)).toBe('g = sns.relplot(blackcaps, x="wing_mm", y="mass_g")');
		expect(call(st({ col: 'month', wrap: 4, height: 2.5 }))).toBe(
			'g = sns.relplot(\n    blackcaps, x="wing_mm", y="mass_g",\n    col="month", col_wrap=4, height=2.5,\n)'
		);
	});
});

describe('docs', () => {
	it('meta.docs covers every call of the lesson code, the snippets and the TryThis edits', () => {
		const docs = meta.docs.flatMap(docMembers);
		const snippets = [
			...allStates().map(code),
			...Object.values(examples),
			examples.facetgrid.replace(...TRY.lmplot)
		];
		for (const s of snippets) for (const m of usedMembers(s)) expect(docs, m).toContain(m);
	});
});

// ---- Against seaborn ---------------------------------------------------------------------------------

const PRELUDE = String.raw`
import json as _json
import matplotlib.pyplot as _plt
import pandas as pd
import seaborn as sns
captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
blackcaps = captures[captures["species"] == "BLACA"]
blackcaps["month"] = blackcaps["caught_at"].dt.month

def _probe(g):
    vis = lambda ts: any(t.get_visible() for t in ts)
    pts = lambda a: a.collections[0].get_offsets().tolist() if a.collections else []
    print("@@" + _json.dumps({
        "shape": list(g.axes.shape), "size": g.figure.get_size_inches().tolist(),
        "panels": [{"title": a.get_title(), "xy": pts(a),
                    "xlabel": a.get_xlabel(), "ylabel": a.get_ylabel(),
                    "xtl": vis(a.get_xticklabels()), "ytl": vis(a.get_yticklabels()),
                    "xlim": list(a.get_xlim()), "ylim": list(a.get_ylim()),
                    "xticks": a.get_xticks().tolist(), "yticks": a.get_yticks().tolist()}
                   for a in g.axes.flat]}))
    _plt.close("all")
`;

interface Probe {
	error?: string;
	shape: number[];
	size: [number, number];
	panels: {
		title: string;
		xy: [number, number][];
		xlabel: string;
		ylabel: string;
		xtl: boolean;
		ytl: boolean;
		xlim: [number, number];
		ylim: [number, number];
		xticks: number[];
		yticks: number[];
	}[];
}

const indent = (s: string) => s.replace(/^/gm, '    ');
const probes = (src: string): Probe[] =>
	src
		.split('\n')
		.filter((l) => l.startsWith('@@'))
		.map((l) => JSON.parse(l.slice(2)));

describe.skipIf(!hasVenvPython())('seaborn lays out what the lesson draws', () => {
	const states = allStates();
	const program =
		PRELUDE +
		states
			.map(
				(s) =>
					`try:\n${indent(call(s))}\n    _probe(g)\nexcept ValueError as e:\n    print("@@" + _json.dumps({"error": str(e)}))\n    _plt.close("all")\n`
			)
			.join('');
	const ps = probes(runSnippet(program));

	it('the errors: col_wrap with row, col_wrap without col', () => {
		expect(ps).toHaveLength(108);
		states.forEach((s, k) => {
			const e = error(s);
			expect(ps[k].error, call(s)).toBe(e ? ERRORS[e] : undefined);
		});
	});

	it('all drawable states: grid, figure size, titles, birds per panel, outer labels', () => {
		states.forEach((s, k) => {
			const g = grid(s);
			if (!g) return;
			const p = ps[k];
			const at = call(s);
			expect(
				p.shape.reduce((a, b) => a * b),
				at
			).toBe(s.wrap === 'none' ? g.nrow * g.ncol : g.panels.length);
			expect(p.shape.length, at).toBe(s.wrap === 'none' ? 2 : 1);
			expect(p.size, at).toEqual([g.width, g.height]);
			expect(
				p.panels.map((q) => q.title),
				at
			).toEqual(g.panels.map((q) => q.title));
			g.panels.forEach((q, i) => {
				const r = p.panels[i];
				expect(r.xy, `${at} ${q.title}`).toEqual(q.birds.map((b) => [b.wing_mm, b.mass_g]));
				expect([r.xtl, r.xlabel !== ''], `${at} ${q.title} x`).toEqual([q.xOuter, q.xOuter]);
				expect([r.ytl, r.ylabel !== ''], `${at} ${q.title} y`).toEqual([q.yOuter, q.yOuter]);
			});
		});
	});

	it('shared limits in every panel; the ticks AutoLocator picks for the panel size', () => {
		states.forEach((s, k) => {
			const g = grid(s);
			if (!g) return;
			const t = ticks(g);
			for (const r of ps[k].panels) {
				r.xlim.forEach((v, j) => expect(v).toBeCloseTo(X_DOMAIN[j], 9));
				r.ylim.forEach((v, j) => expect(v).toBeCloseTo(Y_DOMAIN[j], 9));
				expect(r.xticks, `${call(s)} x`).toEqual(t.x);
				expect(r.yticks, `${call(s)} y`).toEqual(t.y);
			}
		});
	});

	it('the lesson code prints the shape and the size, flat with col_wrap', () => {
		const out = (s: Partial<State>) => runSnippet(code(st(s))).trim();
		expect(out({})).toBe('(1, 1) [5. 5.]');
		expect(out({ col: 'month', wrap: 4, height: 2.5 })).toBe('(8,) [10.  5.]');
		expect(out({ col: 'month' })).toBe('(1, 8) [40.  5.]');
	});

	it('TryThis col_order: females first', () => {
		const [p] = probes(
			runSnippet(PRELUDE + call(st({ col: 'sex' })).replace(...TRY.order) + '\n_probe(g)\n')
		);
		expect(p.panels.map((q) => q.title)).toEqual(['sex = F', 'sex = M']);
	});

	it('relplot in an Axes: a warning, and a figure of its own', () => {
		const out = runSnippet(
			PRELUDE +
				String.raw`
import warnings
fig, ax = _plt.subplots()
with warnings.catch_warnings(record=True) as w:
    warnings.simplefilter("always")
    g = sns.relplot(blackcaps, x="wing_mm", y="mass_g", ax=ax)
print([str(x.message) for x in w], g.figure is fig, len(ax.collections))
`
		);
		expect(out.trim()).toBe(
			"['relplot is a figure-level function and does not accept the `ax` parameter. You may wish to try scatterplot'] False 0"
		);
	});

	it('the kinds the table lists: each figure-level function draws with each', () => {
		const out = runSnippet(
			PRELUDE +
				String.raw`
kinds = {"relplot": ["scatter", "line"], "displot": ["hist", "kde", "ecdf"],
         "catplot": ["strip", "swarm", "box", "violin", "bar"]}
ok = []
for f, ks in kinds.items():
    for k in ks:
        y = None if f == "displot" else "mass_g"
        x = "age" if f == "catplot" else "wing_mm"
        g = getattr(sns, f)(blackcaps, x=x, y=y, kind=k, col="sex")
        ok.append(type(g).__name__ == "FacetGrid" and g.axes.shape == (1, 2))
        _plt.close("all")
print(sum(ok), len(ok))
`
		);
		expect(out.trim()).toBe('10 10');
	});

	it('the facetgrid snippet: a FacetGrid of 1 × 2, the legend adds 0.59 in', () => {
		const r = runFigures(examples.facetgrid);
		expect(r.stdout.trim()).toBe('FacetGrid (1, 2)\n[10.58875  5.     ]');
		expect(r.figures).toHaveLength(1);
		const noHue = runSnippet(examples.facetgrid.replace(...TRY.noHue));
		expect(noHue.trim()).toBe('FacetGrid (1, 2)\n[10.  5.]');
		const lm = runSnippet(examples.facetgrid.replace(...TRY.noHue).replace(...TRY.lmplot));
		expect(lm.trim()).toBe('FacetGrid (1, 2)\n[10.  5.]');
	});

	it('the pairplot snippet: five columns, the ID and recapture too; TryThis corner → 6 panels', () => {
		expect(runSnippet(examples.pairplot).trim()).toBe(
			"['capture_id', 'wing_mm', 'mass_g', 'fat', 'recapture']\n(5, 5) [12.5 12.5]"
		);
		const out = runSnippet(
			examples.pairplot.replace(...TRY.corner) + '\nprint(sum(a is not None for a in g.axes.flat))'
		);
		expect(out.trim()).toBe("['wing_mm', 'mass_g', 'fat']\n(3, 3) [7.5 7.5]\n6");
	});
});
