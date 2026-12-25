// Pins every number content.{en,de}.md and the lesson state: the captures per month of each strategy
// (totals, peaks, the residents' quiet months), the y axis each line gets in each layout and how high
// its peak reaches, the matplotlib loop's printout and its two figures, what each TryThis edit gives
// (row instead of column, set_ylim(bottom=0), plotly without showticklabels), that the four-library
// panel is what the grammar engine writes, and all three layouts crosschecked in .venv.
import { describe, expect, it } from 'vitest';
import * as vega from 'vega';
import { compile, type TopLevelSpec } from 'vega-lite';
import { codegen, LIBRARIES } from '#lib/gg/codegen/index.ts';
import { crosscheck } from '#lib/gg/crosscheck.ts';
import { render } from '#lib/gg/render.ts';
import { vegaFigure } from '#lib/gg/vega.ts';
import { docMembers, usedMembers } from '#lib/docs/index.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import meta from './meta.ts';
import { LAYOUTS, linesOf, specOf } from './facets.ts';

/** Each strategy's captures per month, from the engine (months without a capture are left out). */
const perMonth = Object.fromEntries(
	render(specOf('overlay')).panels[0].series.map((s) => [
		s.group!,
		Object.fromEntries(s.points.map((p) => [p.x, p.y]))
	])
) as Record<string, Record<number, number>>;
const pct = (layout: (typeof LAYOUTS)[number]) =>
	linesOf(layout).map((l) => Math.round((100 * l.peak.count) / l.top));

describe('the captures per month', () => {
	it('4,499 in the season: 1,523 long-distance, 352 resident, 2,624 short-distance', () => {
		expect(linesOf('overlay').map((l) => [l.strategy, l.total])).toEqual([
			['long-distance', 1523],
			['resident', 352],
			['short-distance', 2624]
		]);
		expect(1523 + 352 + 2624).toBe(4499);
	});

	it('long-distance peaks in May (356) and August (601), short-distance in April (444) and October (1,338)', () => {
		const ld = perMonth['long-distance'];
		const sd = perMonth['short-distance'];
		expect([ld[5], ld[8]]).toEqual([356, 601]);
		expect([sd[4], sd[10]]).toEqual([444, 1338]);
		// both are the two local peaks of their line
		const peaks = (m: Record<number, number>) =>
			Object.keys(m)
				.map(Number)
				.filter((k) => (m[k - 1] ?? 0) < m[k] && (m[k + 1] ?? 0) < m[k]);
		expect(peaks(ld)).toEqual([5, 8]);
		expect(peaks(sd)).toEqual([4, 10]);
	});

	it('residents: a summer hump, July 82 and August 79; the quietest months 9', () => {
		const r = perMonth.resident;
		expect([r[7], r[8]]).toEqual([82, 79]);
		expect(Math.max(...Object.values(r))).toBe(82);
		expect(Math.min(...Object.values(r))).toBe(9);
	});

	it('no long-distance capture in March, no short-distance one in July (the lines skip them)', () => {
		expect(perMonth['long-distance'][3]).toBeUndefined();
		expect(perMonth['short-distance'][7]).toBeUndefined();
		expect(Object.keys(perMonth.resident)).toHaveLength(9);
	});
});

describe('the layouts, as the lesson shows them', () => {
	it('overlay: one panel, three coloured lines, a legend; y 0–1,400', () => {
		const r = render(specOf('overlay'));
		expect(r.panels).toHaveLength(1);
		expect(r.panels[0].series).toHaveLength(3);
		expect(r.legend?.entries).toEqual(['long-distance', 'resident', 'short-distance']);
		expect(r.y.domain).toEqual([0, 1400]);
		expect(pct('overlay')).toEqual([43, 6, 96]);
	});

	it('facets, shared y: three panels on 0–1,400; the residents’ peak at 6 % of the height', () => {
		const r = render(specOf('shared'));
		expect(r.panels.map((p) => p.value)).toEqual(['long-distance', 'resident', 'short-distance']);
		expect(r.legend).toBeUndefined();
		expect(r.panels.every((p) => !p.y)).toBe(true);
		expect(linesOf('shared').map((l) => l.top)).toEqual([1400, 1400, 1400]);
		expect(pct('shared')).toEqual([43, 6, 96]);
	});

	it('facets, own y: 0–650, 0–90, 0–1,400; every peak at 91 to 96 %', () => {
		const r = render(specOf('free'));
		expect(r.panels.map((p) => p.y!.domain)).toEqual([
			[0, 650],
			[0, 90],
			[0, 1400]
		]);
		expect(pct('free')).toEqual([92, 91, 96]);
	});
});

describe('the code', () => {
	it('the four-library panel is what the engine writes for the facets with their own y', () => {
		for (const lib of LIBRARIES) {
			const g = codegen(specOf('free'), lib);
			expect(g.ok && g.code, lib).toBe(examples.libraries[lib]);
		}
	});

	it('every layout has Altair code, and meta.docs covers every call in every snippet', () => {
		const documented = new Set(meta.docs.flatMap(docMembers));
		const codes = [examples.loop, ...Object.values(examples.libraries)];
		for (const l of LAYOUTS) {
			const g = codegen(specOf(l), 'altair');
			expect(g.ok, l).toBe(true);
			if (g.ok) codes.push(g.code);
		}
		const tryThis = 'ax.set_ylim(bottom=0)';
		const missing = new Set(
			[...codes, tryThis].flatMap(usedMembers).filter((m) => !documented.has(m))
		);
		expect([...missing]).toEqual([]);
	});
});

crosscheck(
	'facets: every layout the lesson offers',
	Object.fromEntries(LAYOUTS.map((l) => [l, specOf(l)]))
);

const altairOf = (l: (typeof LAYOUTS)[number]) => {
	const g = codegen(specOf(l), 'altair');
	return g.ok ? g.code : '';
};

describe.skipIf(!hasVenvPython())('the matplotlib loop, run in .venv', () => {
	it('prints one row per month (3–11), with 0 where a strategy had no capture', () => {
		const out = runSnippet(examples.loop).trim().split('\n');
		expect(out[0]).toMatch(/^strategy\s+long-distance\s+resident\s+short-distance$/);
		const rows = out.slice(2).map((l) => l.trim().split(/\s+/).map(Number));
		expect(rows.map((r) => r[0])).toEqual([3, 4, 5, 6, 7, 8, 9, 10, 11]);
		expect(rows[0]).toEqual([3, 0, 9, 125]);
		expect(rows[4]).toEqual([7, 44, 82, 0]);
		expect(rows[7]).toEqual([10, 36, 20, 1338]);
	});

	it('draws two figures: sharey=True on one axis, sharey=False with the residents on about 5–86', () => {
		const { figures } = runFigures(examples.loop);
		expect(figures).toHaveLength(2);
		const [shared, free] = figures.map((f) => f.figspec!);
		expect([shared.title, shared.sharedY, free.title, free.sharedY]).toEqual([
			'sharey=True',
			true,
			'sharey=False',
			false
		]);
		expect(shared.panels.map((p) => p.title)).toEqual([
			'long-distance',
			'resident',
			'short-distance'
		]);
		const resident = free.panels[1].y!.domain!;
		expect(resident.map((v) => Math.round(v))).toEqual([5, 86]);
		expect(free.panels[0].y!.domain![1]).toBeLessThan(shared.panels[0].y!.domain![1]);
	});

	it('TryThis: set_ylim(bottom=0) puts the residents on 0–86', () => {
		const anchor = '    ax.set_title(f"strategy = {value}")';
		const code = examples.libraries.matplotlib.replace(
			anchor,
			`${anchor}\n    ax.set_ylim(bottom=0)`
		);
		expect(code).not.toBe(examples.libraries.matplotlib);
		const panels = runFigures(code).figures[0].figspec!.panels;
		expect(panels[1].y!.domain!.map((v) => Math.round(v))).toEqual([0, 86]);
		// without it: 5.35 to 85.65 (matplotlib's 5 % margins around 9 and 82)
		const before = runFigures(examples.libraries.matplotlib).figures[0].figspec!.panels;
		expect(before[1].y!.domain).toEqual([5.35, 85.65]);
	});
});

describe.skipIf(!hasVenvPython())('Altair and plotly, run in .venv', () => {
	it('TryThis: row= instead of column= stacks the three panels on one month axis at the bottom', async () => {
		const code = altairOf('shared').replace('column="strategy:N"', 'row="strategy:N"');
		expect(code).not.toBe(altairOf('shared'));
		const { figures } = runFigures(code);
		const vl = (figures[0] as unknown as { parsed: TopLevelSpec }).parsed;
		const vf = await vegaFigure(vl);
		expect(vf.panels.map((p) => p.value)).toEqual(['long-distance', 'resident', 'short-distance']);
		expect(vf.panels.every((p) => p.marks[0].kind === 'line')).toBe(true);
		// The month axis (labels and all) is drawn once, in the footer under the last panel.
		const view = new vega.View(vega.parse(compile(vl).spec), { renderer: 'none' });
		await view.runAsync();
		type N = { role?: string; name?: string; items?: N[]; datum?: { scale?: string } };
		const labelled: string[] = [];
		const walk = (n: N, where: string) => {
			for (const it of n.items ?? []) {
				if (n.role === 'axis' && it.datum?.scale === 'x') {
					if ((it.items ?? []).some((c) => c.role === 'axis-label')) labelled.push(where);
				}
				for (const c of it.items ?? []) walk(c, c.name ?? where);
			}
		};
		walk((view.scenegraph() as unknown as { root: N }).root, 'root');
		expect(labelled).toHaveLength(1);
		expect(labelled[0]).toMatch(/footer/);
	});

	it(
		'TryThis: plotly without showticklabels keeps the ranges apart but labels only the first panel',
		{ timeout: 120_000 },
		() => {
			const code = examples.libraries.plotly.replace(', showticklabels=True', '');
			expect(code).not.toBe(examples.libraries.plotly);
			const out = runSnippet(`${code}
lay = fig.to_dict()["layout"]
print([(k, lay[k].get("matches"), lay[k].get("showticklabels")) for k in sorted(lay) if k.startswith("yaxis")])`)
				.trim()
				.split('\n')
				.at(-1);
			expect(out).toBe("[('yaxis', None, None), ('yaxis2', None, False), ('yaxis3', None, False)]");
		}
	);
});
