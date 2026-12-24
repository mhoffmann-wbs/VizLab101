// Pins every number content.{en,de}.md and the lesson state: the robins' and redstarts' wings and masses
// as birds.ts fits them (the hand-built chart), the same numbers from pandas and seaborn's regplot in
// .venv (the panel), and what the TryThis edits do.
import { describe, expect, it } from 'vitest';
import type { TopLevelSpec } from 'vega-lite';
import { codegen, LIBRARIES } from '#lib/gg/codegen/index.ts';
import { render } from '#lib/gg/render.ts';
import { vegaFigure } from '#lib/gg/vega.ts';
import type { FigSpec } from '#lib/python/figspec.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import { median } from '#lib/viz/stats.ts';
import { ALL, BIRDS, FITS, SLIPS, fit, ofSpecies, spec } from './birds.ts';
import examples from './examples.ts';

const r2 = (v: number | null) => v!.toFixed(2);

describe('the birds', () => {
	it('618 birds: 537 robins and 81 redstarts; the one slip is the 192 g robin', () => {
		expect(BIRDS).toHaveLength(618);
		expect(ofSpecies('ROBIN')).toHaveLength(537);
		expect(ofSpecies('REDST')).toHaveLength(81);
		expect(SLIPS).toEqual([{ species: 'ROBIN', wing: SLIPS[0].wing, mass: 192 }]);
	});

	it('the lesson’s fixed axes (wing 67–86, mass 12–24) hold every bird', () => {
		expect(Math.min(...BIRDS.map((b) => b.wing))).toBeGreaterThan(67);
		expect(Math.max(...BIRDS.map((b) => b.wing))).toBeLessThan(86);
		expect(Math.min(...BIRDS.map((b) => b.mass))).toBeGreaterThan(12);
		expect(Math.max(...BIRDS.map((b) => b.mass))).toBeLessThan(24);
	});

	it('within each species the line rises: robins +0.34 g/mm (r 0.47), redstarts +0.32 (r 0.50)', () => {
		expect([r2(FITS.ROBIN.slope), r2(FITS.ROBIN.r)]).toEqual(['0.34', '0.47']);
		expect([r2(FITS.REDST.slope), r2(FITS.REDST.r)]).toEqual(['0.32', '0.50']);
	});

	it('one line through all birds falls: −0.08 g/mm, r −0.15', () => {
		expect([r2(FITS.all.slope), r2(FITS.all.r)]).toEqual(['-0.08', '-0.15']);
	});

	it('redstarts: longer wings (median 80 vs 73 mm), lighter (15.7 vs 18.2 g)', () => {
		const med = (sp: 'ROBIN' | 'REDST', k: 'wing' | 'mass') =>
			median(ofSpecies(sp).map((b) => b[k]));
		expect([med('REDST', 'wing'), med('ROBIN', 'wing')]).toEqual([80, 73]);
		expect([med('REDST', 'mass'), med('ROBIN', 'mass')]).toEqual([15.7, 18.2]);
	});

	it('TryThis: with the slip, r is −0.04 for all birds and 0.09 for the robins', () => {
		expect(r2(fit(ALL).r)).toBe('-0.04');
		expect(r2(fit(ofSpecies('ROBIN', ALL)).r)).toBe('0.09');
	});

	it('TryThis: swapped axes keep r; the robins’ slope is 0.64 mm per gram', () => {
		const swapped = (sp: 'ROBIN') => {
			const pts = ofSpecies(sp).map((b) => ({ species: b.species, wing: b.mass, mass: b.wing }));
			return fit(pts);
		};
		expect(r2(swapped('ROBIN').r)).toBe(r2(FITS.ROBIN.r));
		expect(r2(swapped('ROBIN').slope)).toBe('0.64');
	});
});

describe('the scatter in four libraries', () => {
	it.each(LIBRARIES)('%s: the snippet is what the grammar engine writes for spec', (lib) => {
		const g = codegen(spec, lib);
		expect(g.ok && g.code).toBe(examples.scatter[lib]);
	});

	it('the engine draws the 618 birds, 81 redstarts and 537 robins', () => {
		const { points } = render(spec).panels[0];
		expect(points).toHaveLength(618);
		expect(points.filter((p) => p.group === 'REDST')).toHaveLength(81);
		expect(points.filter((p) => p.group === 'ROBIN')).toHaveLength(537);
	});
});

describe.skipIf(!hasVenvPython())('the panels, run in .venv', () => {
	it('prints r: all birds −0.15, REDST 0.5, ROBIN 0.47', () => {
		const out = runFigures(examples.lines).stdout;
		expect(out).toContain('all birds: -0.15');
		expect(out).toContain('REDST 0.5');
		expect(out).toContain('ROBIN 0.47');
	});

	it('regplot draws the lines birds.ts fits: one falling, two rising', () => {
		const code = examples.lines.replace('plt.show()', '');
		const out = runSnippet(String.raw`${code}
import json
def slopes(ax):
    out = []
    for l in ax.lines:
        x, y = l.get_xdata(), l.get_ydata()
        out.append(float((y[-1] - y[0]) / (x[-1] - x[0])))
    return out
print(json.dumps({"left": slopes(left), "right": slopes(right), "legend": [t.get_text() for t in right.get_legend().get_texts()]}))`);
		const r = JSON.parse(out.trim().split('\n').at(-1)!);
		expect(r.left).toHaveLength(1);
		expect(r.left[0]).toBeCloseTo(FITS.all.slope!, 9);
		// groupby sorts: REDST first, then ROBIN
		expect(r.right).toHaveLength(2);
		expect(r.right[0]).toBeCloseTo(FITS.REDST.slope!, 9);
		expect(r.right[1]).toBeCloseTo(FITS.ROBIN.slope!, 9);
		expect(r.legend).toEqual(['REDST', 'ROBIN']);
	});

	it('two panels with 618 dots each: titles as in the text', () => {
		const fs = runFigures(examples.lines).figures[0].figspec as FigSpec;
		expect(fs.panels.map((p) => p.title)).toEqual([
			'one line for all birds',
			'one line per species'
		]);
		const dots = (i: number) =>
			fs.panels[i].marks.filter((m) => m.kind === 'point').reduce((a, m) => a + (m.n ?? 0), 0);
		expect([dots(0), dots(1)]).toEqual([618, 618]);
	});

	it('TryThis: without the filter, r is −0.04 and 0.09, and the y axis reaches 200 g', () => {
		const code = examples.lines.replace(/birds = birds\[birds\["mass_g"\] < 100\].*\n/, '');
		expect(code).not.toBe(examples.lines);
		const { stdout, figures } = runFigures(code);
		expect(stdout).toContain('all birds: -0.04');
		expect(stdout).toContain('ROBIN 0.09');
		const fs = figures[0].figspec as FigSpec;
		expect(fs.y.domain![1]).toBeGreaterThanOrEqual(192);
		expect(fs.y.ticks).toContain(200);
	});

	it('TryThis: swapped axes print the same r; the robins’ line rises 0.64 mm per gram', () => {
		const code = examples.lines
			.replaceAll('x="wing_mm", y="mass_g"', 'x="mass_g", y="wing_mm"')
			.replace('plt.show()', '');
		expect(code).toContain('x="mass_g", y="wing_mm"');
		const out = runSnippet(String.raw`${code}
l = right.lines[1]
x, y = l.get_xdata(), l.get_ydata()
print("slope", round(float((y[-1] - y[0]) / (x[-1] - x[0])), 2))`);
		expect(out).toContain('ROBIN 0.47');
		expect(out).toContain('slope 0.64');
	});

	it('TryThis: lmplot with hue draws both species, own markers, lines and a legend', () => {
		const code = examples.lines.replace(
			/fig, \(left, right\)[\s\S]*right\.legend\(\)\n/,
			'sns.lmplot(birds, x="wing_mm", y="mass_g", hue="species", markers=["o", "^"], ci=None)\n'
		);
		expect(code).toContain('lmplot');
		const out = runSnippet(String.raw`${code.replace('plt.show()', '')}
import json
ax = plt.gcf().axes[0]
print(json.dumps({"lines": len(ax.lines), "collections": len(ax.collections), "legend": [t.get_text() for t in plt.gcf().legends[0].get_texts()]}))`);
		const r = JSON.parse(out.trim().split('\n').at(-1)!);
		expect(r.lines).toBe(2);
		expect(r.collections).toBe(2);
		expect(r.legend).toEqual(['ROBIN', 'REDST']);
	});

	it.each(['matplotlib', 'seaborn', 'plotly'] as const)(
		'%s draws 618 points in two colours, legend ROBIN and REDST',
		(lib) => {
			const fs = runFigures(examples.scatter[lib]).figures[0].figspec as FigSpec;
			expect(fs.title).toBe('Wing and mass of robins and redstarts');
			expect([...(fs.legend?.entries ?? [])].sort()).toEqual(['REDST', 'ROBIN']);
			const n = fs.panels[0].marks
				.filter((m) => m.kind === 'point')
				.reduce((a, m) => a + (m.n ?? 0), 0);
			expect(n).toBe(618);
		}
	);

	it('Altair draws 618 points (Vega), legend ROBIN and REDST', async () => {
		const f = runFigures(examples.scatter.altair).figures[0] as { spec: string; figspec: FigSpec };
		expect([...(f.figspec.legend?.entries ?? [])].sort()).toEqual(['REDST', 'ROBIN']);
		const v = await vegaFigure(JSON.parse(f.spec) as TopLevelSpec);
		const n = v.panels[0].marks
			.filter((m) => m.kind === 'point')
			.reduce((a, m) => a + (m.n ?? 0), 0);
		expect(n).toBe(618);
	});
});
