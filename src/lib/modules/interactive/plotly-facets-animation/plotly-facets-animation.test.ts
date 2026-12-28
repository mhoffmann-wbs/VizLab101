// Pins every number content.{en,de}.md and the lesson state: captures per month and strategy, the
// facets' traces and panels, each frame's traces with and without the filled grid, the axis range,
// what plotly.js keeps of each frame (the rule checked in the browser, frames.ts), the snippet's
// printout and what each TryThis edit does; and that meta.docs covers every call.
import { describe, expect, it } from 'vitest';
import { docMembers, usedMembers } from '#lib/docs/index.ts';
import { hasVenvPython, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import meta from './meta.ts';
import {
	BIRDS,
	FIRST,
	MONTHS,
	RANGE,
	STRATEGIES,
	beyondFirst,
	extent,
	code,
	colourOf,
	facetTraces,
	figureTraces,
	frame,
	panelOf,
	shown,
	type Layout,
	type Options
} from './frames.ts';

const STATES: [Layout, Options][] = [
	['facet', { range: false, filled: false }],
	...[false, true].flatMap((range) =>
		[false, true].map((filled): [Layout, Options] => ['animation', { range, filled }])
	)
];

const TRY = {
	wrap: ['facet_col_wrap=3', 'facet_col_wrap=5'],
	order: [
		'animation_frame="month")',
		'animation_frame="month",\n                 category_orders={"strategy": ["long-distance", "resident", "short-distance"]})'
	],
	unshare: ['\nfig\n', '\nfig.update_yaxes(matches=None)\nfig\n']
} as const;

const count = (m: number, s: string) =>
	BIRDS.filter((b) => b.month === m && b.strategy === s).length;

describe('the model', () => {
	it('4,499 captures, March to November; strategies in order of first appearance', () => {
		expect(BIRDS).toHaveLength(4499);
		expect(MONTHS).toEqual([3, 4, 5, 6, 7, 8, 9, 10, 11]);
		expect(STRATEGIES).toEqual(['short-distance', 'resident', 'long-distance']);
		expect(STRATEGIES.map(colourOf)).toEqual(['#636efa', '#EF553B', '#00cc96']);
	});

	it('captures per month and strategy: long-distance 1,523, none in March; no short-distance in July', () => {
		expect(MONTHS.map((m) => count(m, 'long-distance'))).toEqual([
			0, 60, 356, 31, 44, 601, 392, 36, 3
		]);
		expect(MONTHS.map((m) => count(m, 'short-distance'))).toEqual([
			125, 444, 76, 1, 0, 5, 530, 1338, 105
		]);
		expect(MONTHS.map((m) => count(m, 'resident'))).toEqual([9, 29, 40, 62, 82, 79, 22, 20, 9]);
		expect(BIRDS.filter((b) => b.strategy === 'long-distance')).toHaveLength(1523);
	});

	it('facets: 25 traces, March top left, one legend entry per strategy', () => {
		const ts = facetTraces();
		expect(ts).toHaveLength(25);
		expect(ts.filter((t) => t.showlegend).map((t) => t.name)).toEqual(STRATEGIES);
		expect(panelOf(3)).toEqual({ row: 0, col: 0 });
		expect(panelOf(11)).toEqual({ row: 2, col: 2 });
	});

	it('animation as px builds it: two traces; plotly.js drops long-distance in every frame but July', () => {
		expect(figureTraces({ filled: false }).map((t) => t.name)).toEqual([
			'short-distance',
			'resident'
		]);
		const dropped = MONTHS.map((m) => shown(m, { filled: false }).dropped.map((t) => t.name));
		expect(dropped).toEqual([
			[],
			...Array(3).fill(['long-distance']),
			[],
			...Array(4).fill(['long-distance'])
		]);
		// July: the figure's two traces take the residents (red) and the long-distance birds (green).
		expect(shown(7, { filled: false }).drawn.map((t) => [t.name, t.colour, t.rows.length])).toEqual(
			[
				['resident', '#EF553B', 82],
				['long-distance', '#00cc96', 44]
			]
		);
		// Of 1,523 long-distance migrants only July's 44 are ever drawn.
		const drawnLong = MONTHS.flatMap((m) => shown(m, { filled: false }).drawn)
			.filter((t) => t.name === 'long-distance')
			.reduce((n, t) => n + t.rows.length, 0);
		expect(drawnLong).toBe(44);
	});

	it('filled: three traces in every frame, in the same order; nothing dropped', () => {
		for (const m of MONTHS) {
			expect(frame(m, { filled: true }).map((t) => t.name)).toEqual(STRATEGIES);
			expect(shown(m, { filled: true }).dropped).toEqual([]);
		}
	});

	it('March’s birds: wing 47–135 mm, mass 5.2–112.6 g; 59 October birds beyond them', () => {
		expect(FIRST).toEqual({ x: [47, 135], y: [5.2, 112.6] });
		expect(extent(BIRDS.flatMap((b, i) => (b.month === 6 ? [i] : []))).y[1]).toBe(26.7);
		expect(MONTHS.map(beyondFirst)).toEqual([0, 16, 5, 1, 3, 4, 8, 59, 12]);
		const oct = BIRDS.filter((b) => b.month === 10);
		expect(Math.max(...oct.map((b) => b.wing_mm))).toBe(151);
		expect(Math.max(...oct.map((b) => b.mass_g))).toBe(125.4);
		// The whole season fits range_x=[0, 160], range_y=[0, 200].
		expect(BIRDS.every((b) => b.wing_mm <= RANGE.x[1] && b.mass_g <= RANGE.y[1])).toBe(true);
	});

	it('five states, each with its own code', () => {
		expect(new Set(STATES.map(([l, o]) => code(l, o))).size).toBe(5);
	});
});

describe('docs', () => {
	it('meta.docs covers every call of the lesson code, the snippet and the TryThis edits', () => {
		const docs = meta.docs.flatMap(docMembers);
		const snippets = [
			...STATES.map(([l, o]) => code(l, o)),
			...Object.values(examples),
			code('facet', { range: false, filled: false }).replace(...TRY.unshare)
		];
		for (const s of snippets) for (const m of usedMembers(s)) expect(docs, m).toContain(m);
	});
});

// ---- Against plotly --------------------------------------------------------------------------------

const PROBE = String.raw`
import json as _json, math as _math
def _t(t):
    pts = [(x, y) for x, y in zip(t.x, t.y) if not (_math.isnan(x) or _math.isnan(y))]
    return {"name": t.name, "type": t.type, "colour": t.marker.color, "showlegend": t.showlegend,
            "xaxis": t.xaxis, "yaxis": t.yaxis, "x": [p[0] for p in pts], "y": [p[1] for p in pts]}
_L = fig.layout
print("@@" + _json.dumps({
    "data": [_t(t) for t in fig.data],
    "frames": [{"name": f.name, "data": [_t(t) for t in f.data]} for f in fig.frames],
    "range": [_L.xaxis.range, _L.yaxis.range],
    "annotations": [{"text": a.text, "x": a.x, "y": a.y} for a in _L.annotations],
    "matches": sorted({str(_L[k].matches) for k in _L if k.startswith(("xaxis", "yaxis"))}),
    "sliders": len(_L.sliders), "duration": _L.updatemenus[0].buttons[0].args[1]["frame"]["duration"] if _L.updatemenus else None,
}, default=list))
`;

interface T {
	name: string;
	type: string;
	colour: string;
	showlegend: boolean | null;
	xaxis: string;
	yaxis: string;
	x: number[];
	y: number[];
}
interface Probe {
	data: T[];
	frames: { name: string; data: T[] }[];
	range: [number[] | null, number[] | null];
	annotations: { text: string; x: number; y: number }[];
	matches: string[];
	sliders: number;
	duration: number | null;
}
const probe = (src: string): Probe =>
	JSON.parse(
		src
			.split('\n')
			.find((l) => l.startsWith('@@'))!
			.slice(2)
	);

const points = (rows: number[]) => ({
	x: rows.map((i) => BIRDS[i].wing_mm),
	y: rows.map((i) => BIRDS[i].mass_g)
});

describe.skipIf(!hasVenvPython())('px builds what the lesson draws', () => {
	const ps = STATES.map(([l, o]) => probe(runSnippet(code(l, o) + PROBE)));

	it('facets: every trace’s name, panel, points, colour and legend; titles; shared axes', () => {
		const p = ps[0];
		const mine = facetTraces();
		expect(p.data.map((t) => t.name)).toEqual(mine.map((t) => t.name));
		// The annotation of each panel says which axes are whose: row from y, column from x.
		const panelAt = new Map(
			p.annotations.map((a) => [
				Number(a.text.replace('month=', '')),
				{
					row: [1, 0.643, 0.287].findIndex((y) => Math.abs(a.y - y) < 0.01),
					col: [0.16, 0.5, 0.84].findIndex((x) => Math.abs(a.x - x) < 0.01)
				}
			])
		);
		for (const m of MONTHS) expect(panelAt.get(m), `month ${m}`).toEqual(panelOf(m));
		mine.forEach((t, k) => {
			const py = p.data[k];
			expect([py.type, py.colour, py.showlegend ?? true], `${t.name} ${t.month}`).toEqual([
				'scattergl',
				t.colour,
				t.showlegend
			]);
			expect({ x: py.x, y: py.y }).toEqual(points(t.rows));
		});
		// One axis pair per month, the first trace of a month tells which.
		const axesOf = new Map<number, string>();
		mine.forEach((t, k) => {
			const ax = p.data[k].xaxis + p.data[k].yaxis;
			expect(axesOf.get(t.month) ?? ax).toBe(ax);
			axesOf.set(t.month, ax);
		});
		expect(new Set(axesOf.values()).size).toBe(9);
		expect(p.matches).toEqual(['None', 'x', 'y']);
		expect(p.frames).toEqual([]);
	});

	it('animation: fig.data is the first frame; each frame’s traces and points; no range unless passed', () => {
		STATES.slice(1).forEach(([, o], k) => {
			const p = ps[k + 1];
			const tag = JSON.stringify(o);
			expect(
				p.frames.map((f) => Number(f.name)),
				tag
			).toEqual(MONTHS);
			expect(
				p.data.map((t) => t.name),
				tag
			).toEqual(figureTraces(o).map((t) => t.name));
			for (const [i, m] of MONTHS.entries()) {
				const mine = frame(m, o);
				const py = p.frames[i].data;
				expect(
					py.map((t) => [t.name, t.colour, t.type]),
					`${tag} ${m}`
				).toEqual(mine.map((t) => [t.name, t.colour, 'scatter']));
				mine.forEach((t, j) => expect({ x: py[j].x, y: py[j].y }).toEqual(points(t.rows)));
			}
			expect(p.range, tag).toEqual(o.range ? [RANGE.x, RANGE.y] : [null, null]);
			expect([p.sliders, p.duration], tag).toEqual([1, 500]);
		});
	});

	it('the frames snippet prints two traces in fig.data and every frame’s traces', () => {
		const out = runSnippet(examples.frames).trim().split('\n');
		expect(out[0]).toBe("fig.data: ['short-distance', 'resident']");
		expect(out[1]).toBe(" 3 [('short-distance', 125), ('resident', 9)]");
		expect(out[5]).toBe(" 7 [('resident', 82), ('long-distance', 44)]");
		expect(out[8]).toBe("10 [('short-distance', 1338), ('resident', 20), ('long-distance', 36)]");
		expect(out).toHaveLength(10);
	});

	it('TryThis: category_orders changes the order, not the two traces', () => {
		const out = runSnippet(examples.frames.replace(...TRY.order))
			.trim()
			.split('\n');
		expect(out[0]).toBe("fig.data: ['resident', 'short-distance']");
		expect(out[2]).toBe(" 4 [('long-distance', 60), ('resident', 29), ('short-distance', 444)]");
	});

	it('TryThis: facet_col_wrap=5 → two rows, March to July on top', () => {
		const p = probe(
			runSnippet(code('facet', { range: false, filled: false }).replace(...TRY.wrap) + PROBE)
		);
		expect(new Set(p.annotations.map((a) => a.y.toFixed(3))).size).toBe(2);
		const top = p.annotations.filter((a) => a.y > 0.99).map((a) => a.text);
		expect(top).toEqual(['month=3', 'month=4', 'month=5', 'month=6', 'month=7']);
	});

	it('TryThis: update_yaxes(matches=None) gives every panel a y axis of its own', () => {
		const p = probe(
			runSnippet(code('facet', { range: false, filled: false }).replace(...TRY.unshare) + PROBE)
		);
		expect(p.matches).toEqual(['None', 'x']);
	});
});
