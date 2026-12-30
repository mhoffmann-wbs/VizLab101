// Pins every number the lesson and content.{en,de}.md state: the matrix in both modes against pandas'
// corr, the heat map's colours and label colours against seaborn's, the pair plot, the joint fit of fat
// and the hour, and the TryThis changes in .venv.
import { describe, expect, it } from 'vitest';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import { BIRDS, COLUMNS, STRATEGIES, cellFill, corr, fatAndHour, matrix } from './matrix.ts';

const r2 = (v: number) => Math.round(v * 100) / 100;
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

describe('the matrix', () => {
	it('4,494 birds; strategies in order of first appearance', () => {
		expect(BIRDS).toHaveLength(4494);
		const seen = [...new Set(BIRDS.map((b) => b.strategy))];
		expect(seen).toEqual([...STRATEGIES]);
	});

	it('as measured: wing and mass 0.95, every other pair with wing or mass at most 0.19; fat and mass −0.07', () => {
		expect(r2(corr('wing_mm', 'mass_g'))).toBe(0.95);
		for (const a of ['wing_mm', 'mass_g'] as const)
			for (const b of ['fat', 'hour', 'day'] as const)
				expect(Math.abs(corr(a, b))).toBeLessThanOrEqual(0.195);
		expect(r2(corr('mass_g', 'hour'))).toBe(0.19);
		expect(r2(corr('fat', 'mass_g'))).toBe(-0.07);
	});

	it('against the species: wing and mass 0.54, fat and mass 0.62, hour and mass 0.16, fat and hour −0.10, hour and day 0.38', () => {
		expect(r2(corr('relative_wing', 'relative_mass'))).toBe(0.54);
		expect(r2(corr('relative_mass', 'fat'))).toBe(0.62);
		expect(r2(corr('relative_mass', 'hour'))).toBe(0.16);
		expect(r2(corr('fat', 'hour'))).toBe(-0.1);
		expect(r2(corr('hour', 'day'))).toBe(0.38);
		// −0.10 is the smallest r of the matrix.
		const rs = matrix('species').map((c) => c.r);
		expect(Math.min(...rs)).toBeCloseTo(corr('fat', 'hour'), 12);
	});

	it('the dawn edge: earliest catch before 3 h in June, after 7.5 h in November; September and October the busiest months', () => {
		const byMonth = new Map<number, { min: number; n: number }>();
		for (const b of BIRDS) {
			const m = new Date(Date.UTC(2026, 0, b.day)).getUTCMonth() + 1;
			const o = byMonth.get(m) ?? { min: Infinity, n: 0 };
			byMonth.set(m, { min: Math.min(o.min, b.hour), n: o.n + 1 });
		}
		expect(byMonth.get(6)!.min).toBeLessThan(3);
		expect(byMonth.get(11)!.min).toBeGreaterThan(7.5);
		const busiest = [...byMonth].sort((a, b) => b[1].n - a[1].n).map(([m]) => m);
		expect(busiest.slice(0, 2).sort()).toEqual([10, 9].sort());
	});

	it('the strategies: fat 2.77 / 1.69 / 1.09; hour 8.67 h short-distance, 6.60 h long-distance', () => {
		const by = (st: string, c: 'fat' | 'hour') =>
			r2(mean(BIRDS.filter((b) => b.strategy === st).map((b) => b[c])));
		expect(by('long-distance', 'fat')).toBe(2.77);
		expect(by('short-distance', 'fat')).toBe(1.69);
		expect(by('resident', 'fat')).toBe(1.09);
		expect(by('short-distance', 'hour')).toBe(8.67);
		expect(by('long-distance', 'hour')).toBe(6.6);
	});

	it('fat and the hour together: +3.83 % per class, +0.66 % per hour', () => {
		const [, fat, hour] = fatAndHour();
		expect(Math.round(fat * 10000) / 100).toBe(3.83);
		expect(Math.round(hour * 10000) / 100).toBe(0.66);
	});
});

describe.skipIf(!hasVenvPython())('against pandas and seaborn in .venv', () => {
	const head = examples.many.split('\ncorr = ')[0];

	it('every r in both modes is pandas’ corr', () => {
		const py = JSON.parse(
			runSnippet(
				`${head}\nimport json\nprint(json.dumps({m: birds[c].corr().values.tolist() for m, c in ${JSON.stringify(COLUMNS)}.items()}))`
			)
		);
		for (const mode of ['measured', 'species'] as const) {
			const cols = COLUMNS[mode];
			for (const c of matrix(mode))
				expect(c.r).toBeCloseTo(py[mode][cols.indexOf(c.y)][cols.indexOf(c.x)], 10);
		}
	});

	it('the notebook page: the heat map’s cells, colours and labels are the lesson’s; the pair plot; the fit', () => {
		const { stdout, figures } = runFigures(examples.many);
		expect(stdout).toContain('per fat class: +3.83%, per hour: +0.66%');
		expect(figures).toHaveLength(2);
		const heat = figures[0].figspec!.panels[0];
		expect(figures[0].figspec!.title ?? heat.title).toBe('Each bird against its species');
		const cells = matrix('species');
		const rect = heat.marks.find((m) => m.kind === 'rect')!;
		expect(rect.cells).toHaveLength(25);
		for (const [x, y, v] of rect.cells!) {
			const c = cells.find((k) => k.x === x && k.y === y)!;
			expect(c.r).toBeCloseTo(v, 10);
		}
		const text = heat.marks.find((m) => m.kind === 'text')!;
		for (const [x, y, label, colour] of text.texts!) {
			const c = cells.find((k) => k.x === x && k.y === y)!;
			expect(label).toBe(c.r.toFixed(2).replace('-0.00', '0.00'));
			expect(colour).toBe(c.text);
		}
		// 0.54 is dark enough for white, as the text says of "the dark cells".
		expect(cells.find((c) => c.x === 'relative_mass' && c.y === 'relative_wing')!.text).toBe(
			'#ffffff'
		);
		// Each cell's fill, as seaborn draws it.
		const fills = JSON.parse(
			runSnippet(
				`${examples.many}\nimport json\nfrom matplotlib.colors import to_hex\nprint(json.dumps([to_hex(c) for c in ax.collections[0].get_facecolors()]))`
			)
				.trim()
				.split('\n')
				.at(-1)!
		) as string[];
		expect(fills).toEqual(cells.map((c) => c.fill));

		// The pair plot: corner, so 3 scatter plots below the diagonal; each diagonal panel is an empty
		// Axes with a twin of its own that holds the filled density curves, one per strategy.
		const pair = figures[1].figspec!;
		expect(pair.legend?.title).toBe('strategy');
		expect(pair.legend?.entries).toEqual([...STRATEGIES]);
		const kinds = pair.panels.map((p) => p.marks.map((m) => `${m.kind} ${m.n}`).join());
		expect(kinds.filter((k) => k === 'point 4494')).toHaveLength(3);
		expect(kinds.filter((k) => k === 'area 3')).toHaveLength(3);
		expect(kinds.filter((k) => k === '')).toHaveLength(3);
	});

	it('the TryThis changes: as measured 0.95 and −0.07; without vmin/vmax −0.10 is the darkest red; capture_id and day 0.94', () => {
		const measured = runSnippet(
			`${head}\nprint(birds[["wing_mm", "mass_g", "fat", "hour", "day"]].corr().round(2).to_string())`
		);
		expect(measured).toMatch(/wing_mm\s+1\.00\s+0\.95/);
		expect(measured).toMatch(/fat\s+-0\.07\s+-0\.07\s+1\.00/);

		const loose = JSON.parse(
			runSnippet(
				`${examples.many.replace('vmin=-1, vmax=1, ', '')}\nimport json\nfrom matplotlib.colors import to_hex\nm = ax.collections[0]\nprint(json.dumps([m.norm.vmin, m.norm.vmax, to_hex(m.get_facecolors()[13])]))`
			)
				.trim()
				.split('\n')
				.at(-1)!
		) as [number, number, string];
		// Cell 13 is fat × hour (row 2, column 3): r −0.10, now the low end of RdBu.
		expect(loose[0]).toBeCloseTo(corr('fat', 'hour'), 10);
		expect(loose[1]).toBe(1);
		expect(loose[2]).toBe(cellFill(-1));

		const all = runSnippet(
			`${examples.many}\nprint(captures.corr(numeric_only=True).round(2).to_string())`
		);
		expect(all).toMatch(/capture_id\s+1\.00/);
		expect(all).toMatch(/recapture\s/);
		expect(all).toMatch(/day\s+0\.94\s/);
	});
});
