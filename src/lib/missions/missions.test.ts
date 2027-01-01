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

	it('matplotlib-words: October 1,394 captures, almost a third of the season', () => {
		const out = runSnippet(String.raw`import pandas as pd
c = pd.read_csv("captures.csv")
m = pd.to_datetime(c["caught_at"]).dt.strftime("%b").value_counts()
print(m.idxmax(), m.max(), round(m.max() / len(c), 2), sorted(m.index) == sorted(["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"]))`);
		expect(out.trim()).toBe('Oct 1394 0.31 True');
	});

	it('matplotlib-fall-and-fog: 286 birds on 14 October at 3 km, the season’s lowest; the 4 km days westerly', () => {
		const out = runSnippet(String.raw`import pandas as pd
c = pd.read_csv("captures.csv")
d = pd.to_datetime(c["caught_at"]).dt.normalize().value_counts()
print(d.idxmax().date(), d.max())
w = pd.read_csv("weather.csv", parse_dates=["date"])
w = w[w["date"].between("2026-03-15", "2026-11-15")]
low = w.nsmallest(1, "visibility_km").iloc[0]
print(low["date"].date(), low["visibility_km"], (w["visibility_km"] == 3).sum())
four = w[w["visibility_km"] == 4]
print(sorted(four["date"].dt.month.tolist()), sorted(four["wind_dir"].tolist()))`);
		expect(out.trim().split('\n')).toEqual([
			'2026-10-14 286',
			'2026-10-14 3 1',
			"[3, 4, 5] ['SW', 'W', 'W']"
		]);
	});

	it('seaborn-two-warblers: 732 birds; 53–65 mm (median 59) and 60–73 (66); 370 of 373 at 64+; all 58 at 56 or less', () => {
		const out = runSnippet(String.raw`import pandas as pd
c = pd.read_csv("captures.csv")
w = c[c["species"].isin(["CHIFF", "WILWA"])]
print(len(w), w.loc[w["wing_mm"] < 20, ["species", "wing_mm", "mass_g"]].values.tolist())
w = w[w["wing_mm"] > 20]
for sp, g in w.groupby("species"):
    print(sp, g["wing_mm"].min(), g["wing_mm"].max(), g["wing_mm"].median())
long, short = w[w["wing_mm"] >= 64], w[w["wing_mm"] <= 56]
print((long["species"] == "WILWA").sum(), len(long), (short["species"] == "CHIFF").sum(), len(short))`);
		expect(out.trim().split('\n')).toEqual([
			"732 [['WILWA', 8.2, 63.0]]",
			'CHIFF 53.0 65.0 59.0',
			'WILWA 60.0 73.0 66.0',
			'370 373 58 58'
		]);
	});

	it('seaborn-line-per-species: slopes 0.34 and 0.32 g/mm; the robins’ line about 5 g higher across the redstarts’ wings', () => {
		const out = runSnippet(String.raw`import numpy as np, pandas as pd
c = pd.read_csv("captures.csv")
p = c[c["species"].isin(["ROBIN", "REDST"]) & (c["mass_g"] < 100)]
f = {sp: np.polyfit(g["wing_mm"], g["mass_g"], 1) for sp, g in p.groupby("species")}
print(round(f["ROBIN"][0], 2), round(f["REDST"][0], 2))
r = p[p["species"] == "REDST"]["wing_mm"]
print([round(np.polyval(f["ROBIN"], x) - np.polyval(f["REDST"], x)) for x in (r.min(), r.max())])`);
		expect(out.trim().split('\n')).toEqual(['0.34 0.32', '[5, 5]']);
	});

	it('interactive-every-capture: four masses without their decimal point, the swapped willow warbler', () => {
		const out = runSnippet(String.raw`import pandas as pd
c = pd.read_csv("captures.csv")
print(c.loc[(c["wing_mm"] < 100) & (c["mass_g"] > 60) & (c["wing_mm"] > 20), ["species", "mass_g"]].sort_values("mass_g", ascending=False).values.tolist())
print(c.loc[c["wing_mm"] < 20, ["species", "wing_mm", "mass_g"]].values.tolist())
y = c.loc[c["species"] == "YEBWA", "mass_g"]
print(y[y < 60].max())`);
		expect(out.trim().split('\n')).toEqual([
			"[['ROBIN', 192.0], ['REEWA', 131.0], ['LESWH', 126.0], ['YEBWA', 63.0]]",
			"[['WILWA', 8.2, 63.0]]",
			'8.1'
		]);
	});

	it('interactive-season-by-day: 238 days; 286 on 14 October, 278 short-distance; long-distance 39 on 4 September, 39 in October–November; residents at most 8', () => {
		const out = runSnippet(String.raw`import pandas as pd
c = pd.read_csv("captures.csv").merge(pd.read_csv("species.csv"), left_on="species", right_on="code")
c["date"] = pd.to_datetime(c["caught_at"]).dt.normalize()
d = c.groupby("date").size()
print(len(d), d.idxmax().date(), d.max())
t = c.groupby(["date", "strategy"]).size().unstack(fill_value=0)
print(t.loc["2026-10-14", "short-distance"], t["long-distance"].idxmax().date(), t["long-distance"].max(), t["resident"].max())
print(t.loc[t.index.month >= 10, "long-distance"].sum())`);
		expect(out.trim().split('\n')).toEqual(['238 2026-10-14 286', '278 2026-09-04 39 8', '39']);
	});

	it('eda-nets-per-hour: N01 851 captures in 2,310 hours; N08 61.5 per 100 h in 760 h, then 37; N01 third; dune nets last', () => {
		const out = runSnippet(String.raw`import pandas as pd
c = pd.read_csv("captures.csv")
e = pd.read_csv("effort.csv")
n = c["net_id"].value_counts()
h = e.groupby("net_id")["net_hours"].sum()
r = (100 * n / h).sort_values(ascending=False)
print(n.index[0], n.iloc[0], round(h["N01"]), round(h["N08"]))
print(list(r.index[:3]), round(r.iloc[0], 1), round(r.iloc[1]))
nets = pd.read_csv("nets.csv").set_index("net_id")["habitat"]
print(nets[r.index[-3:]].unique().tolist(), nets[n.index[-3:]].unique().tolist())`);
		expect(out.trim().split('\n')).toEqual([
			'N01 851 2310 760',
			"['N08', 'N02', 'N01'] 61.5 37",
			"['dune'] ['dune']"
		]);
	});

	it('eda-last-digits: RS’s 789 wings end in 0 (336) or 5 (453); 5 the most common digit for the other four', () => {
		const out = runSnippet(String.raw`import pandas as pd
c = pd.read_csv("captures.csv")
c["digit"] = (c["wing_mm"].round() % 10).astype(int)
t = pd.crosstab(c["ringer"], c["digit"])
rs = t.loc["RS"]
print(rs.sum(), rs[rs > 0].to_dict())
others = t.drop("RS")
print(len(others), (others.idxmax(axis=1) == 5).all(), (others > 0).all().all())`);
		expect(out.trim().split('\n')).toEqual(['789 {0: 336, 5: 453}', '4 True True']);
	});

	it('story-panels-by-habitat: N01 310 in October; garden, scrub, dune peak in October (780, 429, 185); reed April–September, 323 in August; ten plotly colours for twelve nets', () => {
		const out = runSnippet(String.raw`import pandas as pd, plotly.express as px
c = pd.read_csv("captures.csv", parse_dates=["caught_at"])
nets = pd.read_csv("nets.csv")
m = c.merge(nets, on="net_id").assign(month=lambda d: d["caught_at"].dt.month).groupby(["habitat", "net_id", "month"]).size()
top = m.idxmax()
print(top[1], int(top[2]), m.max())
h = m.groupby(["habitat", "month"]).sum()
print([(k, int(h[k].idxmax()), int(h[k].max())) for k in ["garden", "scrub", "dune", "reed"]])
print(sorted(int(x) for x in m.loc["reed"].index.get_level_values("month").unique()), len(px.colors.qualitative.Plotly), nets["net_id"].nunique())`);
		expect(out.trim().split('\n')).toEqual([
			'N01 10 310',
			"[('garden', 10, 780), ('scrub', 10, 429), ('dune', 10, 185), ('reed', 8, 323)]",
			'[4, 5, 6, 7, 8, 9] 10 12'
		]);
	});

	it('story-fall-note: 286 on 14 October, about 20× the median day of 14; east wind on the 12th and 13th', () => {
		const out = runSnippet(String.raw`import pandas as pd
c = pd.read_csv("captures.csv", parse_dates=["caught_at"])
d = c.resample("D", on="caught_at").size()
print(d.idxmax().date(), d.max(), d.median(), round(d.max() / d.median()))
w = pd.read_csv("weather.csv").set_index("date")
print(w.loc[["2026-10-12", "2026-10-13"], "wind_dir"].tolist())`);
		expect(out.trim().split('\n')).toEqual(['2026-10-14 286 14.0 20', "['E', 'E']"]);
	});

	it('honest-whitethroat-bins: 265 birds; 52 at 64.5–66.5, 44 at 72.5–74.5, a dip of 17; histplot’s default ten bins of 1.9 from 59 hold the same counts; 4 mm from 56.5 one hump', () => {
		const out =
			runSnippet(String.raw`import numpy as np, pandas as pd, seaborn as sns, matplotlib.pyplot as plt
c = pd.read_csv("captures.csv")
w = c[c["species"].isin(["WHITE", "LESWH"])]["wing_mm"]
n2, _ = np.histogram(w, np.arange(58.5, 80, 2))
print(len(w), n2.tolist())
ax = sns.histplot(x=w)
bars = ax.patches
print(len(bars), round(bars[0].get_x(), 2), round(bars[0].get_width(), 2), [int(b.get_height()) for b in bars] == n2[:len(bars)].tolist())
n4, _ = np.histogram(w, np.arange(56.5, 82, 4))
print(n4.tolist())`);
		expect(out.trim().split('\n')).toEqual([
			'265 [5, 11, 30, 52, 17, 36, 40, 44, 28, 2]',
			'10 59.0 1.9 True',
			'[5, 41, 69, 76, 72, 2]'
		]);
	});

	it('honest-habitat-effort: garden 2,051 and reed 994 by count; per 100 net-hours reed 43.4, garden 35.1, scrub 31.9, dune 11.7; reed 2,289.5 h, garden 5,841', () => {
		const out = runSnippet(String.raw`import pandas as pd
c = pd.read_csv("captures.csv")
nets = pd.read_csv("nets.csv")
e = pd.read_csv("effort.csv")
n = c.merge(nets, on="net_id")["habitat"].value_counts()
h = e.merge(nets, on="net_id").groupby("habitat")["net_hours"].sum()
print(n.to_dict())
print((100 * n / h).round(1).sort_values(ascending=False).to_dict())
print(h["reed"], h["garden"])`);
		expect(out.trim().split('\n')).toEqual([
			"{'garden': 2051, 'scrub': 1060, 'reed': 994, 'dune': 394}",
			"{'reed': 43.4, 'garden': 35.1, 'scrub': 31.9, 'dune': 11.7}",
			'2289.5 5841.0'
		]);
	});
});
