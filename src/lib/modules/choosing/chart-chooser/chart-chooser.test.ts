// The chooser: every column choice has candidates, every candidate is a valid spec the engine draws, and
// all of them run in the four libraries and draw what the engine draws (gg/crosscheck.ts). Then the
// facts the texts state, the Python panels, and what the TryThis edits do.
import { describe, expect, it } from 'vitest';
import { codegen, LIBRARIES } from '#lib/gg/codegen/index.ts';
import { crosscheck } from '#lib/gg/crosscheck.ts';
import { render } from '#lib/gg/render.ts';
import { validate, type ChartSpec } from '#lib/gg/spec.ts';
import { column } from '#lib/data/index.ts';
import type { FigSpec } from '#lib/python/figspec.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import {
	ALL,
	COLUMNS,
	NEEDS,
	QUESTION_KINDS,
	candidates,
	heatmapSpec,
	kindsOf
} from './chooser.ts';

describe('the chooser', () => {
	const fields = COLUMNS.map((c) => c.field);

	it('every single column and every pair (either order) has 2–3 candidates; the same column twice is one column', () => {
		for (const a of fields) {
			expect(candidates(a).length).toBeGreaterThanOrEqual(2);
			expect(candidates(a, a)).toEqual(candidates(a));
			for (const b of fields) {
				const c = candidates(a, b);
				expect(c.length, `${a} + ${b}`).toBeGreaterThanOrEqual(2);
				expect(c.length).toBeLessThanOrEqual(3);
				expect(c.map((x) => x.id)).toEqual(candidates(b, a).map((x) => x.id));
			}
		}
	});

	it('ids are unique per choice; every candidate is valid, renders, and has texts in both languages', () => {
		for (const c of Object.values(ALL)) {
			expect(validate(c.spec), c.id).toEqual([]);
			expect(() => render(c.spec), c.id).not.toThrow();
			expect(QUESTION_KINDS).toContain(c.answers);
			for (const l of ['en', 'de'] as const)
				for (const t of [c.name, c.shows, c.watch]) expect(t[l], c.id).not.toBe('');
		}
		expect(Object.keys(ALL)).toHaveLength(35);
	});

	it('every kind of question is answered by some candidate', () => {
		expect(new Set(Object.values(ALL).map((c) => c.answers))).toEqual(new Set(QUESTION_KINDS));
	});

	it('every candidate is written for all four libraries, except densities (no KDE without SciPy)', () => {
		for (const c of Object.values(ALL))
			for (const lib of LIBRARIES) {
				const refused = c.spec.mark === 'density' && (lib === 'matplotlib' || lib === 'plotly');
				expect(codegen(c.spec, lib).ok, `${c.id} ${lib}`).toBe(!refused);
			}
	});
});

crosscheck(
	'every chooser candidate in every library',
	Object.fromEntries(Object.values(ALL).map((c) => [c.id, c.spec])) as Record<string, ChartSpec>
);

describe('what each kind of question needs', () => {
	it('a choice of columns has a candidate for a kind of question exactly when NEEDS says so', () => {
		const fields = COLUMNS.map((c) => c.field);
		for (const a of fields)
			for (const b of [undefined, ...fields])
				for (const k of QUESTION_KINDS) {
					const has = candidates(a, b).some((c) => c.answers === k);
					expect(has, `${a} + ${b ?? '–'}: ${k}`).toBe(NEEDS[k].test(kindsOf(a, b)));
				}
	});
});

describe('the facts the texts state', () => {
	it('the daily mean wing follows the species mix: thrushes (Turdidae) 0 % of July, 66 % of November', () => {
		const species = column('captures', 'species') as string[];
		const at = column('captures', 'caught_at') as string[];
		const wing = column('captures', 'wing_mm') as number[];
		const codes = column('species', 'code') as string[];
		const family = column('species', 'family') as string[];
		const thrush = new Set(codes.filter((_, i) => family[i] === 'Turdidae'));
		const month = (m: string) =>
			at.map((t, i) => (t.slice(5, 7) === m ? i : -1)).filter((i) => i >= 0);
		const share = (ix: number[]) => ix.filter((i) => thrush.has(species[i])).length / ix.length;
		const mean = (ix: number[]) => ix.reduce((a, i) => a + wing[i], 0) / ix.length;
		expect(Math.round(share(month('07')) * 100)).toBe(0);
		expect(Math.round(share(month('11')) * 100)).toBe(66);
		expect(Math.round(mean(month('07')))).toBe(64);
		expect(Math.round(mean(month('11')))).toBe(108);
	});

	it('heat map: N01 short-distance 573 the largest; only reed nets N07–N09 have more long- than short-distance; residents at most 61', () => {
		const cells = render(heatmapSpec).panels[0].cells;
		const v = (x: string, y: string) => cells.find((c) => c.x === x && c.y === y)?.value ?? 0;
		const top = cells.reduce((a, c) => (c.value > a.value ? c : a));
		expect([top.x, top.y, top.value]).toEqual(['N01', 'short-distance', 573]);
		const nets = [...new Set(cells.map((c) => c.x))].sort();
		expect(nets).toHaveLength(12);
		expect(nets.filter((n) => v(n, 'long-distance') > v(n, 'short-distance'))).toEqual([
			'N07',
			'N08',
			'N09'
		]);
		expect(Math.max(...nets.map((n) => v(n, 'resident')))).toBe(61);
		const habitat = Object.fromEntries(
			(column('nets', 'net_id') as string[]).map((n, i) => [n, column('nets', 'habitat')[i]])
		);
		expect(['N07', 'N08', 'N09'].map((n) => habitat[n])).toEqual(['reed', 'reed', 'reed']);
		expect(habitat.N01).toBe('garden');
	});

	it('the reed nets’ long-distance migrants: 91 % warblers; short-distance wings: a gap at 100–110 mm (6 birds), then the thrushes', () => {
		const [sp, net, wing] = [
			column('captures', 'species') as string[],
			column('captures', 'net_id') as string[],
			column('captures', 'wing_mm') as number[]
		];
		const codes = column('species', 'code') as string[];
		const info = (field: string) =>
			Object.fromEntries(codes.map((c, i) => [c, column('species', field)[i] as string]));
		const [strategy, family] = [info('strategy'), info('family')];
		const reed = sp.filter(
			(s, i) => ['N07', 'N08', 'N09'].includes(net[i]) && strategy[s] === 'long-distance'
		);
		const warblers = ['Acrocephalidae', 'Phylloscopidae', 'Sylviidae'];
		expect(
			Math.round((reed.filter((s) => warblers.includes(family[s])).length / reed.length) * 100)
		).toBe(91);
		const short = wing.filter((_, i) => strategy[sp[i]] === 'short-distance');
		const between = (a: number, b: number) => short.filter((w) => w >= a && w < b).length;
		expect(between(100, 110)).toBe(6);
		expect(between(110, 120)).toBe(485);
		expect(between(50, 100)).toBeGreaterThan(1500);
	});
});

describe('the heat map in four libraries', () => {
	it.each(LIBRARIES)('%s: the snippet is what the grammar engine writes for heatmapSpec', (lib) => {
		const g = codegen(heatmapSpec, lib);
		expect(g.ok && g.code).toBe(examples.heatmap[lib]);
	});
});

describe.skipIf(!hasVenvPython())('the panels, run in .venv', () => {
	const row = (name: string, dtype: string, n: number, kind: string) =>
		new RegExp(`^${name}\\s+${dtype.replace(/[[\]]/g, '\\$&')}\\s+${n}\\s+${kind}\\s*$`, 'm');

	it('kinds: dates, numbers and categories as the text says (capture_id a number, fat a category)', () => {
		const out = runSnippet(examples.kinds);
		expect(out).toMatch(row('capture_id', 'int64', 4499, 'number'));
		expect(out).toMatch(row('caught_at', 'datetime64[us]', 4200, 'date'));
		expect(out).toMatch(row('wing_mm', 'float64', 100, 'number'));
		expect(out).toMatch(row('mass_g', 'float64', 657, 'number'));
		expect(out).toMatch(row('net_id', 'str', 12, 'category'));
		expect(out).toMatch(row('fat', 'int64', 8, 'category'));
		expect(out).toMatch(row('recapture', 'bool', 2, 'category'));
		expect(out.match(/ number\s*$/gm)).toHaveLength(3);
		expect(out.match(/ date\s*$/gm)).toHaveLength(1);
	});

	it('TryThis: with > 5, fat counts as a number', () => {
		const code = examples.kinds.replace('nunique() > 20', 'nunique() > 5');
		expect(code).not.toBe(examples.kinds);
		const out = runSnippet(code);
		expect(out).toMatch(row('fat', 'int64', 8, 'number'));
		expect(out).toMatch(row('ringer', 'str', 5, 'category'));
	});

	it.each(['matplotlib', 'seaborn', 'plotly'] as const)(
		'%s draws 36 cells, the largest N01 short-distance 573',
		(lib) => {
			const fs = runFigures(examples.heatmap[lib]).figures[0].figspec as FigSpec;
			expect(fs.title).toBe('Captures per net and strategy');
			const cells = fs.panels[0].marks.find((m) => m.kind === 'rect')!.cells!;
			expect(cells).toHaveLength(36);
			const top = cells.reduce((a, c) => (c[2] > a[2] ? c : a));
			expect(top).toEqual(['N01', 'short-distance', 573]);
		}
	);

	it('TryThis: annot=True, fmt="d" writes the 36 counts into the cells, 573 among them', () => {
		const code = examples.heatmap.seaborn.replace(
			'sns.heatmap(table, ',
			'sns.heatmap(table, annot=True, fmt="d", '
		);
		expect(code).not.toBe(examples.heatmap.seaborn);
		const texts = JSON.parse(
			runSnippet(code + '\nimport json\nprint(json.dumps([t.get_text() for t in ax.texts]))')
				.trim()
				.split('\n')
				.at(-1)!
		) as string[];
		expect(texts).toHaveLength(36);
		expect(texts).toContain('573');
	});
});
