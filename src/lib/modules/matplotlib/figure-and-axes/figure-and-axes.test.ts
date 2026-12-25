// Pins every number content.{en,de}.md and the lesson state: matplotlib's defaults (figure size, dpi,
// subplot parameters, font sizes), the lesson's layout (anatomy.ts) against the same figure in .venv
// at every width and height the sliders reach and at each dpi (pixels, the Axes' place, the ticks,
// the legend's box, where the axis labels and the title end up), the snippet's printout and what each
// TryThis edit gives, and that meta.docs covers every call.
import { describe, expect, it } from 'vitest';
import { docMembers, usedMembers } from '#lib/docs/index.ts';
import { FIGURES_PY } from '#lib/python/figures.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import meta from './meta.ts';
import {
	ARTISTS,
	DEFAULTS,
	DPIS,
	HEIGHTS,
	PARTS,
	TEXT,
	WIDTHS,
	X_LABEL_FITS_FROM,
	XLIM,
	Y_LABEL_FITS_FROM,
	YLIM,
	layout
} from './anatomy.ts';

const round = (v: number, d = 0) => Math.round(v * 10 ** d) / 10 ** d;

describe('the layout, as the lesson draws it', () => {
	it('the default figure: 640 × 480 px, the Axes 496 × 369.6 px from (80, 52.8)', () => {
		const l = layout(DEFAULTS.width, DEFAULTS.height, DEFAULTS.dpi);
		expect(l.pixels).toEqual({ width: 640, height: 480 });
		const k = DEFAULTS.dpi / 72;
		expect([l.axes.x, l.axes.y, l.axes.width, l.axes.height].map((v) => round(v * k, 1))).toEqual([
			80, 52.8, 496, 369.6
		]);
		expect(l.xticks).toEqual([3, 4, 5, 6, 7, 8, 9, 10, 11]);
		expect(l.yticks).toEqual([0, 200, 400, 600, 800, 1000, 1200, 1400]);
		expect(round(l.legendShare * 100)).toBe(7);
		expect(l.text.yLabel.out).toBe(0);
		expect(l.text.xLabel.out).toBe(0);
	});

	it('the text: the Axes 4.96 × 3.70 in, 10 pt = 13.9 px at 100 dpi, the y label 46 pt left of the Axes', () => {
		const l = layout(DEFAULTS.width, DEFAULTS.height, DEFAULTS.dpi);
		expect([round(l.axes.width / 72, 2), round(l.axes.height / 72, 2)]).toEqual([4.96, 3.7]);
		expect(round((TEXT.fontSize * 100) / 72, 1)).toBe(13.9);
		expect(round(TEXT.yLabel)).toBe(46);
	});

	it('the panel saves at 110 dpi, trimmed to what is drawn', () => {
		expect(FIGURES_PY).toContain('dpi=110, bbox_inches="tight"');
	});

	it('limits 2.6–11.4 and −66.9–1,404.9, whatever the size', () => {
		expect(XLIM.map((v) => round(v, 1))).toEqual([2.6, 11.4]);
		expect(YLIM.map((v) => round(v, 1))).toEqual([-66.9, 1404.9]);
	});

	it('at 3.2 × 2.4 in: 4 x ticks, 6 y ticks, the legend on 29 % of the Axes, both labels past the edge', () => {
		const l = layout(3.2, 2.4, 100);
		expect(l.pixels).toEqual({ width: 320, height: 240 });
		expect(l.xticks).toEqual([4, 6, 8, 10]);
		expect(l.yticks).toEqual([0, 250, 500, 750, 1000, 1250]);
		expect(round(l.legendShare * 100)).toBe(29);
		expect(l.text.yLabel.out).toBeGreaterThan(0);
		expect(l.text.xLabel.out).toBeGreaterThan(0);
		expect(l.text.title.out).toBe(0);
	});

	it('the y label fits from 5.2 in wide, the x label from 4.0 in high; dpi changes only the pixels', () => {
		expect(round(Y_LABEL_FITS_FROM, 2)).toBe(5.14);
		expect(round(X_LABEL_FITS_FROM, 2)).toBe(3.91);
		expect(WIDTHS.filter((w) => layout(w, 4.8, 100).text.yLabel.out === 0)[0]).toBe(5.2);
		expect(HEIGHTS.filter((h) => layout(6.4, h, 100).text.xLabel.out === 0)[0]).toBe(4);
		// The title never leaves the figure in the sliders' range.
		expect(HEIGHTS.every((h) => layout(6.4, h, 100).text.title.out === 0)).toBe(true);
		const [a, b] = [layout(6.4, 4.8, 100), layout(6.4, 4.8, 200)];
		expect(b.pixels).toEqual({ width: 1280, height: 960 });
		expect({ ...b, dpi: 0, pixels: 0, px: 0, py: 0 }).toEqual({
			...a,
			dpi: 0,
			pixels: 0,
			px: 0,
			py: 0
		});
	});

	it('the sliders: 3.2–9.6 in and 2.4–7.2 in by 0.4, dpi 72, 100, 200', () => {
		expect(WIDTHS).toHaveLength(17);
		expect(WIDTHS).toContain(6.4);
		expect(HEIGHTS).toHaveLength(13);
		expect(HEIGHTS).toContain(4.8);
		expect([...DPIS]).toEqual([72, 100, 200]);
	});
});

describe('the code', () => {
	it('meta.docs covers every call in the snippet and the TryThis edits', () => {
		const documented = new Set(meta.docs.flatMap(docMembers));
		const extra = 'ax.spines[["top", "right"]].set_visible(False)';
		const missing = new Set(
			[examples.anatomy, extra].flatMap(usedMembers).filter((m) => !documented.has(m))
		);
		expect([...missing]).toEqual([]);
	});

	it('the parts the lesson names and how to reach them', () => {
		expect(PARTS.map((p) => ARTISTS[p].cls)).toEqual([
			'Figure',
			'Axes',
			'Text',
			'XAxis',
			'YAxis',
			'Spine',
			'Line2D',
			'Legend'
		]);
	});
});

/** The edits the TryThis tasks ask for. */
const small = examples.anatomy.replace(
	'figsize=(6.4, 4.8), dpi=100',
	'figsize=(3.2, 2.4), dpi=100'
);
const sharp = examples.anatomy.replace(
	'figsize=(6.4, 4.8), dpi=100',
	'figsize=(6.4, 4.8), dpi=200'
);
const noSpines = examples.anatomy.replace(
	'\n\nfig.draw_without_rendering()',
	'\nax.spines[["top", "right"]].set_visible(False)\n\nfig.draw_without_rendering()'
);

/** The same figure as the snippet, at each size and dpi: what the lesson computes, read from matplotlib. */
const PROBE = String.raw`
import json
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
species = pd.read_csv("species.csv")
captures["strategy"] = captures["species"].map(species.set_index("code")["strategy"])
captures["month"] = captures["caught_at"].dt.month
months = captures.groupby(["month", "strategy"]).size().unstack(fill_value=0)
rc = plt.rcParams
print(json.dumps({
    "figsize": rc["figure.figsize"], "dpi": rc["figure.dpi"],
    "subplot": [rc["figure.subplot." + k] for k in ("left", "right", "bottom", "top")],
    "sizes": [rc["font.size"], rc["axes.titlesize"], rc["axes.labelsize"], rc["xtick.labelsize"], rc["legend.fontsize"]],
}))
for w, h, dpi in STATES:
    fig, ax = plt.subplots(figsize=(w, h), dpi=dpi)
    for s in months.columns:
        ax.plot(months.index, months[s], label=s)
    ax.set_title("Captures per month, 2026")
    ax.set_xlabel("month")
    ax.set_ylabel("captures")
    ax.legend(title="strategy", loc="upper left")
    fig.draw_without_rendering()
    pt = lambda a: [v * 72 / dpi for v in a.get_window_extent().bounds]
    x0, x1 = ax.get_xlim()
    y0, y1 = ax.get_ylim()
    print(json.dumps({
        "w": w, "h": h, "dpi": dpi,
        "pixels": [round(v) for v in (fig.get_size_inches() * fig.dpi)],
        "position": list(ax.get_position().bounds),
        "xticks": [t for t in ax.get_xticks() if x0 <= t <= x1],
        "yticks": [t for t in ax.get_yticks() if y0 <= t <= y1],
        "legend": pt(ax.get_legend()),
        "ylabel": pt(ax.yaxis.label), "xlabel": pt(ax.xaxis.label), "title": pt(ax.title),
    }))
    plt.close(fig)
`;

describe.skipIf(!hasVenvPython())('matplotlib in .venv', () => {
	const states: [number, number, number][] = [
		...DPIS.flatMap((d) => WIDTHS.map((w) => [w, DEFAULTS.height, d] as [number, number, number])),
		...DPIS.flatMap((d) => HEIGHTS.map((h) => [DEFAULTS.width, h, d] as [number, number, number])),
		[3.2, 2.4, 100],
		[9.6, 7.2, 100],
		[4.4, 3.2, 200]
	];
	const lines = runSnippet(PROBE.replace('STATES', JSON.stringify(states)))
		.trim()
		.split('\n')
		.map((l) => JSON.parse(l));
	const [rc, ...figs] = lines;

	it('the defaults: 6.4 × 4.8 in, 100 dpi, subplot 0.125/0.9/0.11/0.88, text 10 pt, title 12 pt', () => {
		expect(rc.figsize).toEqual([DEFAULTS.width, DEFAULTS.height]);
		expect(rc.dpi).toBe(DEFAULTS.dpi);
		const { left, right, bottom, top } = DEFAULTS.subplot;
		expect(rc.subplot).toEqual([left, right, bottom, top]);
		expect(rc.sizes).toEqual([TEXT.fontSize, 'large', 'medium', 'medium', 'medium']);
		// 'large' is 1.2 × font.size
		expect(TEXT.titleSize).toBe(1.2 * TEXT.fontSize);
	});

	it('every state: pixels, the Axes, the ticks, the legend, the labels and the title as the lesson draws them', () => {
		expect(figs).toHaveLength(states.length);
		for (const f of figs) {
			const l = layout(f.w, f.h, f.dpi);
			const at = `${f.w} × ${f.h} in, ${f.dpi} dpi`;
			expect(f.pixels, at).toEqual([l.pixels.width, l.pixels.height]);
			expect(
				f.position.map((v: number) => round(v, 6)),
				at
			).toEqual(l.position.map((v) => round(v, 6)));
			expect(f.xticks, at).toEqual(l.xticks);
			expect(f.yticks, at).toEqual(l.yticks);
			const [lx, ly, lw, lh] = f.legend;
			expect(Math.abs(lx - l.legend.x), at).toBeLessThan(1);
			expect(Math.abs(ly + lh - (l.legend.y + l.legend.height)), at).toBeLessThan(1);
			expect(Math.abs(lw - l.legend.width), at).toBeLessThan(1.5);
			expect(Math.abs(lh - l.legend.height), at).toBeLessThan(1.5);
			// Where the text ends up (to within a point), and on which side of the figure's edge.
			expect(Math.abs(f.ylabel[0] - l.text.yLabel.x), at).toBeLessThan(1);
			expect(f.ylabel[0] < 0, at).toBe(l.text.yLabel.out > 0);
			expect(Math.abs(f.xlabel[1] - l.text.xLabel.y), at).toBeLessThan(1);
			expect(f.xlabel[1] < 0, at).toBe(l.text.xLabel.out > 0);
			const titleTop = f.title[1] + f.title[3];
			expect(Math.abs(titleTop - (l.text.title.y + l.text.title.height)), at).toBeLessThan(1);
			expect(titleTop > f.h * 72, at).toBe(l.text.title.out > 0);
		}
	});

	it('the snippet prints the sizes, the Axes, the artists inside it, the ticks and the y label', () => {
		expect(runSnippet(examples.anatomy).trim().split('\n')).toEqual([
			'Figure: 6.4 x 4.8 in at 100 dpi = 640 x 480 px',
			'Axes: left 0.125, bottom 0.110, width 0.775, height 0.770',
			"inside the Axes: {'Line2D': 3, 'Spine': 4, 'XAxis': 1, 'YAxis': 1, 'Text': 3, 'Legend': 1, 'Rectangle': 1}",
			'x ticks: [3, 4, 5, 6, 7, 8, 9, 10, 11]',
			'y label inside the figure: True'
		]);
		expect(runFigures(examples.anatomy).figures).toHaveLength(1);
	});

	it('three Text artists: the title in the centre, and an empty one left and right', () => {
		const probe = examples.anatomy.replace(
			/\nplt\.show\(\)$/,
			'\nprint([t.get_text() for t in (ax._left_title, ax.title, ax._right_title)])'
		);
		expect(runSnippet(probe).trim().split('\n').at(-1)).toBe(
			"['', 'Captures per month, 2026', '']"
		);
	});

	it('ax.lines holds the three lines; the Rectangle is ax.patch', () => {
		const probe = examples.anatomy.replace(
			/\nplt\.show\(\)$/,
			'\nprint(len(ax.lines), ax.get_children()[-1] is ax.patch)'
		);
		expect(runSnippet(probe).trim().split('\n').at(-1)).toBe('3 True');
	});

	it('TryThis: at 3.2 × 2.4 in the trimmed picture reaches past the figure’s left edge', () => {
		const probe = small.replace(/\nplt\.show\(\)$/, '\nprint(fig.get_tightbbox().x0 < 0)');
		expect(runSnippet(probe).trim().split('\n').at(-1)).toBe('True');
	});

	it('TryThis: at 3.2 × 2.4 in, 4 x ticks and the y label past the figure’s left edge', () => {
		const out = runSnippet(small).trim().split('\n');
		expect(out[0]).toBe('Figure: 3.2 x 2.4 in at 100 dpi = 320 x 240 px');
		expect(out[1]).toBe('Axes: left 0.125, bottom 0.110, width 0.775, height 0.770');
		expect(out[3]).toBe('x ticks: [4, 6, 8, 10]');
		expect(out[4]).toBe('y label inside the figure: False');
	});

	it('TryThis: dpi=200 doubles the pixels; ticks and the Axes stay', () => {
		const out = runSnippet(sharp).trim().split('\n');
		expect(out[0]).toBe('Figure: 6.4 x 4.8 in at 200 dpi = 1280 x 960 px');
		expect(out[1]).toBe('Axes: left 0.125, bottom 0.110, width 0.775, height 0.770');
		expect(out[3]).toBe('x ticks: [3, 4, 5, 6, 7, 8, 9, 10, 11]');
		expect(out[4]).toBe('y label inside the figure: True');
	});

	it('TryThis: hidden spines are still among the children (four Spine)', () => {
		const out = runSnippet(noSpines).trim().split('\n');
		expect(out[2]).toContain("'Spine': 4");
		const probe = noSpines.replace(
			/\nplt\.show\(\)$/,
			'\nprint({k: s.get_visible() for k, s in ax.spines.items()})'
		);
		expect(runSnippet(probe).trim().split('\n').at(-1)).toBe(
			"{'left': True, 'right': False, 'bottom': True, 'top': False}"
		);
	});
});
