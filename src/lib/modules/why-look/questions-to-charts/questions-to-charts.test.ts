// Pins every fact the candidates' `answers` and content.{en,de}.md state (through the grammar engine's
// render, the numbers the lesson draws), that each question has one right chart of its kind, and that
// the four library snippets are what the engine writes for `answerSpec`, run in .venv.
import { describe, expect, it } from 'vitest';
import type { TopLevelSpec } from 'vega-lite';
import { EFFORT_LEADER, SEASON } from '#lib/data/skerryholm.ts';
import { codegen, LIBRARIES } from '#lib/gg/codegen/index.ts';
import { render } from '#lib/gg/render.ts';
import { validate } from '#lib/gg/spec.ts';
import { vegaFigure } from '#lib/gg/vega.ts';
import type { FigSpec } from '#lib/python/figspec.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import { mean } from '#lib/viz/stats.ts';
import examples from './examples.ts';
import { CHARTS, KINDS, QUESTIONS, answerSpec } from './questions.ts';

const panel = (k: keyof typeof CHARTS) => render(CHARTS[k].spec).panels[0];
const bars = (k: keyof typeof CHARTS) =>
	Object.fromEntries(panel(k).bars.map((b) => [b.x as string, b.y1]));
const r1 = (v: number) => Math.round(v * 10) / 10;
const DAY = 86_400_000;
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

describe('the questions', () => {
	it('one question per kind, three valid candidates each, all distinct', () => {
		expect(QUESTIONS.map((q) => q.kind)).toEqual([...KINDS]);
		for (const q of QUESTIONS) {
			expect(q.candidates).toHaveLength(3);
			expect(new Set(q.candidates).size).toBe(3);
			expect(q.right).toBeGreaterThanOrEqual(0);
			expect(q.right).toBeLessThan(3);
			for (const c of q.candidates) expect(validate(c.spec)).toEqual([]);
		}
	});

	it('every answer text starts with the question it is the right chart for', () => {
		for (const q of QUESTIONS)
			for (const lang of ['en', 'de'] as const)
				expect(q.candidates[q.right].answers[lang].startsWith(q.question[lang])).toBe(true);
	});
});

describe('the facts the answers state', () => {
	it('captures per net: N01 most, 851', () => {
		const b = bars('capturesPerNet');
		expect(b.N01).toBe(851);
		expect(Math.max(...Object.values(b))).toBe(851);
	});

	it('net-hours per net: N01 most, 2,310; per net-hour another net leads', () => {
		const b = bars('hoursPerNet');
		expect(b.N01).toBe(2310);
		expect(Math.max(...Object.values(b))).toBe(2310);
		expect(EFFORT_LEADER).not.toBe('N01');
	});

	it('the heat map: one cell per net and ringer with captures', () => {
		expect(panel('netByRinger').cells.length).toBeGreaterThan(12);
	});

	it('wings: chiffchaffs 53–65, blackcaps 69–80, none from 66 to 68; means 58.7 and 74.3', () => {
		const filled = panel('wingHistogram')
			.bars.filter((b) => b.y1 > 0)
			.map((b) => (b.x as [number, number])[0]);
		expect(Math.min(...filled)).toBe(53);
		expect(Math.max(...filled)).toBe(80);
		expect(filled.filter((x) => x >= 66 && x < 69)).toEqual([]);
		expect(filled.filter((x) => x < 66).at(-1)).toBe(65);
		expect(filled.find((x) => x >= 69)).toBe(69);
		const m = bars('wingMean');
		expect([r1(m.CHIFF), r1(m.BLACA)]).toEqual([58.7, 74.3]);
	});

	it('the two species: blackcaps up and to the right', () => {
		const pts = panel('wingMassTwo').points;
		const by = (g: string, k: 'x' | 'y') => mean(pts.filter((p) => p.group === g).map((p) => p[k]));
		expect(by('BLACA', 'x')).toBeGreaterThan(by('CHIFF', 'x'));
		expect(by('BLACA', 'y')).toBeGreaterThan(by('CHIFF', 'y'));
	});

	it('wing and mass of every bird: r = 0.94', () => {
		const pts = panel('wingMass').points;
		const mx = mean(pts.map((p) => p.x));
		const my = mean(pts.map((p) => p.y));
		let sxy = 0;
		let sxx = 0;
		let syy = 0;
		for (const p of pts) {
			sxy += (p.x - mx) * (p.y - my);
			sxx += (p.x - mx) ** 2;
			syy += (p.y - my) ** 2;
		}
		expect(Math.round((100 * sxy) / Math.sqrt(sxx * syy)) / 100).toBe(0.94);
	});

	it('ringers: more first-years than adults for everyone but JM', () => {
		const p = panel('ringerAge');
		const n = (ringer: string, age: string) => {
			const b = p.bars.find((x) => x.x === ringer && x.group === age)!;
			return b.y1 - b.y0;
		};
		const ringers = [...new Set(p.bars.map((b) => b.x as string))];
		const moreAdults = ringers.filter((r) => n(r, 'adult') > n(r, 'first-year'));
		expect(moreAdults).toEqual(['JM']);
	});

	it('effort per day: highest May–August, lowest October/November; busiest day 5 August, 81', () => {
		const pts = panel('hoursPerDay').series[0].points;
		const byMonth = new Map<number, number[]>();
		for (const p of pts) {
			const m = new Date(p.x).getUTCMonth() + 1;
			byMonth.set(m, [...(byMonth.get(m) ?? []), p.y]);
		}
		const means = [...byMonth].map(([m, ys]) => [m, mean(ys)] as const);
		const ranked = [...means].sort((a, b) => b[1] - a[1]).map(([m]) => m);
		expect(ranked.slice(0, 4).sort((a, b) => a - b)).toEqual([5, 6, 7, 8]);
		expect(ranked.slice(-2).sort((a, b) => a - b)).toEqual([10, 11]);
		const top = pts.reduce((a, b) => (b.y > a.y ? b : a));
		expect([iso(top.x), top.y]).toEqual(['2026-08-05', 81]);
	});

	it('TryThis: the season runs 15 March to 15 November, 246 days, 6 without any open net', () => {
		const pts = panel('hoursPerDay').series[0].points;
		expect(iso(pts[0].x)).toBe(SEASON.from);
		expect(iso(pts.at(-1)!.x)).toBe(SEASON.to);
		const days = (Date.parse(SEASON.to) - Date.parse(SEASON.from)) / DAY + 1;
		expect(days).toBe(246);
		expect(days - pts.length).toBe(6);
	});
});

describe('the code', () => {
	it.each(LIBRARIES)('%s: the snippet is what the grammar engine writes for answerSpec', (lib) => {
		const g = codegen(answerSpec, lib);
		expect(g.ok && g.code).toBe(examples.libraries[lib]);
	});
});

describe.skipIf(!hasVenvPython())('the code, run in .venv', () => {
	it.each(['matplotlib', 'seaborn', 'plotly'] as const)(
		'%s draws one line of 240 days, titled "Net-hours per day"',
		(lib) => {
			const fs = runFigures(examples.libraries[lib]).figures[0].figspec as FigSpec;
			expect(fs.title).toBe('Net-hours per day');
			const line = fs.panels[0].marks.find((m) => m.kind === 'line')!;
			expect(line.lengths).toEqual([240]);
		}
	);

	it('Altair draws one line of 240 days (Vega)', async () => {
		const f = runFigures(examples.libraries.altair).figures[0] as {
			spec: string;
			figspec: FigSpec;
		};
		expect(f.figspec.title).toBe('Net-hours per day');
		const v = await vegaFigure(JSON.parse(f.spec) as TopLevelSpec);
		expect(v.panels[0].marks.find((m) => m.kind === 'line')!.lengths).toEqual([240]);
	});

	it('pandas agrees on the busiest day', () => {
		const out = runSnippet(String.raw`import pandas as pd
d = pd.read_csv("effort.csv").groupby("date")["net_hours"].sum()
print(d.idxmax(), d.max())`);
		expect(out.trim()).toBe('2026-08-05 81.0');
	});
});
