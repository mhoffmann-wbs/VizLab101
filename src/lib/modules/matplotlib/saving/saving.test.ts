// Pins every number content.{en,de}.md and the lesson state: where matplotlib puts the Axes, the legend
// and the text in both layouts, the box round everything drawn; for every layout, dpi and format the
// file the lesson's own code writes (pixels, points, size within 10 %); the snippets' printouts and what
// each TryThis edit gives; and that meta.docs covers every call.
import { describe, expect, it } from 'vitest';
import { docMembers, usedMembers } from '#lib/docs/index.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import meta from './meta.ts';
import {
	DPIS,
	FORMATS,
	GEOMETRY,
	KB,
	LAYOUTS,
	LINE_WIDTH,
	PIXELS,
	POINTS,
	XLIM,
	XTICKS,
	YLIM,
	YTICKS,
	code,
	fileName,
	pixelGrid,
	saved,
	type Box
} from './saving.ts';

const TRY = {
	tight: ['fig.savefig("captures.png")', 'fig.savefig("captures.png", bbox_inches="tight")'],
	pad0: [
		'fig.savefig("captures.png")',
		'fig.savefig("captures.png", bbox_inches="tight", pad_inches=0)'
	],
	dpi300: ['fig.savefig("captures.png")', 'fig.savefig("captures.png", dpi=300)'],
	transparent: ['fig.savefig("captures.png")', 'fig.savefig("captures.png", transparent=True)']
} as const;
const tryThis = (edit: readonly [string, string]) => examples.sizes.replace(edit[0], edit[1]);
const CORNER = 'print(plt.imread("captures.png")[0, 0])';

describe('the model', () => {
	it('as it is: a third of the legend in the file, and every name cut', () => {
		const s = saved('default', 100, 'png');
		expect(Math.round(s.legendIn * 100)).toBe(32);
		expect(s.namesCut).toBe(true);
		expect(s.size).toEqual([6.4, 3.6]);
		expect(s.pixels).toEqual([640, 360]);
		// The legend from 5.93 to 7.42 in, the file to 6.4.
		expect(GEOMETRY.default.legend[0]).toBeCloseTo(5.93, 2);
		expect(GEOMETRY.default.legend[2]).toBeCloseTo(7.42, 2);
	});

	it('tight: the legend whole, the file 7.47 × 3.43 in; constrained: whole, 6.4 × 3.6 in', () => {
		const t = saved('tight', 100, 'png');
		expect(t.legendIn).toBe(1);
		expect(t.size.map((v) => v.toFixed(2))).toEqual(['7.47', '3.43']);
		expect(t.pixels).toEqual([746, 343]);
		const c = saved('constrained', 100, 'png');
		expect(c.legendIn).toBe(1);
		expect(c.namesCut).toBe(false);
		expect(c.size).toEqual([6.4, 3.6]);
		expect(GEOMETRY.constrained.legend[2]).toBeCloseTo(6.36, 2);
		// The Axes from 4.96 to 4.03 in wide.
		const width = (b: Box) => (b[2] - b[0]).toFixed(2);
		expect(width(GEOMETRY.default.axes)).toBe('4.96');
		expect(width(GEOMETRY.constrained.axes)).toBe('4.03');
	});

	it('vector files: 460.8 × 259.2 pt at every dpi; about 21 KB at 72 dpi, 118 KB at 300', () => {
		for (const dpi of DPIS) expect(saved('default', dpi, 'svg').points).toEqual([460.8, 259.2]);
		expect(Math.round(saved('default', 72, 'png').kb)).toBe(21);
		expect(Math.round(saved('default', 300, 'png').kb)).toBe(118);
	});

	it('the magnifier: a 1.5 pt line is 1.5 px wide at 72 dpi and 6.25 px at 300', () => {
		const line = { x0: 0, y0: 0, x1: 1, y1: 0 };
		const wide = (dpi: number) => {
			const g = pixelGrid(dpi, line, { x: 0.5, y: 0 }, 0.25);
			// Coverage summed down one column of pixels: the line's width in pixels.
			return g.cells.filter((c) => c.i === 0).reduce((sum, c) => sum + c.a, 0);
		};
		expect(wide(72)).toBeCloseTo(1.5, 1);
		expect(wide(300)).toBeCloseTo(6.25, 1);
		expect(pixelGrid(72, line, { x: 0.5, y: 0 }, 0.25).n).toBe(18);
	});
});

describe('the code', () => {
	it('meta.docs covers every call in the snippets, the lesson code and the TryThis edits', () => {
		const documented = new Set(meta.docs.flatMap(docMembers));
		const all = [
			examples.sizes,
			examples.closed,
			...LAYOUTS.flatMap((l) => FORMATS.map((f) => code(l, 100, f))),
			...Object.values(TRY).map(tryThis),
			CORNER
		];
		const missing = new Set(all.flatMap(usedMembers).filter((m) => !documented.has(m)));
		expect([...missing]).toEqual([]);
	});

	it('a vector file is saved without a dpi; the tight layout adds bbox_inches', () => {
		expect(code('tight', 300, 'svg')).toContain('fig.savefig("captures.svg", bbox_inches="tight")');
		expect(code('constrained', 150, 'png')).toContain('layout="constrained"');
		expect(code('constrained', 150, 'png')).toContain('fig.savefig("captures.png", dpi=150)');
	});
});

/** Appended to the lesson's code: what matplotlib laid out and what the file holds. */
const PROBE = String.raw`
import json, os, re, struct
fig.canvas.draw()
inch = lambda b: [round(v / fig.dpi, 3) for v in (b.x0, b.y0, b.x1, b.y1)]
legend = ax.get_legend()
# the saved picture, not the dataset's captures.csv (listdir order differs between systems)
name = [n for n in os.listdir(".") if n in ("captures.png", "captures.svg", "captures.pdf")][0]
data = open(name, "rb").read()
out = {"name": name, "bytes": len(data),
    "axes": inch(ax.get_window_extent()), "legend": inch(legend.get_window_extent()),
    "legendTitle": inch(legend.get_title().get_window_extent()),
    "texts": [inch(t.get_window_extent()) for t in legend.get_texts()],
    "handles": [inch(h.get_window_extent()) for h in legend.legend_handles],
    "title": inch(ax.title.get_window_extent()), "ylabel": inch(ax.yaxis.label.get_window_extent()),
    "tight": [round(v, 3) for v in fig.get_tightbbox(fig.canvas.get_renderer()).extents],
    "xlim": list(ax.get_xlim()), "ylim": list(ax.get_ylim()),
    "xticks": [float(t) for t in ax.get_xticks() if ax.get_xlim()[0] <= t <= ax.get_xlim()[1]],
    "yticks": [float(t) for t in ax.get_yticks() if ax.get_ylim()[0] <= t <= ax.get_ylim()[1]],
    "linewidth": ax.get_lines()[0].get_linewidth()}
if name.endswith(".png"):
    out["pixels"] = list(struct.unpack(">II", data[16:24]))
elif name.endswith(".svg"):
    text = data.decode()
    out["points"] = [float(v) for v in re.search(r'width="([\d.]+)pt" height="([\d.]+)pt"', text).groups()]
    out["textElements"] = text.count("<text")
else:
    out["points"] = [float(v) for v in re.search(rb"/MediaBox \[ *0 0 ([\d.]+) ([\d.]+) *\]", data).groups()]
os.remove(name)
print(json.dumps(out))
plt.close("all")
`;

describe.skipIf(!hasVenvPython())('matplotlib in .venv', () => {
	const states = LAYOUTS.flatMap((layout) =>
		FORMATS.flatMap((format) =>
			(format === 'png' ? DPIS : ([100] as const)).map((dpi) => ({ layout, dpi, format }))
		)
	);

	it('every layout, dpi and format: the layout as the sketch draws it, the file as the facts say', () => {
		const program = states.map((s) => `${code(s.layout, s.dpi, s.format)}\n${PROBE}`).join('\n');
		const runs = runSnippet(program)
			.trim()
			.split('\n')
			.map((l) => JSON.parse(l));
		expect(runs).toHaveLength(states.length);
		runs.forEach((r, i) => {
			const { layout, dpi, format } = states[i];
			const at = `${layout}, ${dpi} dpi, ${format}`;
			const g = GEOMETRY[layout === 'constrained' ? 'constrained' : 'default'];
			const near = (got: number[], want: number[], tol = 0.002, what = '') =>
				got.forEach((v, k) => expect(Math.abs(v - want[k]), `${at} ${what}`).toBeLessThan(tol));
			// The figure keeps its 100 dpi, so the layout is the same at every dpi the file gets.
			for (const part of ['axes', 'legend', 'legendTitle', 'title', 'ylabel', 'tight'] as const)
				near(r[part], g[part], 0.002, part);
			r.texts.forEach((t: number[], k: number) => near(t, g.texts[k]));
			r.handles.forEach((h: number[], k: number) => near(h, g.handles[k]));
			near(r.xlim, XLIM);
			near(r.ylim, YLIM);
			expect(r.xticks, at).toEqual(XTICKS);
			expect(r.yticks, at).toEqual(YTICKS);
			expect(r.linewidth, at).toBe(LINE_WIDTH);
			expect(r.name, at).toBe(fileName(format));
			const kb = format === 'png' ? KB[layout][dpi] : KB[layout][format];
			// A PNG's bytes depend on the build that compresses it (FreeType, zlib): Linux wheels write
			// the 72 dpi file 12 % larger than macOS ones, Pyodide up to 16 %. The lesson says "up to a
			// sixth larger", so PNGs may be that much over; vector files stay within 10 %.
			const ratio = r.bytes / 1000 / kb - 1;
			expect(ratio, `${at}: ${r.bytes} bytes`).toBeGreaterThan(-0.1);
			expect(ratio, `${at}: ${r.bytes} bytes`).toBeLessThan(format === 'png' ? 1 / 6 : 0.1);
			if (format === 'png') expect(r.pixels, at).toEqual(PIXELS[layout][dpi]);
			// PDF writes the tight box to two decimals of its own: 537.45 against the SVG's 537.47.
			else near(r.points, POINTS[layout], 0.05);
			// matplotlib writes the glyphs as paths: no text element, so no font needed to view it.
			if (format === 'svg') expect(r.textElements, at).toBe(0);
		});
	});

	it('a vector file is the same size at 72 and 300 dpi', () => {
		const sizes = runSnippet(
			code('default', 100, 'svg').replace(/fig\.savefig\(.*\)$/, '') +
				'\nimport os\nfor dpi in [72, 300]:\n    for f in ["svg", "pdf"]:\n        fig.savefig(f"x.{f}", dpi=dpi, metadata={"Date": None} if f == "svg" else {"CreationDate": None})\n        print(f, os.path.getsize(f"x.{f}"))'
		)
			.trim()
			.split('\n');
		expect(sizes[0]).toBe(sizes[2]);
		expect(sizes[1]).toBe(sizes[3]);
	});

	it('the panel gets the figure and the saved file, as it is on disk', () => {
		const { figures, files } = runFigures(code('default', 100, 'png'));
		expect(figures.map((f) => f.kind)).toEqual(['png']);
		expect(files.map((f) => [f.name, f.width, f.height])).toEqual([['captures.png', 640, 360]]);
	});

	it('sizes: 640 × 360 px, the legend from 593 to 742 px, everything drawn to 7.42 in', () => {
		expect(runSnippet(examples.sizes).trim().split('\n')).toEqual([
			'captures.png: 640 x 360 px',
			'figure: 6.4 x 3.6 in at 100 dpi',
			'legend: 593 to 742 px from the left edge',
			'everything drawn: 0.16 to 7.42 in'
		]);
	});

	it('closed: plt.savefig saves a new empty 640 × 480 figure, fig.savefig the chart', () => {
		expect(runSnippet(examples.closed).trim().split('\n')).toEqual([
			'pyplot.png: 640 x 480 px, darkest pixel 1.00',
			'fig.png: 640 x 360 px, darkest pixel 0.00'
		]);
		// The panel shows the empty figure pyplot made, and both files.
		const { figures, files } = runFigures(examples.closed);
		expect(figures).toHaveLength(1);
		expect(files.map((f) => [f.name, f.width, f.height])).toEqual([
			['fig.png', 640, 360],
			['pyplot.png', 640, 480]
		]);
	});

	it('TryThis: tight → 746 × 343 px, pad_inches=0 → 726 × 323, dpi=300 → 1920 × 1080 and the figure still 100 dpi', () => {
		expect(runSnippet(tryThis(TRY.tight)).split('\n')[0]).toBe('captures.png: 746 x 343 px');
		expect(runSnippet(tryThis(TRY.pad0)).split('\n')[0]).toBe('captures.png: 726 x 323 px');
		const at300 = runSnippet(tryThis(TRY.dpi300)).split('\n');
		expect(at300[0]).toBe('captures.png: 1920 x 1080 px');
		expect(at300[1]).toBe('figure: 6.4 x 3.6 in at 100 dpi');
	});

	it('TryThis: transparent=True leaves the corner white with alpha 0, inside the Axes too', () => {
		const out = runSnippet(
			`${tryThis(TRY.transparent)}\n${CORNER}\nprint(plt.imread("captures.png")[180, 320])`
		)
			.trim()
			.split('\n');
		expect(out.slice(-2)).toEqual(['[1. 1. 1. 0.]', '[1. 1. 1. 0.]']);
	});
});
