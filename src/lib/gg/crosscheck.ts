// The grammar engine is never the source of truth: every spec is written as code for each library, run
// in .venv, and the figure's figspec (python/figspec.ts) must show what render.ts drew: the same marks
// with the same numbers (bars, points, lines, cells), axis titles, scale types, category order, legend,
// colourbar (title and colours), facet panels and title. Axis limits and ticks are compared where a style claims them:
// matplotlib's from the figure (matplotlib, seaborn), Altair's from rendering its Vega-Lite spec
// headless (gg/vega.ts). One .venv process per library runs all specs. Test-only: `crosscheck` defines
// vitest suites (gg/crosscheck.test.ts for the corpus, modules for the specs they show).
import { describe, expect, it } from 'vitest';
import type { TopLevelSpec } from 'vega-lite';
import { hasVenvPython, runSnippet } from '#lib/python/testing.ts';
import { FIGURES_PY, SETUP_PY } from '#lib/python/figures.ts';
import { FIGSPEC_PY, type FigMark, type FigSpec } from '#lib/python/figspec.ts';
import { textColor } from '#lib/viz/contrast.ts';
import { VIRIDIS, sampleColormap } from '#lib/viz/palettes.ts';
import { mplNbins } from '#lib/viz/ticks.ts';
import { codegen, LIBRARIES, type Library } from './codegen/index.ts';
import { cellColor, render, type Panel, type Rendered } from './render.ts';
import { layerSpec, layersOf, type ChartSpec } from './spec.ts';
import { vegaFigure } from './vega.ts';

/** Runs every spec's code for one library in one process; figure + figspec (+ spec text) per spec. */
function runAll(
	specs: Record<string, ChartSpec>,
	lib: Library
): Record<string, { figspec: FigSpec; spec?: string; error?: string }> {
	const jobs = Object.fromEntries(
		Object.keys(specs).flatMap((n) => {
			const g = codegen(specs[n], lib);
			return g.ok ? [[n, g.code]] : [];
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
	// Layers: each layer's marks (points from the panel's points, the fitted line from its series).
	if (r.spec.layer)
		return layersOf(r.spec).flatMap((l) =>
			expectedMarks(
				{ ...r, spec: layerSpec(r.spec, l) },
				l.mark === 'point' ? { ...p, series: [] } : { ...p, points: [] }
			)
		);
	switch (r.spec.mark) {
		case 'point': {
			const opacity = r.spec.opacity;
			if (!r.spec.shape) return [{ kind: 'point', n: p.points.length, opacity }];
			const shapes: Record<string, number> = {};
			for (const q of p.points) shapes[q.shape!] = (shapes[q.shape!] ?? 0) + 1;
			return [{ kind: 'point', n: p.points.length, shapes }];
		}
		case 'line': {
			if (r.spec.fit) {
				const pts = p.series[0].points.map((q) => [q.x, q.y] as [number, number]);
				return [{ kind: 'line', n: 1, lengths: [pts.length], points: [pts] }];
			}
			const line: FigMark = {
				kind: 'line',
				n: p.series.length,
				lengths: p.series.map((s) => s.points.length)
			};
			// A highlight: the grey lines, then the highlighted one, in drawing order.
			if (r.spec.color?.highlight) line.colors = p.series.map((s) => s.color!);
			return [line];
		}
		case 'bar': {
			const bars = p.bars
				.filter((b) => b.y1 !== b.y0)
				.map((b) => [b.x, b.y0, b.y1] as FigMark['bars'] & object);
			const marks: FigMark[] = [{ kind: 'bar', n: bars.length, bars: bars as FigMark['bars'] }];
			// Grouped bars: each bar's slot, from -1 (the leftmost) to 1 (the rightmost).
			if (r.spec.y.stack === 'group')
				marks[0].offsets = p.bars
					.filter((b) => b.y1 !== b.y0)
					.map(({ slot }) => (slot![1] > 1 ? (2 * slot![0]) / (slot![1] - 1) - 1 : 0));
			// Altair's polar bars: the code labels each wedge with a text layer (no polar axes in Vega-Lite).
			if (r.polar && r.style === 'altair') {
				const texts = p.bars.map((b) => [b.x, '', b.x, null] as [string, string, string, null]);
				marks.push({ kind: 'text', n: texts.length, texts });
			}
			return marks;
		}
		case 'rect': {
			const rect: FigMark = {
				kind: 'rect',
				n: p.cells.length,
				cells: p.cells.map((c) => [c.x, c.y, c.value])
			};
			if (!r.spec.annotate) return [rect];
			const texts = p.cells.map((c) => [c.x, c.y, c.text!, null] as [string, string, string, null]);
			return [rect, { kind: 'text', n: texts.length, texts }];
		}
		case 'boxplot':
			return [
				{
					kind: 'box',
					n: p.boxes.length,
					boxes: p.boxes.map(({ group, stats: b }) => [
						group,
						b.q1,
						b.median,
						b.q3,
						b.whiskerLow,
						b.whiskerHigh,
						b.outliers.length
					])
				}
			];
		case 'density':
		case 'ecdf': {
			const pts = p.series[0].points.map((q) => [q.x, q.y] as [number, number]);
			return [{ kind: 'line', n: 1, lengths: [pts.length], points: [pts] }];
		}
	}
}

/** An ECDF line, however a library steps it: the highest share at each distinct x. */
function ecdfSteps(points: [number, number][]): [number, number][] {
	const top = new Map<number, number>();
	for (const [x, y] of points) top.set(x, Math.max(y, top.get(x) ?? -Infinity));
	return [...top].sort((a, b) => a[0] - b[0]);
}

const barKey = (b: NonNullable<FigMark['bars']>[number]) =>
	`${Array.isArray(b[0]) ? b[0][0].toFixed(6).padStart(16) : b[0]}|${b[1].toFixed(3).padStart(14)}`;

function compareMarks(actual: FigMark[], expected: FigMark[], what: string, mark?: string) {
	expect(actual.map((m) => m.kind).sort(), `${what} kinds`).toEqual(
		expected.map((m) => m.kind).sort()
	);
	for (const e of expected) {
		const a = actual.find((m) => m.kind === e.kind)!;
		if (e.kind === 'point') expect(a.n, `${what} points`).toBe(e.n);
		if (e.kind === 'point' && e.shapes) expect(a.shapes, `${what} shapes`).toEqual(e.shapes);
		if (e.kind === 'point' && e.opacity !== undefined)
			expect(a.opacity, `${what} opacity`).toBeCloseTo(e.opacity, 9);
		if (e.kind === 'line' && mark === 'ecdf') {
			// Each library steps differently (n + 1 points, one per value, …): compare where the steps end.
			const as = ecdfSteps(a.points![0]);
			const es = e.points![0];
			expectClose(
				as.map((q) => q[0]),
				es.map((q) => q[0]),
				`${what} ecdf x`,
				1e-6
			);
			expectClose(
				as.map((q) => q[1]),
				es.map((q) => q[1]),
				`${what} ecdf y`,
				1e-6
			);
		} else if (e.kind === 'line' && mark === 'fit') {
			// A fitted line: however many points a library draws (seaborn 100, the others 2), each lies
			// on the expected line, from the first x of the data to the last.
			expect(a.n, `${what} lines`).toBe(1);
			const [[x0, y0], [x1, y1]] = e.points![0];
			const ap = a.points![0];
			expectClose([ap[0][0], ap.at(-1)![0]], [x0, x1], `${what} fit ends`, 1e-6);
			const on = (x: number) => y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
			expectClose(
				ap.map((q) => q[1]),
				ap.map((q) => on(q[0])),
				`${what} fit y`,
				1e-6
			);
		} else if (e.kind === 'line') {
			expect(
				[...a.lengths!].sort((p, q) => p - q),
				`${what} line lengths`
			).toEqual([...e.lengths!].sort((p, q) => p - q));
			if (e.colors) expect(a.colors, `${what} line colours, in drawing order`).toEqual(e.colors);
			// A density: the curve itself (Altair gets seaborn's bandwidth and grid to six digits).
			if (mark === 'density') {
				const ap = a.points![0];
				const ep = e.points![0];
				// Six digits of the extent: an error relative to the grid's size, not to each x (a grid
				// that crosses 0 has x values near 0).
				const size = Math.max(...ep.map((q) => Math.abs(q[0])));
				expect(ap, `${what} density points`).toHaveLength(ep.length);
				ap.forEach((q, i) =>
					expect(
						Math.abs(q[0] - ep[i][0]) <= 1e-5 * size,
						`${what} density x[${i}]: ${q[0]} vs ${ep[i][0]}`
					).toBe(true)
				);
				const peak = Math.max(...ep.map((q) => q[1]));
				ap.forEach((q, i) =>
					expect(
						Math.abs(q[1] - ep[i][1]) <= 1e-4 * peak,
						`${what} density y[${i}]: ${q[1]} vs ${ep[i][1]}`
					).toBe(true)
				);
			}
		}
		if (e.kind === 'box') {
			const key = (b: NonNullable<FigMark['boxes']>[number]) => b[0];
			const as = sortBy(a.boxes!, key);
			const es = sortBy(e.boxes!, key);
			expect(as.map(key), `${what} box groups`).toEqual(es.map(key));
			as.forEach((b, i) => {
				expectClose(
					b.slice(1, 6) as number[],
					es[i].slice(1, 6) as number[],
					`${what} box ${b[0]}`
				);
				expect(b[6], `${what} box ${b[0]} outliers`).toBe(es[i][6]);
			});
		}
		if (e.kind === 'bar' && e.offsets) {
			// Grouped bars: slot widths differ by library (0.8 or 0.9 of the step, gaps), so the offsets are
			// scaled to the outermost slot (-1 … 1) and each bar matched by its category and slot.
			expect(a.offsets, `${what} bar offsets`).toHaveLength(a.bars!.length);
			const most = Math.max(...a.offsets!.map(Math.abs));
			const tuples = (m: FigMark, offs: number[]) =>
				sortBy(
					m.bars!.map((b, i) => ({ b, o: offs[i] })),
					(t) => `${t.b[0]}|${t.o.toFixed(3).padStart(7)}`
				);
			const as = tuples(
				a,
				a.offsets!.map((o) => (most ? o / most : 0))
			);
			const es = tuples(e, e.offsets);
			const keys = (ts: typeof as) => ts.map((t) => `${t.b[0]}|${t.o.toFixed(3)}`);
			expect(keys(as), `${what} bars by category and slot`).toEqual(keys(es));
			as.forEach((t, i) =>
				expectClose([t.b[1], t.b[2]], [es[i].b[1], es[i].b[2]], `${what} bar ${t.b[0]}`, 1e-7)
			);
		} else if (e.kind === 'bar') {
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
		if (e.kind === 'text') {
			// Where and what; the colours depend on the library (expectTextColors).
			const key = (t: [string, string, string, unknown]) => `${t[0]}|${t[1]}|${t[2]}`;
			expect(a.texts!.map(key).sort(), `${what} texts`).toEqual(e.texts!.map(key).sort());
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

/**
 * A heatmap's colour scale is viridis, as GGChart draws it: matplotlib and seaborn sample the same
 * 256 colours (exact); plotly interpolates between 10 stops and Vega between its own samples, so they
 * may be off by a unit or two per channel (seen: 1).
 */
function expectViridis(colors: string[] | undefined, lib: Library) {
	const want = [0, 0.25, 0.5, 0.75, 1].map((t) => sampleColormap(VIRIDIS, t));
	expect(colors, `${lib} colorbar colours`).toHaveLength(5);
	if (lib === 'matplotlib' || lib === 'seaborn') {
		expect(colors, `${lib} colorbar colours`).toEqual(want);
		return;
	}
	const ch = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
	colors!.forEach((c, i) => {
		const off = Math.max(...ch(c).map((v, k) => Math.abs(v - ch(want[i])[k])));
		expect(off, `${lib} colour at ${i / 4}: ${c} vs ${want[i]}`).toBeLessThanOrEqual(
			VIRIDIS_TOLERANCE
		);
	});
}
const VIRIDIS_TOLERANCE = 3;

/**
 * An annotated heatmap's text colours, by the library's rule (lib/viz/contrast.ts): seaborn its own,
 * matplotlib and Altair the better of black and white as the code states it. matplotlib and seaborn
 * colour the cell from viridis' floats (cellColor); Vega from its own scale, so its labels are checked
 * against the fill it gave each cell. plotly leaves the colour to plotly.js (null in the figure).
 */
function expectTextColors(marks: FigMark[], r: Rendered, lib: Library) {
	const texts = marks.find((m) => m.kind === 'text')?.texts ?? [];
	if (lib === 'plotly') {
		expect(
			texts.every((t) => t[3] === null),
			'plotly: the colours are plotly.js’s'
		).toBe(true);
		return;
	}
	const cells = marks.find((m) => m.kind === 'rect')!;
	const at = (x: string, y: string) => cells.cells!.findIndex((c) => c[0] === x && c[1] === y);
	for (const [x, y, , color] of texts) {
		const i = at(x, y);
		const bg = lib === 'altair' ? cells.fills![i] : cellColor(r, cells.cells![i][2]);
		const want = textColor(lib === 'seaborn' ? 'seaborn' : 'best', bg);
		expect(color, `${lib} text colour at ${x}, ${y}`).toBe(want);
	}
}

/** The mark as compareMarks reads it: a fitted line is compared as a line, not by its length. */
const markOf = (r: Rendered) => (layersOf(r.spec).some((l) => l.fit) ? 'fit' : r.spec.mark);

/** Layers: the marks are drawn bottom-up in the spec's order. */
function expectOrder(order: string[] | undefined, r: Rendered, what: string) {
	if (r.spec.layer) expect(order, `${what} drawing order`).toEqual(r.spec.layer.map((l) => l.mark));
}

/** "age = adult", "age=adult" or "adult" → "adult". */
const facetValue = (t: string | undefined) => (t ?? '').split('=').at(-1)!.trim();

/** A stated palette: each entry has its colour, whatever order the legend lists the entries in. */
function expectLegendColors(
	actual: { entries: string[]; colors?: (string | null)[] },
	expected: { entries: string[]; colors?: string[] },
	what: string
) {
	const got = Object.fromEntries(actual.entries.map((e, i) => [e, actual.colors?.[i]]));
	const want = Object.fromEntries(expected.entries.map((e, i) => [e, expected.colors![i]]));
	expect(got, what).toEqual(want);
}

/** Polar bars as every library draws them: the first category centred on north, clockwise. */
const POLAR = { kind: 'polar', start: 0, clockwise: true } as const;

function compareStructure(fs: FigSpec, r: Rendered, lib: Library) {
	expect(fs.title, 'title').toBe(r.title);
	// Polar axes carry no titles in any library (the labels round the circle name the categories).
	if (!r.polar) {
		expect(fs.x.label, 'x label').toBe(r.x.title);
		expect(fs.y.label, 'y label').toBe(r.y.title);
	}
	expect(fs.coord, 'coordinates').toEqual(r.polar ? POLAR : undefined);
	expect(fs.x.scale, 'x scale').toBe(r.x.kind);
	expect(fs.y.scale, 'y scale').toBe(r.y.kind);
	if (r.x.kind === 'band') expect(fs.x.categories, 'x categories').toEqual(r.x.domain);
	if (r.y.kind === 'band') expect(fs.y.categories, 'y categories').toEqual(r.y.domain);
	if (r.legend) {
		expect(fs.legend?.title, 'legend title').toBe(r.legend.title);
		expect([...(fs.legend?.entries ?? [])].sort(), `${lib} legend entries`).toEqual(
			r.legend.entries
		);
		if (r.legend.colors) expectLegendColors(fs.legend!, r.legend, `${lib} legend colours`);
	} else expect(fs.legend, 'no legend').toBeUndefined();
	if (r.colorbar) {
		expect(fs.colorbar?.title, 'colorbar').toBe(r.colorbar.title);
		// Altair's colours come from Vega (vegaFigure), the others' from the figure.
		if (lib !== 'altair') expectViridis(fs.colorbar?.colors, lib);
	}
	expect(
		fs.panels.map((p) => facetValue(p.title)),
		'panels'
	).toEqual(r.panels.map((p) => p.value ?? ''));
	if (r.panels.length > 1)
		expect(fs.sharedY, 'facets share y').toBe(r.spec.resolve?.y !== 'independent');
	// The frame's shape: px and inches are rounded, so to within 1 %.
	if (r.spec.aspect) {
		expect(fs.aspect, 'aspect').toBeDefined();
		expect(Math.abs(fs.aspect! / r.spec.aspect - 1), `aspect ${fs.aspect}`).toBeLessThan(0.01);
	}
}

/**
 * One suite per library: each spec the library writes (codegen ok) is run in .venv and compared with
 * render.ts. Specs a library refuses are skipped here; the corpus test pins which those are.
 */
export function crosscheck(title: string, specs: Record<string, ChartSpec>) {
	// Vega parses dates and draws time axes in the viewer's time zone; render.ts and pandas use UTC.
	process.env.TZ = 'UTC';
	describe.skipIf(!hasVenvPython())(title, () => {
		for (const lib of LIBRARIES) {
			describe(lib, () => {
				const results = runAll(specs, lib);
				it.each(Object.keys(specs).filter((n) => codegen(specs[n], lib).ok))(`%s`, async (name) => {
					const res = results[name];
					expect(res.error, res.error).toBeUndefined();
					const fs = res.figspec;
					expect(fs, 'figspec').toBeTruthy();
					const style = lib === 'altair' ? 'altair' : 'matplotlib';
					const nbins = {
						x: fs.x.inches ? mplNbins(fs.x.inches, 'x') : 9,
						y: fs.y.inches ? mplNbins(fs.y.inches, 'y') : 9
					};
					const quantiles = lib === 'plotly' ? 'plotly' : 'numpy';
					const zeroSegments = lib === 'matplotlib';
					const r = render(specs[name], { style, nbins, quantiles, zeroSegments });
					compareStructure(fs, r, lib);

					if (lib === 'altair') {
						const vf = await vegaFigure(JSON.parse(res.spec!) as TopLevelSpec);
						expect(
							vf.panels.map((p) => p.value ?? ''),
							'vega panels'
						).toEqual(r.panels.map((p) => p.value ?? ''));
						vf.panels.forEach((p, i) => {
							compareMarks(p.marks, expectedMarks(r, r.panels[i]), `panel ${i}`, markOf(r));
							expectOrder(p.order, r, `panel ${i}`);
						});
						if (r.spec.annotate) expectTextColors(vf.panels[0].marks, r, lib);
						expect(vf.coord, 'vega coordinates').toEqual(r.polar ? POLAR : undefined);
						if (r.colorbar) expectViridis(vf.colorbar?.colors, lib);
						if (r.legend?.colors) expectLegendColors(vf.legend!, r.legend, 'vega legend colours');
						// Independent y scales: each panel's own domain and ticks.
						r.panels.forEach((p, i) => {
							if (!p.y) return;
							const own = vf.panels[i].ownY!;
							expect(own, `panel ${i} has its own y`).toBeDefined();
							expectClose(own.domain as number[], p.y.domain as number[], `panel ${i} y domain`);
							expectClose(own.ticks, p.y.ticks, `panel ${i} y ticks`);
						});
						for (const a of ['x', 'y'] as const) {
							if (a === 'y' && r.panels[0].y) continue; // (no shared y: compared per panel above)
							if (r[a].kind === 'band') expect(vf[a].domain, `${a} domain`).toEqual(r[a].domain);
							else expectClose(vf[a].domain as number[], r[a].domain as number[], `${a} domain`);
							if (r[a].kind === 'linear') expectClose(vf[a].ticks, r[a].ticks, `${a} ticks`);
						}
					} else {
						fs.panels.forEach((p, i) => {
							compareMarks(p.marks, expectedMarks(r, r.panels[i]), `panel ${i}`, markOf(r));
							expectOrder(p.order, r, `panel ${i}`);
						});
						if (r.spec.annotate) expectTextColors(fs.panels[0].marks, r, lib);
						if (lib !== 'plotly')
							for (const a of ['x', 'y'] as const)
								if (r[a].kind === 'linear' && r.panels.length === 1) {
									expectClose(fs[a].domain!, r[a].domain as number[], `${a} limits`);
									expectClose(fs[a].ticks!, r[a].ticks, `${a} ticks`);
								}
						// Facets: each panel's y limits and ticks (the shared axis, or its own).
						if (lib !== 'plotly' && r.panels.length > 1)
							r.panels.forEach((p, i) => {
								const want = p.y ?? r.y;
								if (want.kind !== 'linear') return;
								const got = fs.panels[i].y!;
								expectClose(got.domain!, want.domain as number[], `panel ${i} y limits`);
								expectClose(got.ticks!, want.ticks, `panel ${i} y ticks`);
							});
					}
				});
			});
		}
	});
}
