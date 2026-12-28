// Pins every number content.{en,de}.md and the lesson state: the captures per day, the birds each
// brush selects, how many of them are thrushes, the axes the filter fits; and what Vega does with the
// spec Altair writes for every lesson state, rendered headless (the brush goes in as the selection's
// `value`): the birds it colours or keeps, its scales, the left-edge rule, and each TryThis edit.
// The snippet's printout is pinned, and meta.docs covers every call. Dragging in vega-embed is
// checked in the browser (PLAN.md).
import { describe, expect, it } from 'vitest';
import * as vega from 'vega';
import { compile, type TopLevelSpec } from 'vega-lite';
import { docMembers, usedMembers } from '#lib/docs/index.ts';
import { hasVenvPython, runSnippet } from '#lib/python/testing.ts';
import { doyOf } from '#lib/data/skerryholm.ts';
import { vegaAxis } from '#lib/viz/scales.ts';
import examples from './examples.ts';
import meta from './meta.ts';
import {
	BIRDS,
	FIRST,
	LAST,
	LINKS,
	PER_DAY,
	PRESETS,
	THRUSH_WING,
	VEGA,
	code,
	picked,
	selection,
	type Brush,
	type Link,
	type Preset
} from './brush.ts';

const NONE = code(null, 'highlight');
const TRY = {
	empty: ['encodings=["x"])', 'encodings=["x"], empty=False)'],
	point: ['alt.selection_interval(', 'alt.selection_point('],
	interactive: [
		'.properties(width=560, height=280)',
		'.properties(width=560, height=280).interactive()'
	]
} as const;

const thrushes = (bs: typeof BIRDS) => bs.filter((b) => b.wing_mm > THRUSH_WING).length;
const count = (bs: typeof BIRDS) => {
	const m = new Map<string, number>();
	for (const b of bs) m.set(b.species, (m.get(b.species) ?? 0) + 1);
	return [...m].sort((a, b) => b[1] - a[1]);
};

describe('the model', () => {
	it('238 days with captures, 15 March to 15 November; 286 on 14 October, 157 the day after', () => {
		expect(BIRDS).toHaveLength(4499);
		expect([FIRST, LAST]).toEqual([doyOf('2026-03-15'), doyOf('2026-11-15')]);
		expect(PER_DAY.size).toBe(238);
		expect(Math.min(...PER_DAY.keys())).toBe(FIRST);
		expect(Math.max(...PER_DAY.values())).toBe(286);
		expect(PER_DAY.get(doyOf('2026-10-14'))).toBe(286);
		expect(PER_DAY.get(doyOf('2026-10-15'))).toBe(157);
		// Vega's scale for the bars: 0–300.
		expect(vegaAxis([...PER_DAY.values()], 110).domain).toEqual([0, 300]);
		// Birds are in file order, which is time order.
		expect(BIRDS.every((b, i) => i === 0 || BIRDS[i - 1].doy <= b.doy)).toBe(true);
	});

	it('the presets: birds, days, thrushes, top species; the filter’s axes', () => {
		const row = (p: Preset) => {
			const bs = picked(PRESETS[p]);
			return {
				n: bs.length,
				days: new Set(bs.map((b) => b.doy)).size,
				thrushes: thrushes(bs),
				top: count(bs)
					.slice(0, 3)
					.map(([sp]) => sp),
				x: vegaAxis(
					bs.map((b) => b.wing_mm),
					500
				).domain,
				y: vegaAxis(
					bs.map((b) => b.mass_g),
					280
				).domain
			};
		};
		expect(row('none')).toEqual({
			n: 4499,
			days: 238,
			thrushes: 791,
			top: ['ROBIN', 'GOLDC', 'WILWA'],
			x: [0, 160],
			y: [0, 200]
		});
		expect(row('may')).toEqual({
			n: 472,
			days: 30,
			thrushes: 7,
			top: ['WILWA', 'GARWA', 'BLACA'],
			x: [0, 160],
			y: [0, 130]
		});
		expect(row('aug')).toEqual({
			n: 685,
			days: 31,
			thrushes: 1,
			top: ['WILWA', 'SEDWA', 'GARWA'],
			x: [0, 110],
			y: [0, 65]
		});
		expect(row('oct')).toEqual({
			n: 1394,
			days: 31,
			thrushes: 456,
			top: ['ROBIN', 'REDWI', 'GOLDC'],
			x: [0, 160],
			y: [0, 130]
		});
		expect(row('fall')).toEqual({
			n: 286,
			days: 1,
			thrushes: 89,
			top: ['ROBIN', 'REDWI', 'GOLDC'],
			x: [0, 160],
			y: [0, 110]
		});
		// October's thrushes: redwings, blackbirds, song thrushes first.
		expect(
			count(picked(PRESETS.oct).filter((b) => b.wing_mm > THRUSH_WING))
				.slice(0, 3)
				.map(([sp]) => sp)
		).toEqual(['REDWI', 'BLABI', 'SONTH']);
		// The swapped willow warbler (8.2 mm) is an August bird.
		expect(picked(PRESETS.aug).some((b) => b.wing_mm === 8.2)).toBe(true);
	});

	it('the code: a brush from the start of its first day to noon of its last', () => {
		expect(selection(null)).toBe('brush = alt.selection_interval(name="brush", encodings=["x"])');
		expect(selection(PRESETS.may)).toBe(
			[
				'brush = alt.selection_interval(',
				'    name="brush",',
				'    encodings=["x"],',
				'    value={"x": [alt.DateTime(year=2026, month=5, date=1),',
				'                 alt.DateTime(year=2026, month=5, date=31, hours=12)]},',
				')'
			].join('\n')
		);
		const states = [null, ...Object.values(PRESETS)].flatMap((b) => LINKS.map((l) => code(b, l)));
		expect(new Set(states).size).toBe(15);
		expect(code(null, 'filter')).toContain(').transform_filter(brush).properties(');
		expect(code(null, 'filter').match(/color=highlight/g)).toHaveLength(1);
		expect(code(null, 'highlight').match(/color=highlight/g)).toHaveLength(2);
	});
});

describe('docs', () => {
	it('meta.docs covers every call of the lesson code, the snippet and the TryThis edits', () => {
		const docs = meta.docs.flatMap(docMembers);
		const snippets = [
			...[null, ...Object.values(PRESETS)].flatMap((b) => LINKS.map((l) => code(b, l))),
			...Object.values(examples),
			NONE.replace(...TRY.empty),
			NONE.replace(...TRY.point),
			NONE.replace(...TRY.interactive)
		];
		for (const s of snippets) for (const m of usedMembers(s)) expect(docs, m).toContain(m);
	});
});

// ---- Against Altair and Vega -------------------------------------------------------------------------

/** Every snippet's chart as a Vega-Lite spec (NaN in the inline data as null, as figures.ts does). */
function specs(snippets: string[]): TopLevelSpec[] {
	const prog =
		String.raw`import json as _j, math as _m
_specs = []
def _nn(v):
    if isinstance(v, float) and _m.isnan(v): return None
    if isinstance(v, dict): return {k: _nn(x) for k, x in v.items()}
    if isinstance(v, list): return [_nn(x) for x in v]
    return v
` +
		snippets
			.map((s) => {
				expect(s.endsWith('\ndays & birds\n')).toBe(true);
				return s.replace(/\ndays & birds\n$/, '\n_specs.append(_nn((days & birds).to_dict()))\n');
			})
			.join('\n') +
		`\nprint("@@" + _j.dumps(_specs))`;
	const out = runSnippet(prog);
	return JSON.parse(
		out
			.split('\n')
			.find((l) => l.startsWith('@@'))!
			.slice(2)
	);
}

interface Rendered {
	/** The scatter's points in drawing order: their fill. */
	points: string[];
	/** The day bars' fills. */
	bars: string[];
	/** Scatter x and y domains. */
	x: unknown[];
	y: unknown[];
	/** The days chart's x domain (ms) and y domain. */
	daysX: number[];
	daysY: unknown[];
	/** Scale-bound params (`.interactive()`). */
	params: { name: string; select: unknown; bind?: unknown }[];
}

type Node = {
	marktype?: string;
	role?: string;
	name?: string;
	items?: (Node & { fill?: string })[];
};

async function render(vl: TopLevelSpec): Promise<Rendered> {
	const vg = compile(vl).spec;
	const view = new vega.View(vega.parse(vg), { renderer: 'none' });
	await view.runAsync();
	const points: string[] = [];
	const bars: string[] = [];
	const scan = (node?: Node) => {
		if (!node) return;
		if (node.marktype === 'symbol') for (const it of node.items ?? []) points.push(it.fill!);
		// (The brush is drawn as rect marks too, named after it.)
		if (node.marktype === 'rect' && node.role === 'mark' && !node.name?.startsWith('brush'))
			for (const it of node.items ?? []) bars.push(it.fill!);
		for (const it of node.items ?? []) scan(it);
	};
	scan((view.scenegraph() as unknown as { root: Node }).root);
	const scales: string[] = [];
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const walk = (n: any) => {
		for (const s of n.scales ?? []) scales.push(s.name);
		for (const m of n.marks ?? []) walk(m);
	};
	walk(vg);
	const dom = (name: string) => view.scale(name).domain();
	// The days chart's x scale, then the scatter's (`concat_1_x`, or its view's name once it has a
	// param of its own).
	const [days, birds] = scales.filter((s) => s.endsWith('_x'));
	return {
		points,
		bars,
		x: dom(birds),
		y: dom(birds.replace(/_x$/, '_y')),
		daysX: dom(days).map((d: Date) => +d),
		daysY: dom(days.replace(/_x$/, '_y')),
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		params: (vl as any).params
	};
}

const tally = (fills: string[]) =>
	fills.reduce<Record<string, number>>((m, f) => ({ ...m, [f]: (m[f] ?? 0) + 1 }), {});

describe.skipIf(!hasVenvPython())('Vega draws what the lesson draws', () => {
	const STATES: { brush: Brush; link: Link; name: string }[] = (
		Object.keys(PRESETS) as Preset[]
	).flatMap((p) =>
		LINKS.map((link) => ({ brush: PRESETS[p] as Brush, link, name: `${p}/${link}` }))
	);
	const EDGE = (from: string, to: string) =>
		code(null, 'filter').replace(
			'alt.selection_interval(name="brush", encodings=["x"])',
			`alt.selection_interval(name="brush", encodings=["x"], value={"x": [${from}, ${to}]})`
		);
	const D = (date: number, hours = 0) =>
		`alt.DateTime(year=2026, month=10, date=${date}${hours ? `, hours=${hours}` : ''})`;
	const extra = {
		emptyH: NONE.replace(...TRY.empty),
		emptyF: code(null, 'filter').replace(...TRY.empty),
		point: NONE.replace(...TRY.point).replace(
			'encodings=["x"])',
			'encodings=["x"], value=[{"x": alt.DateTime(year=2026, month=10, date=14)}])'
		),
		interactive: NONE.replace(...TRY.interactive),
		noonToNoon: EDGE(D(14, 12), D(15, 12)),
		midnights: EDGE(D(14), D(15))
	};
	const all = specs([...STATES.map((s) => code(s.brush, s.link)), ...Object.values(extra)]);
	const rendered = Promise.all(all.map(render));
	const at = async (k: number) => (await rendered)[k];
	const ex = async (key: keyof typeof extra) =>
		(await rendered)[STATES.length + Object.keys(extra).indexOf(key)];

	it('every lesson state: the birds blue or kept, the bars, the scatter’s axes', async () => {
		for (let k = 0; k < STATES.length; k++) {
			const { brush, link, name } = STATES[k];
			const r = await at(k);
			const bs = picked(brush);
			const blueDays = [...PER_DAY.keys()].filter((d) => bs.some((b) => b.doy === d)).length;
			// The day bars: the brushed days blue, the rest lightgray (also with the filter).
			expect(tally(r.bars), name).toEqual(
				brush ? { [VEGA.blue]: blueDays, lightgray: 238 - blueDays } : { [VEGA.blue]: 238 }
			);
			expect(r.daysY, name).toEqual([0, 300]);
			if (link === 'highlight') {
				// Every bird, in file order, blue when brushed.
				expect(r.points, name).toEqual(
					BIRDS.map((b) => (bs.includes(b) ? VEGA.blue : 'lightgray'))
				);
			} else if (link === 'layer') {
				// Every bird in grey, then the brushed ones on top in the circle's default blue.
				expect(r.points, name).toEqual([
					...BIRDS.map(() => 'lightgray'),
					...bs.map(() => VEGA.blue)
				]);
			} else expect(r.points, name).toEqual(bs.map(() => VEGA.blue));
			const shown = link === 'filter' ? bs : BIRDS;
			expect([r.x, r.y], name).toEqual([
				vegaAxis(
					shown.map((b) => b.wing_mm),
					500
				).domain,
				vegaAxis(
					shown.map((b) => b.mass_g),
					280
				).domain
			]);
		}
	});

	it('the days axis runs from the start of 15 March to the end of 15 November (local time)', async () => {
		const r = await at(0);
		expect(r.daysX).toEqual([+new Date(2026, 2, 15), +new Date(2026, 10, 16)]);
	});

	it('a day counts when the brush covers its left edge', async () => {
		expect((await ex('noonToNoon')).points).toHaveLength(157);
		expect((await ex('midnights')).points).toHaveLength(286 + 157);
	});

	it('TryThis: empty=False selects nothing without a brush', async () => {
		const h = await ex('emptyH');
		expect(tally(h.points)).toEqual({ lightgray: 4499 });
		expect(tally(h.bars)).toEqual({ lightgray: 238 });
		expect((await ex('emptyF')).points).toEqual([]);
	});

	it('TryThis: selection_point on x selects the day clicked (14 October: 286 birds)', async () => {
		const r = await ex('point');
		expect(tally(r.points)).toEqual({ [VEGA.blue]: 286, lightgray: 4213 });
		expect(tally(r.bars)).toEqual({ [VEGA.blue]: 1, lightgray: 237 });
		// Shift-click adds to the selection: Vega-Lite's default toggle.
		const signals = JSON.stringify(compile(all[STATES.length + 2]).spec);
		expect(signals).toContain('"name":"brush_toggle"');
		expect(signals).toContain('event.shiftKey');
	});

	it('TryThis: .interactive() adds an interval selection bound to the scales', async () => {
		const r = await ex('interactive');
		expect(r.params).toHaveLength(2);
		expect(r.params[1]).toMatchObject({
			select: { type: 'interval', encodings: ['x', 'y'] },
			bind: 'scales'
		});
		expect(tally(r.points)).toEqual({ [VEGA.blue]: 4499 });
	});

	it('the snippet prints the selection, the colour condition and the filter', () => {
		const out = runSnippet(examples.spec.replace(/\ndays & birds$/, ''))
			.trim()
			.split('\n');
		expect(out).toEqual([
			"{'type': 'interval', 'encodings': ['x']}",
			"{'condition': [{'param': 'brush', 'value': '#4c78a8'}], 'value': 'lightgray'}",
			"[{'filter': {'param': 'brush'}}]"
		]);
	});
});
