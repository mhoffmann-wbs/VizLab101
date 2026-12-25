// Pins every number content.{en,de}.md and the lesson state: the three groups of recoveries, how much
// of Altair's axis each gets on a linear and a log scale, Altair placing no bird with the 0 km bird on a
// log scale (and 59 points without it), the matplotlib snippet's pixels and what its TryThis edits
// print, Altair's symlog and plotly's silent drop, and that the four-library panel and the lesson's code
// are what the grammar engine writes (all four choices crosschecked in .venv).
import { describe, expect, it } from 'vitest';
import type { TopLevelSpec } from 'vega-lite';
import { codegen, LIBRARIES } from '#lib/gg/codegen/index.ts';
import { crosscheck } from '#lib/gg/crosscheck.ts';
import { render, rowsOf } from '#lib/gg/render.ts';
import { vegaFigure } from '#lib/gg/vega.ts';
import { docMembers, usedMembers } from '#lib/docs/index.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import meta from './meta.ts';
import { CHOICES, GROUPS, START, groupOf, nameOf, specOf, type Choice } from './scales.ts';

const km = rowsOf(specOf(START)).map((r) => r.distance_km as number);
const LOG_DROP: Choice = { scale: 'log', zero: 'drop' };

describe('the recoveries', () => {
	it('60 birds in three groups: 10 on the island (one at 0 km), 31 at 223–842 km, 19 at 1,260–5,750 km', () => {
		expect(km).toHaveLength(60);
		const of = (k: string) => km.filter((v) => groupOf(v) === k);
		const span = (v: number[]) => [v.length, Math.min(...v), Math.max(...v)];
		expect(GROUPS.map((g) => span(of(g.key)))).toEqual([
			[10, 0, 2],
			[31, 223, 842],
			[19, 1260, 5750]
		]);
		expect(km.filter((v) => v === 0)).toHaveLength(1);
		// Finland to the Gulf of Guinea
		expect(5750 - 1260).toBe(4490);
		const rows = rowsOf(specOf(START));
		const at = (d: number) => rows.find((r) => r.distance_km === d)!;
		expect([at(1260).lat, at(1260).lon]).toEqual([60.337, 24.6521]);
		expect(Math.round(at(5750).lat as number)).toBe(6);
	});

	it('dropping the 0 km bird leaves 59', () => {
		expect(rowsOf(specOf(LOG_DROP))).toHaveLength(59);
	});
});

describe('Altair’s axis, as the lesson draws it', () => {
	it('linear: [0, 6000]; 41 of 60 birds in the left 14 %', () => {
		const r = render(specOf(START));
		expect(r.x.domain).toEqual([0, 6000]);
		expect(km.filter((v) => v < 1000)).toHaveLength(41);
		expect(Math.round((842 / 6000) * 100)).toBe(14);
	});

	it('log: [1, 10000], four decades, a quarter of the axis each', () => {
		const r = render(specOf(LOG_DROP));
		expect(r.x.kind).toBe('log');
		expect(r.x.domain).toEqual([1, 10000]);
		expect(r.panels[0].points).toHaveLength(59);
	});

	it('log with the 0 km bird: the domain keeps the 0 and no point is drawn', () => {
		const r = render(specOf({ scale: 'log', zero: 'keep' }));
		expect(r.x.domain).toEqual([0, 10000]);
		expect(r.panels[0].points).toHaveLength(0);
	});

	it('matplotlib leaves out the one bird (59 points)', () => {
		const r = render(specOf({ scale: 'log', zero: 'keep' }), { style: 'matplotlib' });
		expect(r.panels[0].points).toHaveLength(59);
	});
});

describe('the code', () => {
	it.each(LIBRARIES)(
		'%s: the four-library panel is what the engine writes for log, 0 km dropped',
		(lib) => {
			const g = codegen(specOf(LOG_DROP), lib);
			expect(g.ok && g.code).toBe(examples.libraries[lib]);
		}
	);

	it('every choice has Altair code, and meta.docs covers every call in every snippet', () => {
		const documented = new Set(meta.docs.flatMap(docMembers));
		const codes = [examples.transform, ...Object.values(examples.libraries)];
		for (const c of CHOICES) {
			const g = codegen(specOf(c), 'altair');
			expect(g.ok, nameOf(c)).toBe(true);
			if (g.ok) codes.push(g.code);
		}
		const missing = new Set(codes.flatMap(usedMembers).filter((m) => !documented.has(m)));
		expect([...missing]).toEqual([]);
	});

	it('the lesson’s code with log and the bird kept has type="log" and no filter (the symlog TryThis)', () => {
		const g = codegen(specOf({ scale: 'log', zero: 'keep' }), 'altair');
		expect(g.ok && g.code).toContain('scale=alt.Scale(type="log")');
		expect(g.ok && g.code).not.toContain('> 0');
	});
});

crosscheck(
	'scales: every choice the lesson offers',
	Object.fromEntries(CHOICES.map((c) => [nameOf(c), specOf(c)]))
);

describe.skipIf(!hasVenvPython())('the matplotlib snippet, run in .venv', () => {
	const lines = (code: string) => runSnippet(code).trim().split('\n');

	it('log: limits 0.65–8,864 km, 1/10/100/1,000 km about 120 px apart, 0 km 120,000 px off the figure', () => {
		expect(lines(examples.transform)).toEqual([
			'scale: log limits: [np.float64(0.65), np.float64(8864.44)]',
			'    0 km → x = -119831 px',
			'    1 km → x = 103 px',
			'   10 km → x = 222 px',
			'  100 km → x = 342 px',
			' 1000 km → x = 462 px',
			' 5750 km → x = 553 px'
		]);
	});

	it('the 0 is log −1000 in matplotlib, and the scatter leaves that point out (59 drawn)', () => {
		const out = runSnippet(`${examples.transform}
import numpy as np
print(ax.xaxis.get_transform().transform(np.array([0.0]))[0])`);
		expect(out.trim().split('\n').at(-1)).toBe('-1000.0');
		const { figures } = runFigures(examples.transform);
		expect(figures[0].figspec?.panels[0].marks[0].n).toBe(59);
	});

	it('TryThis: linear puts 0, 1 and 10 km on one pixel, 1,000 km 78 px further', () => {
		const code = examples.transform.replace('set_xscale("log")', 'set_xscale("linear")');
		expect(code).not.toBe(examples.transform);
		expect(lines(code).slice(1)).toEqual([
			'    0 km → x = 103 px',
			'    1 km → x = 103 px',
			'   10 km → x = 103 px',
			'  100 km → x = 110 px',
			' 1000 km → x = 181 px',
			' 5750 km → x = 553 px'
		]);
	});

	it('TryThis: symlog gives 0 km a place at the left end of the data; ticks 0, 1, 10, 100, 1,000', () => {
		const code = examples.transform.replace('set_xscale("log")', 'set_xscale("symlog")');
		expect(code).not.toBe(examples.transform);
		const out = runSnippet(`${code}
lo, hi = ax.get_xlim()
print([int(t) for t in ax.get_xticks() if lo <= t <= hi])`);
		const ls = out.trim().split('\n');
		expect(ls[1]).toBe('    0 km → x = 103 px');
		expect(ls.at(-1)).toBe('[0, 1, 10, 100, 1000]');
	});
});

describe.skipIf(!hasVenvPython())('Altair and plotly, run in .venv', () => {
	const vegaOf = async (code: string) => {
		const { figures } = runFigures(code);
		expect(figures).toHaveLength(1);
		return vegaFigure((figures[0] as unknown as { parsed: TopLevelSpec }).parsed);
	};
	const altairKeep = () => {
		const g = codegen(specOf({ scale: 'log', zero: 'keep' }), 'altair');
		return g.ok ? g.code : '';
	};

	it('TryThis: log with the 0 km bird: no bird gets a finite position, no x ticks; without it 59 points', async () => {
		// (the browser's SVG renderer then draws the 60 symbols at x = 0, on the axis' left edge)
		const empty = await vegaOf(altairKeep());
		expect(empty.x).toEqual({ domain: [0, 10000], ticks: [] });
		expect(empty.panels[0].marks[0].n).toBe(0);
		const vf = await vegaOf(examples.libraries.altair);
		expect(vf.panels[0].marks[0].n).toBe(59);
	});

	it('TryThis: symlog brings back all 60, on linear ticks crowded into the right quarter', async () => {
		const code = altairKeep().replace('type="log"', 'type="symlog"');
		expect(code).not.toBe(altairKeep());
		const vf = await vegaOf(code);
		expect(vf.panels[0].marks[0].n).toBe(60);
		expect(vf.x.domain).toEqual([0, 6000]);
		expect(vf.x.ticks).toEqual([0, 1000, 2000, 3000, 4000, 5000, 6000]);
		// Vega's symlog (constant 1): sign(x) · log1p(|x|); 1,000 km at 79 % of the axis
		const at = (v: number) => Math.log1p(v) / Math.log1p(6000);
		expect(at(1000)).toBeGreaterThan(0.75);
	});

	it('TryThis: plotly without the filter draws 59 points', () => {
		const code = examples.libraries.plotly.replace(
			'recoveries = recoveries[recoveries["distance_km"] > 0]\n',
			''
		);
		expect(code).not.toBe(examples.libraries.plotly);
		const { figures } = runFigures(code);
		expect(figures[0].figspec?.panels[0].marks[0].n).toBe(59);
	});
});
