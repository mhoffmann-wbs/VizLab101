// Pins what content.{en,de}.md says about the quartet (the shared numbers, what leaving a morning out
// does, B's curve) against summary.ts and against pandas / numpy / seaborn in .venv.
import { describe, expect, it } from 'vitest';
import { datasetCsv } from '#lib/data/index.ts';
import type { FigSpec } from '#lib/python/figspec.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import { MORNINGS, NETS, summarise, type Net } from './summary.ts';

const net = (n: Net) => MORNINGS.filter((m) => m.net === n);
const round = (v: number | null, d = 2) => (v === null ? null : Math.round(v * 10 ** d) / 10 ** d);

describe('the shared numbers', () => {
	it.each(NETS)('net %s: means 9.00 / 7.50, sd 3.32 / 2.03, r 0.82, y = 3.00 + 0.500·x', (n) => {
		const s = summarise(net(n));
		expect(s.n).toBe(11);
		expect(round(s.meanX)).toBe(9);
		expect(round(s.sdX)).toBe(3.32);
		expect(round(s.meanY)).toBe(7.5);
		expect(round(s.sdY)).toBe(2.03);
		expect(round(s.r)).toBe(0.82);
		expect(round(s.intercept)).toBe(3);
		expect(round(s.slope, 3)).toBe(0.5);
	});

	it('quartet.csv has 44 rows in long form', () => {
		const csv = datasetCsv()['quartet.csv'].trim().split('\n');
		expect(csv[0]).toBe('net,morning,wind_kn,birds');
		expect(csv).toHaveLength(45);
	});
});

describe('leaving mornings out (TryThis)', () => {
	it('C without 13 kn / 12.74: r = 1.00, y = 4.01 + 0.345·x', () => {
		const s = summarise(net('C').filter((m) => !(m.x === 13 && m.y === 12.74)));
		expect(round(s.r)).toBe(1);
		expect(round(s.intercept)).toBe(4.01);
		expect(round(s.slope, 3)).toBe(0.345);
	});

	it('D without the 19 kn morning: wind constant, no r, no line', () => {
		const s = summarise(net('D').filter((m) => m.x !== 19));
		expect(s.sdX).toBe(0);
		expect(s.r).toBeNull();
		expect(s.slope).toBeNull();
	});

	it('A: no morning moves r by more than 0.07; the 13 kn one (7.58) most, up to 0.89', () => {
		const all = summarise(net('A')).r!;
		const drops = net('A').map((m) => ({
			x: m.x,
			r: summarise(net('A').filter((o) => o !== m)).r!
		}));
		for (const d of drops) expect(Math.abs(d.r - all)).toBeLessThan(0.07);
		const worst = drops.reduce((a, b) => (Math.abs(b.r - all) > Math.abs(a.r - all) ? b : a));
		expect(worst.x).toBe(13);
		expect(net('A').find((m) => m.x === 13)!.y).toBe(7.58);
		expect(round(worst.r)).toBe(0.89);
	});
});

describe.skipIf(!hasVenvPython())('the code, run in .venv', () => {
	it('pandas prints the same numbers for every net; seaborn draws four panels A–D', () => {
		const { stdout, figures } = runFigures(examples.quartet);
		for (const n of NETS)
			expect(stdout).toMatch(new RegExp(`^${n}\\s+9\\.0\\s+3\\.32\\s+7\\.5\\s+2\\.03$`, 'm'));
		for (const n of NETS) expect(stdout).toMatch(new RegExp(`^${n}\\s+0\\.82$`, 'm'));
		const fs = figures[0].figspec as FigSpec;
		expect(fs.panels.map((p) => p.title)).toEqual(NETS.map((n) => `net = ${n}`));
		for (const p of fs.panels) {
			expect(p.marks.find((m) => m.kind === 'point')?.n).toBe(11);
			expect(p.marks.find((m) => m.kind === 'line')?.n).toBe(1);
		}
	});

	it('summary.ts agrees with pandas (corr, std) and np.polyfit, also with mornings left out', () => {
		const out = runSnippet(String.raw`import pandas as pd, numpy as np, json
q = pd.read_csv("quartet.csv")
res = {}
for n, g in q.groupby("net"):
    for drop in [None, *g.index]:
        h = g if drop is None else g.drop(drop)
        b, a = np.polyfit(h.wind_kn, h.birds, 1) if h.wind_kn.std() > 0 else (None, None)
        r = h.wind_kn.corr(h.birds)
        res[f"{n}{'' if drop is None else int(g.loc[drop, 'morning']) - 1}"] = [
            h.wind_kn.mean(), h.wind_kn.std(), h.birds.mean(), h.birds.std(),
            None if np.isnan(r) else r, b, a]
print(json.dumps(res))`);
		const py = JSON.parse(out) as Record<string, (number | null)[]>;
		for (const n of NETS)
			for (const drop of [null, ...net(n).map((m) => m.i)]) {
				const s = summarise(net(n).filter((m) => m.i !== drop));
				const want = py[`${n}${drop ?? ''}`];
				const got = [s.meanX, s.sdX, s.meanY, s.sdY, s.r, s.slope, s.intercept];
				got.forEach((g, i) => {
					if (want[i] === null) expect(g, `${n}${drop} ${i}`).toBeNull();
					else expect(g, `${n}${drop} ${i}`).toBeCloseTo(want[i]!, 9);
				});
			}
	});

	it('TryThis: order=2 fits B through every point (max residual below 0.01)', () => {
		const out = runSnippet(String.raw`import pandas as pd, numpy as np
b = pd.read_csv("quartet.csv").query("net == 'B'")
p = np.polyfit(b.wind_kn, b.birds, 2)
print(round(-p[1] / (2 * p[0]), 1), np.abs(np.polyval(p, b.wind_kn) - b.birds).max() < 0.01)`);
		// The vertex ("up to about 11 knots") and the fit.
		expect(out.trim()).toBe('11.0 True');
		const fs = runFigures(examples.quartet.replace('ci=None', 'ci=None, order=2')).figures[0]
			.figspec as FigSpec;
		expect(fs.panels).toHaveLength(4);
	});
});
