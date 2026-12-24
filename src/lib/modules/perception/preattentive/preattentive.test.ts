// Pins the search display (search.ts: what the lesson draws and how it scores), the matplotlib panel
// (counts, shapes, colours as content.{en,de}.md describes them) and the four-library panel (the
// engine's code; each library's own shapes when the code leaves them out), run in .venv.
import { describe, expect, it } from 'vitest';
import type { TopLevelSpec } from 'vega-lite';
import { codegen, LIBRARIES } from '#lib/gg/codegen/index.ts';
import { render } from '#lib/gg/render.ts';
import { vegaFigure } from '#lib/gg/vega.ts';
import type { FigSpec } from '#lib/python/figspec.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import { spec } from './birds.ts';
import examples from './examples.ts';
import {
	COLS,
	FEATURES,
	ROWS,
	SET_SIZES,
	makeDisplay,
	perDot,
	quarterOf,
	summary,
	type Trial
} from './search.ts';

/** A seeded generator (mulberry32), so every display in the test is the same on each run. */
function seeded(seed: number) {
	return () => {
		seed = (seed + 0x6d2b79f5) | 0;
		let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

describe('the search display', () => {
	const random = seeded(7);
	const displays = FEATURES.flatMap((f) =>
		SET_SIZES.flatMap((n) => Array.from({ length: 20 }, () => makeDisplay(f, n, random)))
	);

	it('has as many dots as birds asked for, exactly one redstart, each dot in its own cell', () => {
		for (const d of displays) {
			expect(d.dots).toHaveLength(d.size);
			expect(d.dots.filter((t) => t.target)).toHaveLength(1);
			const cells = new Set(d.dots.map((t) => `${Math.floor(t.x)},${Math.floor(t.y)}`));
			expect(cells.size).toBe(d.size);
		}
	});

	it('keeps every dot inside the grid, a quarter of a cell from its edges', () => {
		for (const t of displays.flatMap((d) => d.dots)) {
			expect(t.x % 1).toBeGreaterThanOrEqual(0.25);
			expect(t.x % 1).toBeLessThanOrEqual(0.75);
			expect(t.y % 1).toBeGreaterThanOrEqual(0.25);
			expect(t.y % 1).toBeLessThanOrEqual(0.75);
			expect(t.x).toBeLessThan(COLS);
			expect(t.y).toBeLessThan(ROWS);
		}
	});

	it('the answer is the quarter of the redstart', () => {
		for (const d of displays) {
			const t = d.dots.find((p) => p.target)!;
			expect(d.quarter).toBe(quarterOf(t.x, t.y));
		}
		expect(quarterOf(0.5, 0.5)).toBe('top-left');
		expect(quarterOf(9.5, 5.5)).toBe('bottom-right');
	});

	it('colour: the redstart alone is orange; shape: alone a triangle; both: robins share one feature each', () => {
		for (const d of displays) {
			const t = d.dots.find((p) => p.target)!;
			const robins = d.dots.filter((p) => !p.target);
			if (d.feature === 'colour') {
				expect([t.hue, t.shape]).toEqual(['redstart', 'circle']);
				expect(robins.every((p) => p.hue === 'robin' && p.shape === 'circle')).toBe(true);
			} else if (d.feature === 'shape') {
				expect([t.hue, t.shape]).toEqual(['robin', 'triangle']);
				expect(robins.every((p) => p.hue === 'robin' && p.shape === 'circle')).toBe(true);
			} else {
				expect([t.hue, t.shape]).toEqual(['redstart', 'triangle']);
				// No robin is an orange triangle, and both kinds of decoy are there in equal numbers.
				expect(robins.some((p) => p.hue === 'redstart' && p.shape === 'triangle')).toBe(false);
				const orange = robins.filter((p) => p.hue === 'redstart').length;
				expect(Math.abs(orange - (robins.length - orange))).toBeLessThanOrEqual(1);
			}
		}
	});

	it('the redstart lands in every quarter and anywhere in the drawing order', () => {
		const quarters = new Set(displays.map((d) => d.quarter));
		expect(quarters.size).toBe(4);
		const firsts = displays.filter((d) => d.dots[0].target).length;
		expect(firsts).toBeLessThan(displays.length / 4);
	});
});

describe('the table', () => {
	const trials: Trial[] = [
		{ feature: 'colour', size: 10, ms: 500, correct: true },
		{ feature: 'colour', size: 10, ms: 700, correct: true },
		{ feature: 'colour', size: 60, ms: 650, correct: true },
		{ feature: 'both', size: 10, ms: 900, correct: true },
		{ feature: 'both', size: 60, ms: 2900, correct: true },
		{ feature: 'both', size: 60, ms: 400, correct: false }
	];
	const t = summary(trials);

	it('medians of the right answers; wrong ones are counted, not timed', () => {
		expect(t.colour[10]).toEqual({ n: 2, ms: 600, wrong: 0 });
		expect(t.both[60]).toEqual({ n: 1, ms: 2900, wrong: 1 });
		expect(t.shape[30]).toEqual({ n: 0, ms: null, wrong: 0 });
	});

	it('per extra bird: the slope between the fewest and most birds timed', () => {
		expect(perDot(t.colour)).toBe(1); // (650 − 600) / 50
		expect(perDot(t.both)).toBe(40); // (2900 − 900) / 50
		expect(perDot(t.shape)).toBeNull();
	});
});

describe('the scatter by colour and shape in four libraries', () => {
	it.each(LIBRARIES)('%s: the snippet is what the grammar engine writes for spec', (lib) => {
		const g = codegen(spec, lib);
		expect(g.ok && g.code).toBe(examples.redundant[lib]);
	});

	it('the engine gives REDST a circle (81) and ROBIN a triangle (537), as the page draws them', () => {
		const { points } = render(spec).panels[0];
		expect(points.filter((p) => p.group === 'REDST' && p.shape === 'circle')).toHaveLength(81);
		expect(points.filter((p) => p.group === 'ROBIN' && p.shape === 'triangle')).toHaveLength(537);
	});
});

const marks = (fs: Pick<FigSpec, 'panels'>, i = 0) =>
	fs.panels[i].marks.find((m) => m.kind === 'point')!;

describe.skipIf(!hasVenvPython())('the panels, run in .venv', () => {
	it('three Axes: 537 robins as circles; the 81 redstarts as circles, triangles, triangles', () => {
		const { stdout, figures } = runFigures(examples.search);
		expect(stdout).toContain('537 robins, 81 redstarts');
		const fs = figures[0].figspec as FigSpec;
		expect(fs.panels.map((p) => p.title)).toEqual([
			'redstarts by colour',
			'redstarts by shape',
			'redstarts by colour + shape'
		]);
		expect(marks(fs, 0).shapes).toEqual({ circle: 618 });
		expect(marks(fs, 1).shapes).toEqual({ circle: 537, triangle: 81 });
		expect(marks(fs, 2).shapes).toEqual({ circle: 537, triangle: 81 });
	});

	it('colours as stated: robins tab:blue in all three, redstarts orange, blue, orange; default size 36', () => {
		const out = runSnippet(String.raw`${examples.search.replace('plt.show()', '')}
import json
from matplotlib.colors import to_hex
print(json.dumps([[to_hex(c.get_facecolor()[0]) for c in ax.collections] for ax in axes]))
print(json.dumps([float(c.get_sizes()[0]) for c in axes[0].collections]), plt.rcParams["lines.markersize"] ** 2)
print("default", plt.rcParams["axes.prop_cycle"].by_key()["color"][0])`);
		const [colours, sizes, first] = out.trim().split('\n').slice(-3);
		expect(first).toBe('default #1f77b4'); // tab:blue is matplotlib's first default colour
		const [blue, orange] = ['#1f77b4', '#ff7f0e'];
		expect(JSON.parse(colours)).toEqual([
			[blue, orange],
			[blue, blue],
			[blue, orange]
		]);
		expect(sizes).toBe('[36.0, 36.0] 36.0');
	});

	it('TryThis: s=80 on the redstarts draws them larger than the robins', () => {
		const code = examples.search.replace(
			'color=color, marker=marker)',
			'color=color, marker=marker, s=80)'
		);
		expect(code).not.toBe(examples.search);
		const out = runSnippet(String.raw`${code.replace('plt.show()', '')}
print([float(c.get_sizes()[0]) for c in axes[1].collections])`);
		expect(out).toContain('[36.0, 80.0]');
	});

	it.each(['matplotlib', 'seaborn', 'plotly'] as const)(
		'%s draws REDST as 81 circles and ROBIN as 537 triangles, one legend',
		(lib) => {
			const fs = runFigures(examples.redundant[lib]).figures[0].figspec as FigSpec;
			expect(fs.title).toBe('Robins and redstarts by colour and shape');
			expect(marks(fs).shapes).toEqual({ circle: 81, triangle: 537 });
			expect([...fs.legend!.entries].sort()).toEqual(['REDST', 'ROBIN']);
			expect(fs.legend!.title).toBe('species');
		}
	);

	it('Altair draws REDST as circles and ROBIN as triangles (Vega)', async () => {
		const f = runFigures(examples.redundant.altair).figures[0] as { spec: string };
		const v = await vegaFigure(JSON.parse(f.spec) as TopLevelSpec);
		expect(marks(v).shapes).toEqual({ circle: 81, triangle: 537 });
	});

	it('TryThis: without the markers dict seaborn picks its own: ROBIN circle, REDST an X', () => {
		const code = examples.redundant.seaborn.replace(/, markers=\{[^}]*\}/, '');
		expect(code).not.toBe(examples.redundant.seaborn);
		const out = runSnippet(String.raw`${code}
print([h.get_marker() for h in ax.get_legend().legend_handles], [t.get_text() for t in ax.get_legend().get_texts()])`);
		expect(out).toContain("['o', 'X'] ['ROBIN', 'REDST']");
		const fs = runFigures(code).figures[0].figspec as FigSpec;
		expect(marks(fs).shapes).toEqual({ circle: 537, x: 81 });
	});

	it('TryThis: without symbol_map plotly picks its own: ROBIN circle, REDST a diamond', () => {
		const code = examples.redundant.plotly.replace(/, symbol_map=\{[^}]*\}/, '');
		expect(code).not.toBe(examples.redundant.plotly);
		const fs = runFigures(code).figures[0].figspec as FigSpec;
		expect(marks(fs).shapes).toEqual({ circle: 537, diamond: 81 });
		expect(fs.legend!.entries).toEqual(['ROBIN', 'REDST']);
	});

	it('TryThis: without the scale Altair picks its own: REDST circle, ROBIN a square', async () => {
		const code = examples.redundant.altair.replace(
			/alt\.Shape\("species:N", scale=[^)]*\)\)/,
			'"species:N"'
		);
		expect(code).toContain('shape="species:N"');
		const f = runFigures(code).figures[0] as { spec: string };
		const v = await vegaFigure(JSON.parse(f.spec) as TopLevelSpec);
		expect(marks(v).shapes).toEqual({ circle: 81, square: 537 });
	});

	it('TryThis: without the markers dict matplotlib draws every bird as a circle', () => {
		const code = examples.redundant.matplotlib.replace(', marker=markers[name]', '');
		expect(code).not.toBe(examples.redundant.matplotlib);
		const fs = runFigures(code).figures[0].figspec as FigSpec;
		expect(marks(fs).shapes).toEqual({ circle: 618 });
	});
});
