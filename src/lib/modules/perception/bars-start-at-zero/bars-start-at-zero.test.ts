// Pins every number content.{en,de}.md and the lesson state: the robins' means per fat class as
// robins.ts computes them (the hand-built chart), the same means from pandas and the axis limits
// matplotlib, seaborn and Vega choose (the panels, run in .venv), and what the TryThis edits do.
import { describe, expect, it } from 'vitest';
import type { TopLevelSpec } from 'vega-lite';
import { codegen, LIBRARIES } from '#lib/gg/codegen/index.ts';
import { vegaFigure } from '#lib/gg/vega.ts';
import type { FigSpec } from '#lib/python/figspec.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import { FIRST_START, MASS_RATIO, MAX_START, MEANS, lengthRatio, spec } from './robins.ts';

const r2 = (v: number) => v.toFixed(2);

describe('the means', () => {
	it('robins by fat score 0–4: 17.07, 17.73, 18.76, 19.46, 20.16 g', () => {
		expect(MEANS.map((d) => d.fat)).toEqual(['0', '1', '2', '3', '4']);
		expect(MEANS.map((d) => r2(d.mass))).toEqual(['17.07', '17.73', '18.76', '19.46', '20.16']);
	});

	it('fat 4 robins weigh 1.18 times as much as fat 0 robins (+18 %)', () => {
		expect(r2(MASS_RATIO)).toBe('1.18');
	});

	it('bar lengths: 1.18× from 0, 6.4× from 16.5 g (the first view), 43× from 17 g', () => {
		expect(r2(lengthRatio(0))).toBe('1.18');
		expect(FIRST_START).toBe(16.5);
		expect(lengthRatio(FIRST_START).toFixed(1)).toBe('6.4');
		expect(MAX_START).toBe(17);
		expect(Math.round(lengthRatio(MAX_START))).toBe(43);
	});

	it('the slider stays below the lightest mean and the axis top (21 g) above the heaviest', () => {
		expect(MAX_START).toBeLessThan(MEANS[0].mass);
		expect(Math.max(...MEANS.map((d) => d.mass))).toBeLessThan(21);
	});
});

describe('the bars in four libraries', () => {
	it.each(LIBRARIES)('%s: the snippet is what the grammar engine writes for spec', (lib) => {
		const g = codegen(spec, lib);
		expect(g.ok && g.code).toBe(examples.libraries[lib]);
	});
});

describe.skipIf(!hasVenvPython())('the panels, run in .venv', () => {
	const limits = (code: string) => {
		const out = runSnippet(String.raw`${code.replace('plt.show()', '')}
import json
print(json.dumps([[round(float(v), 2) for v in ax.get_ylim()] for ax in (left, middle, right)]))`);
		return JSON.parse(out.trim().split('\n').at(-1)!) as [number, number][];
	};

	it('prints the means robins.ts computes, and the ratio 1.18', () => {
		const out = runFigures(examples.axes).stdout;
		for (const d of MEANS) expect(out).toContain(`${d.fat}    ${r2(d.mass)}`);
		expect(out).toContain('fat 4 / fat 0: 1.18');
	});

	it('bars start at 0 by themselves (top 21.17); cut at 16.5–20.5; dots from 16.92 to 20.31', () => {
		expect(limits(examples.axes)).toEqual([
			[0, 21.17],
			[16.5, 20.5],
			[16.92, 20.31]
		]);
	});

	it('TryThis: right.set_ylim(bottom=0) puts the dots on an axis from 0 to 20.31', () => {
		const code = examples.axes.replace(
			'right.set_title(',
			'right.set_ylim(bottom=0)\nright.set_title('
		);
		expect(limits(code)[2]).toEqual([0, 20.31]);
	});

	it.each(['matplotlib', 'seaborn'] as const)('%s: the bars’ axis starts at 0', (lib) => {
		const fs = runFigures(examples.libraries[lib]).figures[0].figspec as FigSpec;
		expect(fs.y.domain![0]).toBe(0);
		expect(fs.x.categories).toEqual(['0', '1', '2', '3', '4']);
		const bars = fs.panels[0].marks.find((m) => m.kind === 'bar')!.bars!;
		expect(bars.map((b) => r2(b[2]))).toEqual(MEANS.map((d) => r2(d.mass)));
	});

	it('TryThis: seaborn’s pointplot starts the axis at 16.92 g, like matplotlib’s dots', () => {
		const code = examples.libraries.seaborn.replace('sns.barplot', 'sns.pointplot');
		expect(code).not.toBe(examples.libraries.seaborn);
		const fs = runFigures(code).figures[0].figspec as FigSpec;
		expect(fs.y.domain!.map((v) => r2(v))).toEqual(['16.92', '20.31']);
	});

	const altairY = async (code: string) => {
		const f = runFigures(code).figures[0] as { spec: string };
		return (await vegaFigure(JSON.parse(f.spec) as TopLevelSpec)).y.domain;
	};

	it('Altair: the bars’ axis runs from 0 to 22', async () => {
		expect(await altairY(examples.libraries.altair)).toEqual([0, 22]);
	});

	it('TryThis: Altair points keep the 0 (0–22) until zero=False (17–20.5)', async () => {
		const points = examples.libraries.altair.replace('mark_bar', 'mark_point');
		expect(await altairY(points)).toEqual([0, 22]);
		const free = points.replace('title="mass_g")', 'title="mass_g", scale=alt.Scale(zero=False))');
		expect(free).not.toBe(points);
		expect(await altairY(free)).toEqual([17, 20.5]);
	});
});
