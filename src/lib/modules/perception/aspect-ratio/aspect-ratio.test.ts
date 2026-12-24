// Pins every number content.{en,de}.md and the lesson state: the 29-day mean, its banking aspect ratio
// and the angles of the two autumn stretches as banking.ts computes them (the hand-built chart), the
// same mean and aspect from pandas, the frames matplotlib draws (run in .venv), the four-library panel
// (codegen + crosscheck, frame included) and what the TryThis edits do.
import { describe, expect, it } from 'vitest';
import { codegen, LIBRARIES } from '#lib/gg/codegen/index.ts';
import { crosscheck } from '#lib/gg/crosscheck.ts';
import type { FigSpec } from '#lib/python/figspec.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import {
	BANKED,
	BANKED_DAILY,
	DAILY,
	FALL,
	FIRST_ASPECT,
	MAX_ASPECT,
	MEAN,
	MIN_ASPECT,
	PANEL_BANKED,
	RISE,
	STEEPER,
	WIDEST,
	angle,
	date,
	medianAngle,
	spec
} from './banking.ts';

const r0 = (v: number) => v.toFixed(0);
const r1 = (v: number) => v.toFixed(1);
const r2 = (v: number) => v.toFixed(2);

describe('the 29-day mean', () => {
	it('runs from 29 March to 1 November (218 days)', () => {
		expect(MEAN).toHaveLength(218);
		expect([date(MEAN[0].x), date(MEAN.at(-1)!.x)]).toEqual(['2026-03-29', '2026-11-01']);
	});

	it('banks to 45° at 1.52 : 1; 72° in the first, tall frame (1 : 2), 11° at 8 : 1', () => {
		expect(r2(BANKED)).toBe('1.52');
		expect(medianAngle(MEAN, BANKED)).toBeCloseTo(45, 9);
		expect([FIRST_ASPECT, MIN_ASPECT, MAX_ASPECT]).toEqual([0.5, 0.5, 8]);
		expect(r0(medianAngle(MEAN, FIRST_ASPECT))).toBe('72');
		expect(r0(medianAngle(MEAN, MAX_ASPECT))).toBe('11');
	});

	it('autumn builds up from 29 June (2.0 a day) to 2 October (56.1) and ends by 1 November (13.8)', () => {
		expect([date(RISE.from.x), r1(RISE.from.y)]).toEqual(['2026-06-29', '2.0']);
		expect([date(RISE.to.x), r1(RISE.to.y)]).toEqual(['2026-10-02', '56.1']);
		expect(FALL.from).toEqual(RISE.to);
		expect([date(FALL.to.x), r1(FALL.to.y)]).toEqual(['2026-11-01', '13.8']);
		expect([RISE.to.x - RISE.from.x, FALL.to.x - FALL.from.x]).toEqual([95, 30]);
	});

	it('+0.57 birds a day per day up, −1.41 down: the end 2.5 times as steep', () => {
		expect(r2(RISE.rate)).toBe('0.57');
		expect(r2(FALL.rate)).toBe('-1.41');
		expect(r1(STEEPER)).toBe('2.5');
	});

	const pair = (aspect: number) => [angle(RISE.slope, aspect), angle(FALL.slope, aspect)].map(r0);

	it('angles of build-up and end: 78° / 85° at 1 : 2, 56° / 75° banked, 16° / 35° at 8 : 1', () => {
		expect(pair(0.5)).toEqual(['78', '85']);
		expect(pair(BANKED)).toEqual(['56', '75']);
		expect(pair(8)).toEqual(['16', '35']);
	});

	it('furthest apart (25°) at 3.6 : 1, where they sit at 45° ± 12.6°', () => {
		expect(r1(WIDEST)).toBe('3.6');
		const [a, b] = [angle(RISE.slope, WIDEST), angle(FALL.slope, WIDEST)];
		expect(a + b).toBeCloseTo(90, 9);
		expect(r1((b - a) / 2)).toBe('12.6');
		expect([a, b].map(r0)).toEqual(['32', '58']);
		for (const k of [0.9, 1.1]) {
			const d = angle(FALL.slope, WIDEST * k) - angle(RISE.slope, WIDEST * k);
			expect(d).toBeLessThan(b - a);
		}
		expect(r0(b - a)).toBe('25');
	});
});

describe('the daily counts', () => {
	it('bank at 4.28 : 1 (every day, zeros included) and 4.30 : 1 (the 238 points of a groupby)', () => {
		expect(DAILY).toHaveLength(246);
		expect(r2(BANKED_DAILY)).toBe('4.28');
		expect(r2(PANEL_BANKED)).toBe('4.30');
		expect(spec.aspect).toBe(4.3);
	});

	it('the median day-to-day segment stands at 77° in a square frame, 70° at 1.52 : 1', () => {
		expect(r0(medianAngle(DAILY, 1))).toBe('77');
		expect(r0(medianAngle(DAILY, BANKED))).toBe('70');
	});
});

describe('the frame in four libraries', () => {
	it.each(LIBRARIES)('%s: the snippet is what the grammar engine writes for spec', (lib) => {
		const g = codegen(spec, lib);
		expect(g.ok && g.code).toBe(examples.libraries[lib]);
	});
});

crosscheck('aspect-ratio: captures per day in a 4.3 : 1 frame', { spec });

describe.skipIf(!hasVenvPython())('the panels, run in .venv', () => {
	const banked = (code: string) =>
		Number(runSnippet(code.replace('plt.show()', '')).match(/banked to 45°: ([\d.]+)/)![1]);

	it('pandas computes the same 29-day mean as banking.ts', () => {
		const out = runSnippet(String.raw`${examples.bank.replace('plt.show()', '')}
import json
print(json.dumps([float(v) for v in mean]))`);
		const values = JSON.parse(out.trim().split('\n').at(-1)!) as number[];
		expect(values).toHaveLength(MEAN.length);
		values.forEach((v, i) => expect(v).toBeCloseTo(MEAN[i].y, 9));
	});

	it('prints 1.52 and draws three frames: 1 : 2 (72°), 1.52 : 1 (45°), 8 : 1 (11°)', () => {
		const run = runFigures(examples.bank);
		expect(run.stdout).toContain('banked to 45°: 1.52 times as wide as high');
		const fs = run.figures.map((f) => f.figspec as FigSpec);
		expect(fs.map((f) => f.title)).toEqual([
			'0.50 : 1, median angle 72°',
			'1.52 : 1, median angle 45°',
			'8.00 : 1, median angle 11°'
		]);
		fs.forEach((f, i) => expect(f.aspect).toBeCloseTo([0.5, BANKED, 8][i], 6));
	});

	it('TryThis: without the rolling mean the daily counts bank at 4.28; a 7-day mean at 2.13', () => {
		const daily = examples.bank.replace(
			'.rolling(29, center=True).mean().dropna()',
			'.astype(float)'
		);
		expect(daily).not.toBe(examples.bank);
		expect(r2(banked(daily))).toBe('4.28');
		const week = examples.bank.replace('rolling(29', 'rolling(7');
		expect(week).not.toBe(examples.bank);
		expect(r2(banked(week))).toBe('2.13');
	});

	it('TryThis: Altair with height=600 draws a square frame', () => {
		const code = examples.libraries.altair.replace('height=140', 'height=600');
		expect(code).not.toBe(examples.libraries.altair);
		expect((runFigures(code).figures[0].figspec as FigSpec).aspect).toBe(1);
	});
});
