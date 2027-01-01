// Pins every number content.{en,de}.md and the lesson state: the weekly counts (7 days from 15 March,
// the last block one day), the five headlines' percentages (against pandas), the peak and the lull, the
// headline's chart (only the window, matplotlib's fitted axes), the honest chart in four libraries
// (Altair's line from headless Vega; the shaded window in each), and the TryThis edits.
import { describe, expect, it } from 'vitest';
import type { TopLevelSpec } from 'vega-lite';
import { vegaFigure } from '#lib/gg/vega.ts';
import type { FigSpec } from '#lib/python/figspec.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import { CLAIMS, FULL, LOW, PEAK, WEEKS, change, weekOf, windowOf } from './weeks.ts';

const pct = (c: (typeof CLAIMS)[number]) => Math.round(change(...windowOf(c)) * 100);
const DAY_MS = 86_400_000;

describe('the weeks', () => {
	it('36 blocks of 7 days from 15 March; the last is 15 November alone, 2 birds', () => {
		expect(WEEKS).toHaveLength(36);
		expect(FULL).toHaveLength(35);
		expect(WEEKS.reduce((a, w) => a + w.birds, 0)).toBe(4499);
		expect(WEEKS.at(-1)).toMatchObject({ date: '2026-11-15', days: 1, birds: 2 });
		expect(WEEKS.slice(0, 35).every((w) => w.days === 7)).toBe(true);
	});

	it('the peak 655 from 11 October, the lull 9 from 28 June', () => {
		expect([PEAK.date, PEAK.birds, LOW.date, LOW.birds]).toEqual([
			'2026-10-11',
			655,
			'2026-06-28',
			9
		]);
	});

	it('five headlines: +5,855, −96, −1, +32, −92 %', () => {
		expect(CLAIMS.map(pct)).toEqual([5855, -96, -1, 32, -92]);
		const birds = (d: string) => weekOf(d).birds;
		expect(
			['2026-07-05', '2026-10-11', '2026-11-08', '2026-05-17', '2026-10-25', '2026-03-15'].map(
				birds
			)
		).toEqual([11, 655, 25, 125, 124, 19]);
		// spring, in the TryThis: 163 → 9
		expect([birds('2026-05-10'), birds('2026-06-28')]).toEqual([163, 9]);
		expect(Math.round(change(weekOf('2026-05-10').i, weekOf('2026-06-28').i) * 100)).toBe(-94);
	});
});

describe.skipIf(!hasVenvPython())('the panels, run in .venv', () => {
	it('pandas: 36 blocks, the last 2 birds, the five changes', () => {
		const out = runSnippet(examples.numbers);
		expect(out).toMatch(/^36\n/);
		expect(out).toContain('2026-11-15     2');
		for (const [c, p] of [
			['2026-07-05 → 2026-10-11', '+5855'],
			['2026-10-11 → 2026-11-08', '-96'],
			['2026-05-17 → 2026-10-25', '-1'],
			['2026-03-15 → 2026-11-08', '+32'],
			['2026-11-08 → 2026-11-15', '-92']
		])
			expect(out).toContain(`${c}: ${p} %`);
	});

	it('pandas agrees with weeks.ts week by week', () => {
		const out = runSnippet(
			examples.numbers.split('\nprint(len')[0] + '\nprint(weekly.tolist())'
		).trim();
		expect(out).toBe(`[${WEEKS.map((w) => w.birds).join(', ')}]`);
	});

	it('the window: five weeks, the axis from below zero to 687, the title just the number', () => {
		const fs = runFigures(examples.window).figures[0].figspec as FigSpec;
		const line = fs.panels[0].marks[0];
		expect(line.points![0].map((p) => p[1])).toEqual([655, 159, 124, 90, 25]);
		expect(fs.y.domain).toEqual([-6.5, 686.5]);
		expect(fs.title).toBe('Captures down 96 %');
	});

	const SEASON = FULL.map((w) => [Date.parse(w.date), w.birds]);
	const TITLE = 'Down 96 % from the October peak: the autumn migration ends';

	it.each(['matplotlib', 'seaborn', 'plotly'] as const)(
		'%s: the 35 full weeks, the finding as the title',
		(lib) => {
			const fs = runFigures(examples.libraries[lib]).figures[0].figspec as FigSpec;
			const line = fs.panels[0].marks.find((m) => m.kind === 'line')!;
			expect(line.points![0]).toEqual(SEASON);
			expect(fs.title).toBe(TITLE);
			expect(fs.y.label).toBe('captures per week (7 days from 15 March)');
		}
	);

	it('matplotlib and seaborn shade 11 October to 8 November with axvspan', () => {
		for (const lib of ['matplotlib', 'seaborn'] as const) {
			const out = runSnippet(
				examples.libraries[lib].replace('plt.show()', '') +
					'\nimport matplotlib.dates as mdates\n' +
					'x = ax.patches[0].get_x(); w = ax.patches[0].get_width()\n' +
					'print(mdates.num2date(x).date(), mdates.num2date(x + w).date())'
			);
			expect(out.trim().split('\n').at(-1), lib).toBe('2026-10-11 2026-11-08');
		}
	});

	it('plotly: one rect under the line, from 11 October to 8 November', () => {
		const { figures } = runFigures(examples.libraries.plotly);
		const shapes = (
			figures[0] as unknown as { parsed: { layout: { shapes: Record<string, unknown>[] } } }
		).parsed.layout.shapes;
		expect(shapes).toHaveLength(1);
		expect(shapes[0]).toMatchObject({ type: 'rect', layer: 'below', yref: 'y domain' });
		expect(String(shapes[0].x0)).toContain('2026-10-11');
		expect(String(shapes[0].x1)).toContain('2026-11-08');
	});

	it('Altair: the same 35 weeks from headless Vega, the rect layer first', async () => {
		const f = runFigures(examples.libraries.altair).figures[0] as {
			spec: string;
			figspec?: FigSpec;
		};
		const spec = JSON.parse(f.spec) as TopLevelSpec & { layer: { mark: unknown }[] };
		expect(
			spec.layer.map((l) =>
				typeof l.mark === 'string' ? l.mark : (l.mark as { type: string }).type
			)
		).toEqual(['rect', 'line']);
		const v = await vegaFigure(spec);
		const line = v.panels[0].marks.find((m) => m.kind === 'line')!;
		// Vega reads dates as local midnight on the test machine's zone; compare the days
		const days = line.points![0].map(([t, y]) => [
			Math.round((t as number) / DAY_MS),
			Math.round(y as number)
		]);
		expect(days.map((d) => d[1])).toEqual(FULL.map((w) => w.birds));
		expect(days[1][0] - days[0][0]).toBe(7);
		// figspec passes over the span: the line's x axis, the title
		const fs = f.figspec as FigSpec;
		expect([fs.panels[0].marks[0].kind, fs.x.scale, fs.title]).toEqual(['line', 'time', TITLE]);
	});

	it('TryThis: the window 17 May to 25 October says down 1 %', () => {
		const code = examples.window.replace('"2026-10-11":"2026-11-08"', '"2026-05-17":"2026-10-25"');
		expect(code).not.toBe(examples.window);
		const fs = runFigures(code).figures[0].figspec as FigSpec;
		expect(fs.title).toBe('Captures down 1 %');
		expect(fs.panels[0].marks[0].points![0]).toHaveLength(24);
	});

	it('TryThis: spring falls 94 %; without iloc[:-1] the last point is the one-day week', () => {
		expect(runSnippet(examples.numbers + '\nprint(change("2026-05-10", "2026-06-28"))')).toContain(
			'2026-05-10 → 2026-06-28: -94 %'
		);
		const code = examples.libraries.matplotlib.replace(
			'weekly = weekly.iloc[:-1]  # the last "week" is one day, 15 November\n',
			''
		);
		expect(code).not.toBe(examples.libraries.matplotlib);
		const fs = runFigures(code).figures[0].figspec as FigSpec;
		expect(fs.panels[0].marks[0].points![0].at(-1)).toEqual([Date.parse('2026-11-15'), 2]);
	});
});
