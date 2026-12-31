// Every mission is playable: each goal's solution in every library it accepts draws one figure that
// reaches that goal (and no other), the start code doesn't reach every goal, and the texts exist in
// both languages. The reference is the solution in the mission's own library, as on the page.
import { beforeAll, describe, expect, it } from 'vitest';
import { langs } from '#lib/i18n/langs.ts';
import { chapters } from '#lib/modules/chapters.ts';
import type { FigSpec } from '#lib/python/figspec.ts';
import { hasVenvPython, runCells, runSnippet, type CellJob } from '#lib/python/testing.ts';
import { accepted, reachedGoals, referenceCode, startCode, type Expected } from './check.ts';
import { figspecsOf } from './figures.ts';
import { missions } from './index.ts';

describe('mission definitions', () => {
	it('have unique ids, known chapters, unique goal ids and a solution in their own library', () => {
		expect(new Set(missions.map((m) => m.id)).size).toBe(missions.length);
		for (const m of missions) {
			expect(
				chapters.some((c) => c.id === m.chapter),
				m.id
			).toBe(true);
			expect(m.id.startsWith(`${m.chapter}-`), m.id).toBe(true);
			expect(m.goals.length, m.id).toBeGreaterThan(0);
			expect(new Set(m.goals.map((g) => g.id)).size, m.id).toBe(m.goals.length);
			expect(m.hints.length, m.id).toBeGreaterThan(0);
			for (const g of m.goals)
				expect(g.solutions[m.library], `${m.id}/${g.id}: a ${m.library} solution`).toBeTruthy();
		}
	});

	it('have every text in every language', () => {
		for (const m of missions) {
			const texts = [m.title, m.story, m.success, ...m.hints, ...m.goals.map((g) => g.label)];
			for (const text of texts) for (const l of langs) expect(text[l]?.trim(), m.id).toBeTruthy();
		}
	});
});

describe.skipIf(!hasVenvPython())('missions in .venv', () => {
	// Vega draws time axes in the viewer's time zone; pandas and the figspecs use UTC.
	process.env.TZ = 'UTC';
	// One Python process for everything: each solution in each library in a fresh namespace, then the
	// start code as the page runs it.
	type Plan = { refs: Record<string, Record<string, number>>; start: number };
	const plans = new Map<string, Plan>();
	let figures: (FigSpec | null)[][] = [];
	let errors: (string | null)[] = [];

	beforeAll(async () => {
		const jobs: CellJob[] = [];
		const add = (job: CellJob) => jobs.push({ ...job, fresh: true, figures: true }) - 1;
		for (const m of missions) {
			const refs: Plan['refs'] = {};
			for (const g of m.goals)
				refs[g.id] = Object.fromEntries(
					accepted(g).map((lib) => [
						lib,
						add({ code: referenceCode(m, g, lib), scope: `ref:${m.id}:${g.id}:${lib}` })
					])
				);
			plans.set(m.id, { refs, start: add({ code: startCode(m), scope: m.id, display: true }) });
		}
		const out = runCells(jobs);
		errors = out.map((o) => (o.ok ? null : o.error));
		figures = await Promise.all(out.map((o) => (o.ok ? figspecsOf(o.figures ?? []) : [])));
	}, 180_000);

	it.each(missions.map((m) => ({ id: m.id, m })))('$id', ({ m }) => {
		const plan = plans.get(m.id)!;
		const figureOf = (i: number, what: string) => {
			expect(errors[i], what).toBeNull();
			expect(figures[i], `${what}: one figure`).toHaveLength(1);
			expect(figures[i][0], `${what}: its figspec`).toBeTruthy();
			return figures[i][0]!;
		};
		const expected: Expected = {};
		for (const g of m.goals)
			expected[g.id] = figureOf(plan.refs[g.id][m.library], `${g.id} (${m.library})`);
		// Each solution, in every library the goal accepts, reaches its goal and no other.
		for (const g of m.goals)
			for (const lib of accepted(g)) {
				const fs = figureOf(plan.refs[g.id][lib], `${g.id} (${lib})`);
				expect(reachedGoals(m.goals, [fs], expected), `${g.id} in ${lib}`).toEqual([g.id]);
			}
		// The start code leaves goals open.
		expect(errors[plan.start], 'start code').toBeNull();
		const reached = reachedGoals(m.goals, figures[plan.start], expected);
		expect(reached.length, 'start code').toBeLessThan(m.goals.length);
	});
});

describe.skipIf(!hasVenvPython())('mission claims', () => {
	it('choosing-first-years: 3,102 first-years, 1,397 adults; both wing medians 72 mm; 25 species', () => {
		const out = runSnippet(String.raw`import pandas as pd
c = pd.read_csv("captures.csv")
print(c["age"].value_counts().to_dict())
print(c.groupby("age")["wing_mm"].median().to_dict())
print(c["species"].nunique())`);
		expect(out.trim().split('\n')).toEqual([
			"{'first-year': 3102, 'adult': 1397}",
			"{'adult': 72.0, 'first-year': 72.0}",
			'25'
		]);
	});

	it('why-look-quartet: same means and variances, r 0.82, the line birds = 3 + 0.5 × wind in every net', () => {
		const out = runSnippet(String.raw`import numpy as np, pandas as pd
q = pd.read_csv("quartet.csv")
for net, d in q.groupby("net"):
    slope, intercept = np.polyfit(d["wind_kn"], d["birds"], 1)
    print(net, round(d["wind_kn"].mean(), 2), round(d["birds"].mean(), 2), round(d["wind_kn"].var(), 2), round(d["birds"].var(), 1), round(d["wind_kn"].corr(d["birds"]), 2), round(intercept, 2), round(slope, 2))
d = q[q["net"] == "D"]
print(d["wind_kn"].value_counts().to_dict())`);
		expect(out.trim().split('\n')).toEqual([
			'A 9.0 7.5 11.0 4.1 0.82 3.0 0.5',
			'B 9.0 7.5 11.0 4.1 0.82 3.0 0.5',
			'C 9.0 7.5 11.0 4.1 0.82 3.0 0.5',
			'D 9.0 7.5 11.0 4.1 0.82 3.0 0.5',
			'{8: 10, 19: 1}'
		]);
	});

	it('why-look-wings: median 72, mean 78; two heaps; the comb at every fifth millimetre; 8.2 mm outside the bins', () => {
		const out = runSnippet(String.raw`import numpy as np, pandas as pd
w = pd.read_csv("captures.csv")["wing_mm"]
print(w.median(), round(w.mean()), w.min(), w.max())
print(((w >= 100) & (w < 110)).sum(), ((w >= 45) & (w < 100)).sum(), (w >= 110).sum())
n = w.round().value_counts()
print(all(n[m] > n[m - 1] and n[m] > n[m + 1] for m in range(65, 90, 5)))
print((w < 44.5).sum())`);
		expect(out.trim().split('\n')).toEqual(['72.0 78 8.2 153.0', '12 3701 785', 'True', '1']);
	});

	it('choosing-wing-and-mass: 537 robins and 81 redstarts; at the same wing a robin is heavier', () => {
		const out = runSnippet(String.raw`import pandas as pd
c = pd.read_csv("captures.csv")
pair = c[c["species"].isin(["ROBIN", "REDST"]) & (c["mass_g"] < 100)]
print(pair["species"].value_counts().to_dict())
same = pair[pair["wing_mm"].between(74, 80)]
m = same.groupby("species")["mass_g"].median()
print(m["ROBIN"] > m["REDST"] + 3)`);
		expect(out.trim().split('\n')).toEqual(["{'ROBIN': 537, 'REDST': 81}", 'True']);
	});

	it('perception-fat-bars: robins from 17.1 g (fat 0) to 20.2 g (fat 4), 18 % more; 7 birds above', () => {
		const out = runSnippet(String.raw`import pandas as pd
c = pd.read_csv("captures.csv")
r = c[(c["species"] == "ROBIN") & (c["mass_g"] < 100)]
means = r[r["fat"] < 5].groupby("fat")["mass_g"].mean()
print(round(means[0], 1), round(means[4], 1), round(100 * (means[4] / means[0] - 1)), means.is_monotonic_increasing)
print((r["fat"] >= 5).sum(), c.loc[c["species"] == "ROBIN", "mass_g"].max())`);
		expect(out.trim().split('\n')).toEqual(['17.1 20.2 18 True', '7 192.0']);
	});

	it('perception-pie-to-bars: 2,624 short-distance, 1,523 long-distance, 352 residents', () => {
		const out = runSnippet(String.raw`import pandas as pd
c = pd.read_csv("captures.csv").merge(pd.read_csv("species.csv"), left_on="species", right_on="code")
print(c["strategy"].value_counts().to_dict())`);
		expect(out.trim()).toBe("{'short-distance': 2624, 'long-distance': 1523, 'resident': 352}");
	});

	it('colour-net-calendar: 108 cells; October brightest in all but the reed nets, which are open April–September', () => {
		const out = runSnippet(String.raw`import pandas as pd
c = pd.read_csv("captures.csv")
c["month"] = pd.to_datetime(c["caught_at"]).dt.month
g = pd.crosstab(c["net_id"], c["month"])
net, month = g.stack().idxmax()
print(g.size, net, int(month))
print(sorted(g.index[g.idxmax(axis=1) != 10]))
nets = pd.read_csv("nets.csv")
print(sorted(nets.loc[nets["habitat"] == "reed", "net_id"]))
e = pd.read_csv("effort.csv")
reed = e[e["net_id"].isin(["N07", "N08", "N09"])]
print(sorted(pd.to_datetime(reed["date"]).dt.month.unique().tolist()))
print(sorted(g.loc[["N07", "N08", "N09"]].idxmax(axis=1)), g.loc[:, [6, 7]].max().max() < g.loc[:, 10].max() / 4)`);
		expect(out.trim().split('\n')).toEqual([
			'108 N01 10',
			"['N07', 'N08', 'N09']",
			"['N07', 'N08', 'N09']",
			'[4, 5, 6, 7, 8, 9]',
			'[8, 8, 9] True'
		]);
	});

	it('colour-okabe-ito: long-distance peaks in May and August, short-distance in April and October', () => {
		const out = runSnippet(String.raw`import pandas as pd
c = pd.read_csv("captures.csv").merge(pd.read_csv("species.csv"), left_on="species", right_on="code")
c["month"] = pd.to_datetime(c["caught_at"]).dt.month
t = pd.crosstab(c["month"], c["strategy"])
for s in ["long-distance", "short-distance"]:
    x = t[s]
    print(s, [m for m in x.index if x[m] > x.get(m - 1, 0) and x[m] > x.get(m + 1, 0)])
print(t["resident"].max())`);
		expect(out.trim().split('\n')).toEqual([
			'long-distance [5, 8]',
			'short-distance [4, 10]',
			'82'
		]);
	});

	it('grammar-far-and-long: one at 0 km, nine at 1–2 km; two thirds in the left fifth; the groups', () => {
		const out = runSnippet(String.raw`import pandas as pd
r = pd.read_csv("recoveries.csv")
print(len(r), (r["distance_km"] == 0).sum())
r = r[r["distance_km"] > 0]
d = r["distance_km"]
print(len(r), d.between(1, 2).sum(), round((d < d.max() / 5).mean(), 2))
print(d[(d > 2) & (d < 1000)].agg(["min", "max"]).tolist(), d[(d > 1000) & (d < 4000)].agg(["min", "max"]).tolist(), d[d > 4000].min())
far = r[(d > 1000) & (d < 4000)]
print(sorted(far["lat"].round().astype(int).unique().tolist())[:2], far.loc[far["lat"] > 59, "distance_km"].tolist())`);
		expect(out.trim().split('\n')).toEqual([
			'60 1',
			'59 9 0.68',
			'[223, 842] [1260, 2965] 4776',
			'[31, 36] [1260]'
		]);
	});

	it('grammar-goldcrest-layers: 5.44 g at fat 0 to 6.54 g at fat 4; four birds at fat 5', () => {
		const out = runSnippet(String.raw`import pandas as pd
c = pd.read_csv("captures.csv")
g = c[c["species"] == "GOLDC"]
m = g.groupby("fat")["mass_g"].agg(["mean", "size"])
print(round(m.loc[0, "mean"], 2), round(m.loc[4, "mean"], 2), m.loc[5, "size"])
print((g.groupby("fat")["mass_g"].agg(lambda x: x.max() - x.min()).loc[0:4] > 1).all())`);
		expect(out.trim().split('\n')).toEqual(['5.44 6.54 4', 'True']);
	});
});
