// Pins every number content.{en,de}.md and the lesson state: the monthly means in °C, °F and K as
// temps.ts computes them and as pandas prints them, the July/April ratio per unit and per axis, how
// much of the frame the line fills, the axes matplotlib gives a line, an area and bars (run in .venv),
// the honest line in four libraries (Altair's axis from headless Vega) and what the TryThis edits do.
import { describe, expect, it } from 'vitest';
import type { TopLevelSpec } from 'vega-lite';
import { vegaFigure } from '#lib/gg/vega.ts';
import type { FigSpec } from '#lib/python/figspec.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import {
	APR,
	DAYS,
	JUL,
	MEANS_C,
	MONTH_ABBR,
	UNITS,
	axisFor,
	difference,
	heightRatio,
	lineSpan,
	means
} from './temps.ts';

const r1 = (v: number) => v.toFixed(1);
const r2 = (v: number) => v.toFixed(2);

describe('the means', () => {
	it('365 days; February coldest (3.2 °C), July warmest (15.3 °C); April 7.6 °C', () => {
		expect(DAYS).toBe(365);
		expect(MEANS_C.map(r1)).toEqual([
			'4.2',
			'3.2',
			'5.3',
			'7.6',
			'10.4',
			'12.4',
			'15.3',
			'15.2',
			'13.9',
			'11.3',
			'8.6',
			'5.8'
		]);
		expect(MEANS_C.indexOf(Math.min(...MEANS_C))).toBe(1);
		expect(MEANS_C.indexOf(Math.max(...MEANS_C))).toBe(JUL);
		expect(MONTH_ABBR[APR]).toBe('Apr');
		expect(MONTH_ABBR[JUL]).toBe('Jul');
	});

	it('April and July: 45.7 and 59.5 °F, 280.8 and 288.4 K', () => {
		expect([means('F')[APR], means('F')[JUL]].map(r1)).toEqual(['45.7', '59.5']);
		expect([means('K')[APR], means('K')[JUL]].map(r1)).toEqual(['280.8', '288.4']);
	});

	it('July / April from zero: 2.00 in °C, 1.30 in °F, 1.03 in K', () => {
		expect(UNITS.map((u) => r2(heightRatio(u, 'zero')))).toEqual(['2.00', '1.30', '1.03']);
		// from zero the bar height is the value itself
		for (const u of UNITS) expect(axisFor(u, 'zero').domain[0]).toBe(0);
	});

	it('on a fitted axis July’s bar is 2.51 times April’s in every unit', () => {
		expect(UNITS.map((u) => r2(heightRatio(u, 'fit')))).toEqual(['2.51', '2.51', '2.51']);
	});

	it('July − April: 7.6 °C, 13.7 °F, 7.6 K', () => {
		expect(r1(difference('C'))).toBe('7.6');
		expect(r1(difference('K'))).toBe('7.6');
		// 7.64 × 1.8 = 13.75, which pandas rounds to 13.7: pinned against it below
		expect(r2(difference('F') / difference('C'))).toBe('1.80');
	});

	it('the line fills 90 % of a fitted frame in every unit; from zero 75 % (°C), 35 % (°F), 4 % (K)', () => {
		for (const u of UNITS) expect(lineSpan(u, 'fit').map(r2)).toEqual(['0.05', '0.95']);
		const fill = (u: (typeof UNITS)[number]) => {
			const [a, b] = lineSpan(u, 'zero');
			return Math.round((b - a) * 100);
		};
		expect([fill('C'), fill('F'), fill('K')]).toEqual([75, 35, 4]);
	});
});

describe.skipIf(!hasVenvPython())('the panels, run in .venv', () => {
	it('prints the means in three units, the ratios and the differences', () => {
		const out = runSnippet(examples.numbers);
		expect(out).toContain('Apr     7.6  45.7  280.8');
		expect(out).toContain('Jul    15.3  59.5  288.4');
		expect(out).toContain("Jul / Apr: {'C': 2.0, 'F': 1.3, 'K': 1.03}");
		expect(out).toContain("Jul - Apr: {'C': 7.6, 'F': 13.7, 'K': 7.6}");
	});

	const ylims = (code: string) =>
		(runFigures(code).figures[0].figspec as FigSpec).panels.map((p) => p.y!.domain!.map(r2));

	it('line 2.59–15.88 (fitted), area −0.76–16.03 (fills to 0, no sticky edge), bars 0–16.03', () => {
		expect(ylims(examples.marks)).toEqual([
			['2.59', '15.88'],
			['-0.76', '16.03'],
			['0.00', '16.03']
		]);
		// temps.ts reproduces matplotlib's limits for the line and the bars
		expect(axisFor('C', 'fit').domain.map(r2)).toEqual(['2.59', '15.88']);
		expect(axisFor('C', 'zero').domain.map(r2)).toEqual(['0.00', '16.03']);
	});

	it('TryThis: in kelvin the line runs 275.74–289.03, the bars 0–302.84', () => {
		const code = examples.marks.replace('\nfig, ', '\ntemps = temps + 273.15\nfig, ');
		expect(code).not.toBe(examples.marks);
		const [line, , bars] = ylims(code);
		expect(line).toEqual(['275.74', '289.03']);
		expect(bars).toEqual(['0.00', '302.84']);
		expect(axisFor('K', 'zero').domain[1].toFixed(2)).toBe('302.84');
	});

	it.each(['matplotlib', 'seaborn'] as const)('%s: the line’s axis fits the data', (lib) => {
		const fs = runFigures(examples.libraries[lib]).figures[0].figspec as FigSpec;
		expect(fs.y.domain!.map(r2)).toEqual(['2.59', '15.88']);
		expect(fs.x.categories).toEqual([...MONTH_ABBR]);
	});

	// plotly.js, not plotly.py, picks the range: checked in the build (headless Chrome), 2.30–16.16.
	it('plotly: a line over the months in order, no range set (plotly.js fits it)', () => {
		const fs = runFigures(examples.libraries.plotly).figures[0].figspec as FigSpec;
		expect(fs.x.categories).toEqual([...MONTH_ABBR]);
		expect(fs.y.domain).toBeUndefined();
	});

	const altair = async (code: string) => {
		const f = runFigures(code).figures[0] as { spec: string };
		return vegaFigure(JSON.parse(f.spec) as TopLevelSpec);
	};

	it('Altair: zero=False gives 3–16, months in data order', async () => {
		const v = await altair(examples.libraries.altair);
		expect(v.y.domain).toEqual([3, 16]);
		expect(v.x.domain).toEqual([...MONTH_ABBR]);
	});

	it('TryThis: without zero=False Altair’s line axis runs from 0 to 16', async () => {
		const code = examples.libraries.altair.replace(', scale=alt.Scale(zero=False)', '');
		expect(code).not.toBe(examples.libraries.altair);
		expect((await altair(code)).y.domain).toEqual([0, 16]);
	});

	it('the text: without sort=None Altair sorts the months A–Z', async () => {
		const code = examples.libraries.altair.replace('alt.X("month:N", sort=None)', '"month:N"');
		expect(code).not.toBe(examples.libraries.altair);
		expect((await altair(code)).x.domain).toEqual([...MONTH_ABBR].sort());
	});
});
