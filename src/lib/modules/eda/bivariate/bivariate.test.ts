// Pins every number the lesson and content.{en,de}.md state: r and the lines against pandas and
// np.polyfit, the means per x against the points seaborn's regplot draws, and the notebook page and
// its TryThis changes in .venv.
import { describe, expect, it } from 'vitest';
import { DECIMAL_SLIPS, SWAPPED } from '#lib/data/skerryholm.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import { BIRDS, ERRORS, XS, YS, birds, means, summary } from './pairs.ts';
import { KEPT, MASS, MASS_BINS, WING, WING_BINS, binIndex, gap } from './margins.ts';

const r = (x: (typeof XS)[number], y: (typeof YS)[number], e: boolean) => summary(x, y, e).r!;
const THRUSHES = ['REDWI', 'SONTH', 'BLABI', 'FIELD'];

describe('the pairs', () => {
	it('4,499 birds, the five errors are the generator’s', () => {
		expect(BIRDS).toHaveLength(4499);
		expect(ERRORS).toEqual([...DECIMAL_SLIPS, SWAPPED].sort((a, b) => a - b));
		expect(birds(false)).toHaveLength(4494);
	});

	it('wing and mass: r 0.94 with the errors, 0.95 without; the yellow-browed warbler 55 mm and 63 g', () => {
		expect(r('wing_mm', 'mass_g', true)).toBeCloseTo(0.939, 3);
		expect(r('wing_mm', 'mass_g', false)).toBeCloseTo(0.951, 3);
		const ybw = BIRDS.find((b) => b.id === 3337)!;
		expect([ybw.species, ybw.wing_mm, ybw.mass_g]).toEqual(['YEBWA', 55, 63]);
		// Each alone is a value other birds have: wings of 55 mm, masses of 63 g.
		const others = BIRDS.filter((b) => !b.error);
		expect(others.some((b) => b.wing_mm === 55)).toBe(true);
		expect(others.some((b) => b.mass_g === 63)).toBe(true);
	});

	it('fat and raw mass: r −0.07, the means fall from 26.9 g (fat 0) to 22.1 g (fat 4); thrushes lean (fat 1.65 vs 2.09)', () => {
		expect(r('fat', 'mass_g', false)).toBeCloseTo(-0.069, 3);
		const m = Object.fromEntries(means('fat', 'mass_g', false).map((p) => [p.x, p.y]));
		expect(m[0]).toBeCloseTo(26.93, 2);
		expect(m[1]).toBeCloseTo(27.43, 2);
		expect(m[4]).toBeCloseTo(22.08, 2);
		const fat = (pred: (s: string) => boolean) => {
			const xs = birds(false).filter((b) => pred(b.species));
			return xs.reduce((a, b) => a + b.fat, 0) / xs.length;
		};
		expect(fat((s) => THRUSHES.includes(s))).toBeCloseTo(1.65, 2);
		expect(fat((s) => !THRUSHES.includes(s))).toBeCloseTo(2.09, 2);
	});

	it('fat and relative mass: r 0.62 (0.18 with the errors), means 0.92 → 1.12 from fat 0 to 5, +3.7 % per class', () => {
		expect(r('fat', 'relative_mass', false)).toBeCloseTo(0.624, 3);
		expect(r('fat', 'relative_mass', true)).toBeCloseTo(0.181, 3);
		const m = means('fat', 'relative_mass', false);
		expect(m.map((p) => p.x)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
		expect(m.map((p) => p.n)).toEqual([689, 993, 1223, 959, 470, 133, 24, 3]);
		expect(m[0].y).toBeCloseTo(0.924, 3);
		expect(m[5].y).toBeCloseTo(1.119, 3);
		for (let i = 1; i <= 6; i++) expect(m[i].y).toBeGreaterThan(m[i - 1].y);
		expect(summary('fat', 'relative_mass', false).slope).toBeCloseTo(0.037, 4);
	});

	it('hour and relative mass: r 0.16, means 0.98 at 3 h to 1.05 at 15 h, +0.47 % per hour; raw r 0.19', () => {
		expect(r('hour', 'relative_mass', false)).toBeCloseTo(0.157, 3);
		expect(r('hour', 'mass_g', false)).toBeCloseTo(0.191, 3);
		const m = means('hour', 'relative_mass', false);
		expect(m.map((p) => p.x)).toEqual([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);
		expect(m[0].y).toBeCloseTo(0.979, 3);
		expect(m[12].y).toBeCloseTo(1.047, 3);
		const slope = summary('hour', 'relative_mass', false).slope!;
		expect(slope).toBeCloseTo(0.0047, 4);
		// About 6 % over a 12-hour day.
		expect(Math.round(slope * 12 * 100)).toBe(6);
	});
});

describe.skipIf(!hasVenvPython())('against pandas and seaborn in .venv', () => {
	it('every r and line is pandas’ corr and np.polyfit’s', () => {
		const out = runSnippet(`import json
import numpy as np
${examples.pairs.split('\nprint(')[0]}
out = {}
for keep in [True, False]:
    b = captures.copy() if keep else captures[~errors].copy()
    b["relative_mass"] = b["mass_g"] / b.groupby("species")["mass_g"].transform("median")
    for x in ["wing_mm", "fat", "hour"]:
        for y in ["mass_g", "relative_mass"]:
            out[f"{keep} {x} {y}"] = [b[x].corr(b[y]), *np.polyfit(b[x], b[y], 1)]
print(json.dumps(out))`);
		const py = JSON.parse(out);
		for (const e of [true, false])
			for (const x of XS)
				for (const y of YS) {
					const [pr, slope, intercept] = py[`${e ? 'True' : 'False'} ${x} ${y}`];
					const s = summary(x, y, e);
					expect(s.r).toBeCloseTo(pr, 10);
					expect(s.slope).toBeCloseTo(slope, 10);
					expect(s.intercept).toBeCloseTo(intercept, 10);
				}
	});

	it('the notebook page: the numbers and three panels; regplot’s means are the lesson’s', () => {
		const { stdout, figures } = runFigures(examples.pairs);
		expect(stdout).toMatch(/mass_g\s+-0\.07\nrelative_mass\s+0\.62/);
		expect(stdout).toMatch(/0\s+26\.93\s+0\.92\n1\s+27\.43\s+0\.97/);
		expect(stdout).toMatch(/4\s+22\.08\s+1\.08/);
		expect(stdout).toContain('relative mass per hour: [0.0047 0.9666]');
		const fs = figures[0].figspec!;
		expect(fs.panels.map((p) => p.title)).toEqual([
			'Every capture',
			'Mass for its species, by fat',
			'Mass for its species, by hour (UTC)'
		]);
		// The third panel's y axis spans only about 0.98 to 1.05.
		const [lo, hi] = fs.panels[2].y!.domain as [number, number];
		expect([Math.round(lo * 100) / 100, Math.round(hi * 100) / 100]).toEqual([0.98, 1.05]);
		for (const i of [1, 2])
			expect(fs.panels[i].marks.map((m) => m.kind).sort()).toEqual(['line', 'point']);
		// regplot's means (the dots of panels 2 and 3) are the lesson's.
		const offsets = JSON.parse(
			runSnippet(
				`${examples.pairs}\nimport json\nprint(json.dumps([axs[i].collections[0].get_offsets().tolist() for i in (1, 2)]))`
			)
				.trim()
				.split('\n')
				.at(-1)!
		) as [number, number][][];
		(['fat', 'hour'] as const).forEach((x, i) => {
			const ours = means(x, 'relative_mass', false);
			expect(offsets[i]).toHaveLength(ours.length);
			offsets[i].forEach(([px, py], j) => {
				expect(px).toBeCloseTo(ours[j].x, 9);
				expect(py).toBeCloseTo(ours[j].y, 9);
			});
		});
		// Panel 1: 4,499 dots, and the five errors again on top as diamonds (figspec counts both layers).
		const dots = fs.panels[0].marks.find((m) => m.kind === 'point')!;
		expect(dots.n).toBe(4504);
		expect(dots.shapes?.diamond).toBe(5);
	});

	it('the TryThis changes: errors kept → 0.18; fat by hour 2.30 at 5 h, 1.74 at 12 h; without x_estimator the same line', () => {
		const head = examples.pairs.split('\nfig, axs')[0];
		const kept = runSnippet(
			head.replace('birds = captures[~errors].copy()', 'birds = captures.copy()')
		);
		expect(kept).toMatch(/mass_g\s+-0\.07\nrelative_mass\s+0\.18/);
		const byHour = runSnippet(
			`${head}\nprint(birds.groupby(birds["hour"].round())["fat"].mean().round(2))`
		);
		expect(byHour).toMatch(/5\.0\s+2\.30/);
		expect(byHour).toMatch(/12\.0\s+1\.74/);

		const fat = (code: string) => runFigures(code).figures[0].figspec!.panels[1].marks;
		const before = fat(examples.pairs);
		const after = fat(examples.pairs.replace('x_estimator=np.mean, ', ''));
		expect(after.find((m) => m.kind === 'point')!.n).toBe(4494);
		const [a, b] = [before, after].map((ms) => ms.find((m) => m.kind === 'line')!.points![0]);
		expect(b[0][1]).toBeCloseTo(a[0][1], 9);
		expect(b.at(-1)![1]).toBeCloseTo(a.at(-1)![1], 9);
	});
});

// ---- second example: the joint view ----------------------------------------------------------------

describe('the joint view (model)', () => {
	it('4,494 birds; no wing between 102 and 108 mm, no mass between 31.8 and 53.1 g', () => {
		expect(KEPT).toHaveLength(4494);
		expect(gap(WING)).toEqual([102, 108]);
		expect(gap(MASS)).toEqual([31.8, 53.1]);
	});

	it('3,704 small birds and 790 thrushes, split the same way by both columns', () => {
		const small = KEPT.filter((b) => b.mass_g < 40);
		expect([small.length, KEPT.length - small.length]).toEqual([3704, 790]);
		expect(small.every((b) => b.wing_mm <= 102)).toBe(true);
		expect(KEPT.filter((b) => b.mass_g > 40).every((b) => b.wing_mm >= 108)).toBe(true);
	});

	it('NumPy "auto" bins: 47 for the wing, 86 for the mass; every wing bin from 107 mm lands above the mass gap', () => {
		expect(WING_BINS).toHaveLength(47);
		expect(MASS_BINS).toHaveLength(86);
		for (const b of KEPT) {
			const bin = WING_BINS[binIndex(WING_BINS, b.wing_mm)];
			if (bin.x0 >= 107) expect(b.mass_g).toBeGreaterThan(53);
			if (bin.x1 <= 102) expect(b.mass_g).toBeLessThan(32);
		}
		// the small birds' tallest wing bar is several times the thrushes' tallest
		const tallest = (lo: number, hi: number) =>
			Math.max(...WING_BINS.filter((b) => b.x0 >= lo && b.x1 <= hi).map((b) => b.count));
		expect(tallest(0, 102) / tallest(107, 200)).toBeGreaterThan(1.5);
	});
});

/** Runs the joint snippet, then `after`; the last printed line as JSON. */
const jointRun = (code: string, after: string) =>
	JSON.parse(
		runSnippet(code + '\n' + after)
			.trim()
			.split('\n')
			.at(-1)!
	);

const MARGINS = String.raw`import json
def _bars(ax, vertical):
    ps = ax.patches
    return [[p.get_x(), p.get_x() + p.get_width(), float(p.get_height())] if vertical else [p.get_y(), p.get_y() + p.get_height(), float(p.get_width())] for p in ps]
print(json.dumps({"x": _bars(g.ax_marg_x, True), "y": _bars(g.ax_marg_y, False)}))`;

describe.skipIf(!hasVenvPython())('the joint view: seaborn draws the lesson’s margins', () => {
	it('prints 47 and 86 bars and the gap 31.8 to 53.1 g', () => {
		const out = runSnippet(examples.joint);
		expect(out).toContain('bars: 47 for the wing, 86 for the mass');
		expect(out).toContain('no mass between 31.8 and 53.1 g');
	});

	it('the margins: the same edges and counts as margins.ts', () => {
		const r = jointRun(examples.joint, MARGINS) as Record<'x' | 'y', number[][]>;
		for (const [got, want] of [
			[r.x, WING_BINS],
			[r.y, MASS_BINS]
		] as const) {
			expect(got).toHaveLength(want.length);
			got.forEach(([a, b, n], i) => {
				expect(a).toBeCloseTo(want[i].x0, 9);
				expect(b).toBeCloseTo(want[i].x1, 9);
				expect(n).toBe(want[i].count);
			});
		}
	});

	it('TryThis: kind="hex", the densest hexagon holds 229 birds, all small', () => {
		const code = examples.joint.replace('alpha=0.1)', 'alpha=0.1, kind="hex")');
		expect(code).not.toBe(examples.joint);
		const r = jointRun(
			code,
			'hb = g.ax_joint.collections[0]; i = int(hb.get_array().argmax()); print(json.dumps([float(hb.get_array().max()), [float(v) for v in hb.get_offsets()[i]]]))'.replace(
				'hb = ',
				'import json; hb = '
			)
		);
		expect(r[0]).toBe(229);
		expect(r[1][1]).toBeLessThan(31.8); // its centre sits among the small birds
	});

	it('TryThis: 5 margin bins close the mass gap; 10 still leave one empty bar', () => {
		const empty = (bins: number) =>
			jointRun(
				examples.joint.replace('alpha=0.1)', `alpha=0.1, marginal_kws=dict(bins=${bins}))`),
				MARGINS
			).y.filter((b: number[]) => b[2] === 0).length;
		expect(empty(5)).toBe(0);
		expect(empty(10)).toBe(1);
	});
});
