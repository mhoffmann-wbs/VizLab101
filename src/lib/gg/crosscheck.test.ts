// The grammar engine is never the source of truth: every spec in the corpus is written as code for each
// library, run in .venv, and the figure's figspec (python/figspec.ts) must show what render.ts drew:
// the same marks with the same numbers (bars, points, lines, cells), axis titles, scale types, category
// order, legend, colourbar, facet panels and title. Axis limits and ticks are compared where a style
// claims them: matplotlib's from the figure (matplotlib, seaborn), Altair's from rendering its Vega-Lite
// spec headless (gg/vega.ts). One .venv process per library runs all specs.
import { describe, expect, it } from 'vitest';

// Vega parses dates and draws time axes in the viewer's time zone; render.ts and pandas use UTC.
process.env.TZ = 'UTC';
import type { TopLevelSpec } from 'vega-lite';
import { hasVenvPython, runSnippet } from '#lib/python/testing.ts';
import { FIGURES_PY, SETUP_PY } from '#lib/python/figures.ts';
import { FIGSPEC_PY, type FigMark, type FigSpec } from '#lib/python/figspec.ts';
import { mplNbins } from '#lib/viz/ticks.ts';
import { codegen, LIBRARIES, type Library } from './codegen/index.ts';
import { corpus } from './corpus.ts';
import { render, type Panel, type Rendered } from './render.ts';
import { vegaFigure } from './vega.ts';

const NAMES = Object.keys(corpus);

/** Runs every spec's code for one library in one process; figure + figspec (+ spec text) per spec. */
function runAll(lib: Library): Record<string, { figspec: FigSpec; spec?: string; error?: string }> {
	const jobs = Object.fromEntries(
		NAMES.map((n) => {
			const g = codegen(corpus[n], lib);
			if (!g.ok) throw new Error(`${n}: ${g.reason}`);
			return [n, g.code];
		})
	);
	const driver = String.raw`
import ast, json, sys, traceback
jobs = json.loads(sys.stdin.read()) if False else JOBS
out = {}
for name, code in jobs.items():
    try:
        _lab_prepare(code)
        tree = ast.parse(code)
        last = tree.body.pop() if tree.body and isinstance(tree.body[-1], ast.Expr) else None
        ns = {"__name__": "__main__"}
        exec(compile(tree, name, "exec"), ns)
        globals()["_lab_last_value"] = eval(compile(ast.Expression(last.value), name, "eval"), ns) if last is not None else None
        figs = json.loads(_lab_figures())
        out[name] = {"figspec": figs[0]["figspec"], "spec": figs[0].get("spec") if figs[0]["kind"] == "vegalite" else None, "count": len(figs)}
    except Exception:
        out[name] = {"error": traceback.format_exc()}
print(json.dumps(out))
`.replace('JOBS', `json.loads(${JSON.stringify(JSON.stringify(jobs))})`);
	return JSON.parse(runSnippet(`${SETUP_PY}\n${FIGURES_PY}\n${FIGSPEC_PY}\n${driver}`));
}

const sortBy = <T>(xs: T[], k: (x: T) => string) =>
	[...xs].sort((a, b) => (k(a) < k(b) ? -1 : k(a) > k(b) ? 1 : 0));
const near = (a: number, b: number, rel = 1e-9) =>
	Math.abs(a - b) <= rel * Math.max(1, Math.abs(a), Math.abs(b));

function expectClose(actual: number[], expected: number[], what: string, rel = 1e-9) {
	expect(actual, what).toHaveLength(expected.length);
	actual.forEach((a, i) =>
		expect(near(a, expected[i], rel), `${what}[${i}]: ${a} vs ${expected[i]}`).toBe(true)
	);
}

/** The marks a rendered panel shows, in figspec form. */
function expectedMarks(r: Rendered, p: Panel): FigMark[] {
	switch (r.spec.mark) {
		case 'point':
			return [{ kind: 'point', n: p.points.length }];
		case 'line':
			return [{ kind: 'line', n: p.series.length, lengths: p.series.map((s) => s.points.length) }];
		case 'bar': {
			const bars = p.bars
				.filter((b) => b.y1 !== b.y0)
				.map((b) => [b.x, b.y0, b.y1] as FigMark['bars'] & object);
			return [{ kind: 'bar', n: bars.length, bars: bars as FigMark['bars'] }];
		}
		case 'rect':
			return [{ kind: 'rect', n: p.cells.length, cells: p.cells.map((c) => [c.x, c.y, c.value]) }];
	}
}

const barKey = (b: NonNullable<FigMark['bars']>[number]) =>
	`${Array.isArray(b[0]) ? b[0][0].toFixed(6).padStart(16) : b[0]}|${b[1].toFixed(3).padStart(14)}`;

function compareMarks(actual: FigMark[], expected: FigMark[], what: string) {
	expect(actual.map((m) => m.kind).sort(), `${what} kinds`).toEqual(
		expected.map((m) => m.kind).sort()
	);
	for (const e of expected) {
		const a = actual.find((m) => m.kind === e.kind)!;
		if (e.kind === 'point') expect(a.n, `${what} points`).toBe(e.n);
		if (e.kind === 'line')
			expect(
				[...a.lengths!].sort((p, q) => p - q),
				`${what} line lengths`
			).toEqual([...e.lengths!].sort((p, q) => p - q));
		if (e.kind === 'bar') {
			const as = sortBy(a.bars!, barKey);
			const es = sortBy(e.bars!, barKey);
			expect(as.length, `${what} bars`).toBe(es.length);
			as.forEach((b, i) => {
				const eb = es[i];
				if (Array.isArray(eb[0])) expectClose(b[0] as number[], eb[0], `${what} bin ${i}`);
				else expect(b[0], `${what} bar ${i}`).toBe(eb[0]);
				expectClose([b[1], b[2]], [eb[1], eb[2]], `${what} bar ${eb[0]}`, 1e-7);
			});
		}
		if (e.kind === 'rect') {
			const key = (c: [string, string, number]) => `${c[0]}|${c[1]}`;
			const as = sortBy(a.cells!, key);
			const es = sortBy(e.cells!, key);
			expect(as.map(key), `${what} cells`).toEqual(es.map(key));
			expectClose(
				as.map((c) => c[2]),
				es.map((c) => c[2]),
				`${what} cell values`
			);
		}
	}
}

/** "age = adult", "age=adult" or "adult" → "adult". */
const facetValue = (t: string | undefined) => (t ?? '').split('=').at(-1)!.trim();

function compareStructure(fs: FigSpec, r: Rendered, lib: Library) {
	expect(fs.title, 'title').toBe(r.title);
	expect(fs.x.label, 'x label').toBe(r.x.title);
	expect(fs.y.label, 'y label').toBe(r.y.title);
	expect(fs.x.scale, 'x scale').toBe(r.x.kind);
	expect(fs.y.scale, 'y scale').toBe(r.y.kind);
	if (r.x.kind === 'band') expect(fs.x.categories, 'x categories').toEqual(r.x.domain);
	if (r.y.kind === 'band') expect(fs.y.categories, 'y categories').toEqual(r.y.domain);
	if (r.legend) {
		expect(fs.legend?.title, 'legend title').toBe(r.legend.title);
		expect([...(fs.legend?.entries ?? [])].sort(), `${lib} legend entries`).toEqual(
			r.legend.entries
		);
	} else expect(fs.legend, 'no legend').toBeUndefined();
	if (r.colorbar) expect(fs.colorbar?.title, 'colorbar').toBe(r.colorbar.title);
	expect(
		fs.panels.map((p) => facetValue(p.title)),
		'panels'
	).toEqual(r.panels.map((p) => p.value ?? ''));
}

describe.skipIf(!hasVenvPython())('gg crosscheck: every corpus spec in every library', () => {
	for (const lib of LIBRARIES) {
		describe(lib, () => {
			const results = runAll(lib);
			it.each(NAMES)(`%s`, async (name) => {
				const res = results[name];
				expect(res.error, res.error).toBeUndefined();
				const fs = res.figspec;
				expect(fs, 'figspec').toBeTruthy();
				const style = lib === 'altair' ? 'altair' : 'matplotlib';
				const nbins = {
					x: fs.x.inches ? mplNbins(fs.x.inches, 'x') : 9,
					y: fs.y.inches ? mplNbins(fs.y.inches, 'y') : 9
				};
				const r = render(corpus[name], { style, nbins });
				compareStructure(fs, r, lib);

				if (lib === 'altair') {
					const vf = await vegaFigure(JSON.parse(res.spec!) as TopLevelSpec);
					expect(
						vf.panels.map((p) => p.value ?? ''),
						'vega panels'
					).toEqual(r.panels.map((p) => p.value ?? ''));
					vf.panels.forEach((p, i) =>
						compareMarks(p.marks, expectedMarks(r, r.panels[i]), `panel ${i}`)
					);
					for (const a of ['x', 'y'] as const) {
						if (r[a].kind === 'band') expect(vf[a].domain, `${a} domain`).toEqual(r[a].domain);
						else expectClose(vf[a].domain as number[], r[a].domain as number[], `${a} domain`);
						if (r[a].kind === 'linear') expectClose(vf[a].ticks, r[a].ticks, `${a} ticks`);
					}
				} else {
					fs.panels.forEach((p, i) =>
						compareMarks(p.marks, expectedMarks(r, r.panels[i]), `panel ${i}`)
					);
					if (lib !== 'plotly')
						for (const a of ['x', 'y'] as const)
							if (r[a].kind === 'linear' && r.panels.length === 1) {
								expectClose(fs[a].domain!, r[a].domain as number[], `${a} limits`);
								expectClose(fs[a].ticks!, r[a].ticks, `${a} ticks`);
							}
				}
			});
		});
	}
});
