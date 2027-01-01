// Every case is playable: the broken chart trips the detector of each of its faults that has one and of
// no other fault, and isn't a fix; each solution, in every library the fix accepts, draws one figure
// that treat() calls fixed. Every fault of the list occurs in some case, every text exists in both
// languages, and every number a story or success text claims is pinned against pandas.
import { beforeAll, describe, expect, it } from 'vitest';
import { langs } from '#lib/i18n/langs.ts';
import { getModule } from '#lib/modules/registry.ts';
import { accepted } from '#lib/missions/check.ts';
import { figspecsOf } from '#lib/missions/figures.ts';
import type { FigSpec } from '#lib/python/figspec.ts';
import { hasVenvPython, runCells, runSnippet, type CellJob } from '#lib/python/testing.ts';
import { cases } from './cases.ts';
import { brokenCode, diagnose, fixCode, treat } from './check.ts';
import { detected, FAULT_IDS, FAULTS } from './faults.ts';
import { JET, lightness } from '#lib/viz/palettes.ts';

describe('case definitions', () => {
	it('unique ids, faults from the list, a solution in their own library, hints', () => {
		expect(new Set(cases.map((c) => c.id)).size).toBe(cases.length);
		for (const c of cases) {
			expect(c.faults.length, c.id).toBeGreaterThan(0);
			for (const f of c.faults) expect(FAULT_IDS, c.id).toContain(f);
			expect(c.fix.solutions[c.library], c.id).toBeTruthy();
			expect(c.hints.length, c.id).toBeGreaterThan(0);
		}
	});

	it('every fault occurs in some case and links a module that exists', () => {
		for (const f of FAULTS) {
			expect(
				cases.some((c) => c.faults.includes(f.id)),
				f.id
			).toBe(true);
			const [chapter, slug] = f.module.split('/');
			expect(getModule(chapter, slug), f.module).toBeTruthy();
		}
	});

	it('every text in every language', () => {
		for (const c of cases) {
			const texts = [c.title, c.story, c.success, c.fix.label, ...c.hints];
			for (const text of texts) for (const l of langs) expect(text[l]?.trim(), c.id).toBeTruthy();
		}
		for (const f of FAULTS)
			for (const l of langs)
				expect(
					[f.name[l], f.why[l]].every((t) => t.trim()),
					f.id
				).toBe(true);
	});

	it('the diagnosis: found, missed and wrong ticks', () => {
		const c = cases.find((x) => x.id === 'habitat-bars')!;
		expect(diagnose(c, ['truncated-axis', 'unsorted'])).toMatchObject({ complete: true });
		expect(diagnose(c, ['truncated-axis', 'pie'])).toEqual({
			found: ['truncated-axis'],
			missed: ['unsorted'],
			wrong: ['pie'],
			complete: false
		});
	});
});

describe.skipIf(!hasVenvPython())('cases in .venv', () => {
	// Vega draws time axes in the viewer's time zone; pandas and the figspecs use UTC.
	process.env.TZ = 'UTC';
	type Plan = { broken: number; fixes: Record<string, number> };
	const plans = new Map<string, Plan>();
	let figures: (FigSpec | null)[][] = [];
	let errors: (string | null)[] = [];

	beforeAll(async () => {
		const jobs: CellJob[] = [];
		const add = (job: CellJob) => jobs.push({ ...job, fresh: true, figures: true }) - 1;
		for (const c of cases)
			plans.set(c.id, {
				broken: add({ code: brokenCode(c), scope: `broken:${c.id}` }),
				fixes: Object.fromEntries(
					accepted(c.fix).map((lib) => [
						lib,
						add({ code: fixCode(c, lib), scope: `fix:${c.id}:${lib}` })
					])
				)
			});
		const out = runCells(jobs);
		errors = out.map((o) => (o.ok ? null : o.error));
		figures = await Promise.all(out.map((o) => (o.ok ? figspecsOf(o.figures ?? []) : [])));
	}, 180_000);

	it.each(cases.map((c) => ({ id: c.id, c })))('$id', ({ c }) => {
		const plan = plans.get(c.id)!;
		const figureOf = (i: number, what: string) => {
			expect(errors[i], what).toBeNull();
			expect(figures[i], `${what}: one figure`).toHaveLength(1);
			expect(figures[i][0], `${what}: its figspec`).toBeTruthy();
			return figures[i][0]!;
		};
		const reference = figureOf(plan.fixes[c.library], `fix (${c.library})`);
		expect(detected(reference), 'the reference has no fault').toEqual([]);
		// The broken chart: exactly its faults that have a detector, and no fix.
		const broken = figureOf(plan.broken, 'broken');
		const detectable = FAULTS.filter((f) => f.detect && c.faults.includes(f.id)).map((f) => f.id);
		expect(detected(broken), 'broken: its faults').toEqual(detectable);
		expect(treat(c, [broken], reference).kind, 'broken is no fix').not.toBe('fixed');
		// Each solution is a fix.
		for (const lib of accepted(c.fix)) {
			const fs = figureOf(plan.fixes[lib], `fix (${lib})`);
			expect(treat(c, [fs], reference), `fix in ${lib}`).toEqual({ kind: 'fixed' });
		}
	});
});

describe.skipIf(!hasVenvPython())('the numbers the cases claim', () => {
	const run = (c: string, code: string) =>
		runSnippet(`${cases.find((x) => x.id === c)!.setup}\n${code}`)
			.trim()
			.split('\n');

	it('habitat-bars: 2,051 / 394 = 5.2; above 350: 1,701 / 44 = 39; scrub 1,060, reed 994', () => {
		expect(
			run(
				'habitat-bars',
				`c = birds["habitat"].value_counts()
print(c.to_dict())
print(round(c["garden"] / c["dune"], 1), c["garden"] - 350, c["dune"] - 350, round((c["garden"] - 350) / (c["dune"] - 350)))`
			)
		).toEqual(["{'garden': 2051, 'scrub': 1060, 'reed': 994, 'dune': 394}", '5.2 1701 44 39']);
	});

	it('season-twin: July 15.3 °C, October 1,394, June 94 at 12.4 °C, October 11.3 °C, r = 0.25', () => {
		expect(
			run(
				'season-twin',
				`print(monthly["temp_c"].idxmax(), round(monthly["temp_c"].max(), 1))
c = monthly["captures"].astype(int)
print(c.idxmax(), c.max(), c.idxmin(), c.min())
print(round(monthly["temp_c"][6], 1), round(monthly["temp_c"][10], 1), round(c.corr(monthly["temp_c"]), 2))`
			)
		).toEqual(['7 15.3', '10 1394 6 94', '12.4 11.3 0.25']);
	});

	it('hours-jet: October 7–8 o’clock 331 birds, the busiest cell; 7 o’clock 712 over the season; from 3', () => {
		expect(
			run(
				'hours-jet',
				`print(grid.stack().idxmax(), grid.stack().max())
print(grid.sum(axis=1).idxmax(), grid.sum(axis=1).max(), grid.sum(axis=1).to_dict())`
			)
		).toEqual([
			"('07', 'Oct') 331",
			"07 712 {'02': 8, '03': 212, '04': 456, '05': 569, '06': 664, '07': 712, '08': 572, '09': 429, '10': 317, '11': 191, '12': 148, '13': 96, '14': 80, '15': 34, '16': 11}"
		]);
	});

	it('best-net-pie: N01 851 in 2,310 h, third per 100 h; N08 61.5 in 760 h; wedges 19 % to 3 %', () => {
		expect(
			run(
				'best-net-pie',
				`hours = effort.groupby("net_id")["net_hours"].sum()
counts = captures["net_id"].value_counts()
rate = (100 * counts / hours).sort_values(ascending=False)
print(counts["N01"], round(hours["N01"]), list(rate.index).index("N01") + 1)
print(rate.index[0], round(rate.iloc[0], 1), round(hours["N08"]))
share = counts / counts.sum()
print(round(100 * share.max()), round(100 * share.min()))`
			)
		).toEqual(['851 2310 3', 'N08 61.5 760', '19 3']);
	});

	it('wing-mass-blob: 4,499 captures of 25 species; seaborn’s default palette repeats after 10', () => {
		expect(
			run(
				'wing-mass-blob',
				`import seaborn as sns
print(len(captures), captures["species"].nunique(), len(sns.color_palette()))`
			)
		).toEqual(['4499 25 10']);
	});

	it('fall-headline: 655 → 25 (−96 %); 11 on 5 July; spring 163 → 9', () => {
		expect(
			run(
				'fall-headline',
				`w = weekly
print(len(w), w["2026-10-11"], w["2026-11-08"], round(100 * (w["2026-11-08"] / w["2026-10-11"] - 1)))
print(w["2026-07-05"], w["2026-05-10"], w["2026-06-28"])`
			)
		).toEqual(['35 655 25 -96', '11 163 9']);
	});
});

describe('jet, in numbers', () => {
	it('brightest in its yellow and cyan, dark at both ends: lightness up, then down', () => {
		const l = JET.map(lightness);
		const top = l.indexOf(Math.max(...l));
		expect(top / (l.length - 1)).toBeGreaterThan(0.3);
		expect(top / (l.length - 1)).toBeLessThan(0.7);
		expect(l[0]).toBeLessThan(l[top] - 50);
		expect(l.at(-1)!).toBeLessThan(l[top] - 50);
	});
});

describe.skipIf(!hasVenvPython())('the detectors in every library', () => {
	process.env.TZ = 'UTC';
	const SETUP = `import pandas as pd
import matplotlib.pyplot as plt
import plotly.express as px
import plotly.graph_objects as go
import altair as alt
from plotly.subplots import make_subplots
df = pd.DataFrame({"habitat": ["garden", "scrub", "reed", "dune"], "n": [2051, 1060, 994, 394]})
grid = pd.DataFrame([[1, 2, 3], [4, 5, 6]], index=["a", "b"], columns=["x", "y", "z"])
`;
	const CODES = {
		plotlyCut: 'px.bar(df, x="habitat", y="n").update_yaxes(range=[350, 2150])',
		altairCut:
			'alt.Chart(df).mark_bar().encode(x=alt.X("habitat:N", sort="-y"), y=alt.Y("n:Q", scale=alt.Scale(domain=[350, 2150])))',
		plotlyTwin:
			'fig = make_subplots(specs=[[{"secondary_y": True}]])\nfig.add_trace(go.Scatter(x=[1, 2, 3], y=[1, 3, 2]))\nfig.add_trace(go.Scatter(x=[1, 2, 3], y=[30, 10, 20]), secondary_y=True)\nfig',
		altairTwin:
			'base = alt.Chart(pd.DataFrame({"m": [1, 2, 3], "a": [1, 3, 2], "b": [30, 10, 20]})).encode(x="m:Q")\nalt.layer(base.mark_line().encode(y="a:Q"), base.mark_line(color="orange").encode(y="b:Q")).resolve_scale(y="independent")',
		plotlyJet: 'px.imshow(grid, color_continuous_scale="jet")',
		altairJet:
			'cells = grid.stack().reset_index(name="v")\nalt.Chart(cells).mark_rect().encode(x="level_1:O", y="level_0:O", color=alt.Color("v:Q", scale=alt.Scale(scheme="turbo")))',
		altairSolid:
			'pts = pd.DataFrame({"a": range(1200), "b": range(1200)})\nalt.Chart(pts).mark_point().encode(x="a:Q", y="b:Q")',
		plotlyPie: 'px.pie(df, names="habitat", values="n")',
		plotlyMany:
			'px.bar(pd.DataFrame({"k": list("abcdefghij"), "v": range(10)}), x="k", y="v", color="k")'
	};
	const EXPECTED: Record<keyof typeof CODES, string[]> = {
		plotlyCut: ['truncated-axis'],
		altairCut: ['truncated-axis'],
		plotlyTwin: ['dual-axis'],
		altairTwin: ['dual-axis'],
		plotlyJet: ['rainbow'],
		altairJet: ['rainbow'],
		altairSolid: ['overplotting'],
		plotlyPie: ['pie'],
		plotlyMany: ['too-many-colours']
	};
	let found: Record<string, string[]> = {};

	beforeAll(async () => {
		const keys = Object.keys(CODES) as (keyof typeof CODES)[];
		const out = runCells(
			keys.map((k) => ({
				code: SETUP + CODES[k],
				scope: k,
				fresh: true,
				figures: true
			}))
		);
		const specs = await Promise.all(out.map((o) => (o.ok ? figspecsOf(o.figures ?? []) : [])));
		found = Object.fromEntries(
			keys.map((k, i) => [k, specs[i][0] ? detected(specs[i][0]!) : ['none']])
		);
	}, 120_000);

	it.each(Object.keys(CODES))('%s', (k) => {
		expect(found[k]).toEqual(EXPECTED[k as keyof typeof CODES]);
	});
});
