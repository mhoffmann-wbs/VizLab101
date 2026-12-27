// Pins every number content.{en,de}.md and the lesson state: the blackcaps and their levels, the
// correlations, every point's colour, area and marker in all 48 states, the legend's title and texts,
// the axes; the contrast of the lightest colours; the snippets' printouts and what each TryThis edit
// does; and that meta.docs covers every call.
import { describe, expect, it } from 'vitest';
import { docMembers, usedMembers } from '#lib/docs/index.ts';
import { hasVenvPython, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import meta from './meta.ts';
import {
	BIRDS,
	CUBEHELIX,
	CUBEHELIX_55,
	X_DOMAIN,
	X_TICKS,
	Y_DOMAIN,
	Y_TICKS,
	allStates,
	areaOf,
	call,
	code,
	combinations,
	count,
	legend,
	legendTexts,
	levels,
	onWhite,
	pearson,
	points,
	type State
} from './blackcaps.ts';

const st = (hue: State['hue'], size: State['size'], style: State['style']): State => ({
	hue,
	size,
	style
});
const TRY = {
	sizes: ['size="fat")', 'size="fat", sizes=(20, 200))'],
	sizeOrder: ['size="sex")', 'size="sex", size_order=["F", "M"])'],
	viridis: ['palette="ch:light=.55"', 'palette="viridis"']
} as const;

describe('the model', () => {
	it('323 blackcaps: 54 at fat 0, 149 males and 174 females, 95 adults and 228 first-years', () => {
		expect(BIRDS).toHaveLength(323);
		expect(levels('fat')).toEqual([0, 1, 2, 3, 4, 5]);
		expect(levels('fat').map((f) => count('fat', f))).toEqual([54, 83, 98, 64, 20, 4]);
		// Order of first appearance: the first blackcap in the file is an adult male.
		expect(levels('sex')).toEqual(['M', 'F']);
		expect(levels('age')).toEqual(['adult', 'first-year']);
		expect([count('sex', 'M'), count('sex', 'F')]).toEqual([149, 174]);
		expect([count('age', 'adult'), count('age', 'first-year')]).toEqual([95, 228]);
		const w = BIRDS.map((b) => b.wing_mm);
		const m = BIRDS.map((b) => b.mass_g);
		expect([Math.min(...w), Math.max(...w), Math.min(...m), Math.max(...m)]).toEqual([
			69, 80, 15.8, 23.8
		]);
	});

	it('mass goes with wing (r 0.54) and fat (0.70); wing and fat not at all (0.01)', () => {
		expect(
			pearson(
				(b) => b.wing_mm,
				(b) => b.mass_g
			).toFixed(2)
		).toBe('0.54');
		expect(
			pearson(
				(b) => b.fat,
				(b) => b.mass_g
			).toFixed(2)
		).toBe('0.70');
		expect(
			pearson(
				(b) => b.wing_mm,
				(b) => b.fat
			).toFixed(2)
		).toBe('0.01');
	});

	it('size: 18 to 72 pt² for fat 0 to 5; a category gets 72 for its first level', () => {
		expect(levels('fat').map((f) => areaOf('fat', f).toFixed(1))).toEqual([
			'18.0',
			'28.8',
			'39.6',
			'50.4',
			'61.2',
			'72.0'
		]);
		expect([areaOf('sex', 'M'), areaOf('sex', 'F')]).toEqual([72, 18]);
		expect([areaOf('age', 'adult'), areaOf('age', 'first-year')]).toEqual([72, 18]);
	});

	it('contrast on white: fat 0 at 1.44:1 by default, 3.53:1 with light=.55', () => {
		expect(onWhite(CUBEHELIX[0]).toFixed(2)).toBe('1.44');
		expect(onWhite(CUBEHELIX[5]).toFixed(2)).toBe('15.36');
		expect(onWhite(CUBEHELIX_55[0]).toFixed(2)).toBe('3.53');
		expect(onWhite('#fde725').toFixed(2)).toBe('1.26');
	});

	it('48 states, each with its own code; up to 24 combinations and 13 legend entries', () => {
		expect(allStates()).toHaveLength(48);
		expect(new Set(allStates().map(code)).size).toBe(48);
		const all3 = st('fat', 'sex', 'age');
		expect(call(all3)).toBe(
			'sns.scatterplot(blackcaps, x="wing_mm", y="mass_g", hue="fat", size="sex", style="age")'
		);
		expect(combinations(all3)).toBe(24);
		expect(legendTexts(all3)).toHaveLength(13);
		expect(combinations(st('sex', 'none', 'sex'))).toBe(2);
		expect(legend(st('sex', 'none', 'sex')).title).toBe('sex');
	});
});

describe('docs', () => {
	it('meta.docs covers every call of the lesson code, the snippets and the TryThis edits', () => {
		const docs = meta.docs.flatMap(docMembers);
		const snippets = [
			...allStates().map(code),
			...Object.values(examples),
			code(st('none', 'sex', 'none')).replace(...TRY.sizeOrder)
		];
		for (const s of snippets) for (const m of usedMembers(s)) expect(docs, m).toContain(m);
	});
});

// ---- Against seaborn ---------------------------------------------------------------------------------

const PROBE = String.raw`
import json as _json
import numpy as _np
import matplotlib.pyplot as _plt
from matplotlib.colors import to_hex as _hex
from matplotlib.markers import MarkerStyle as _MS
def _verts(m):
    s = _MS(m)
    return s.get_path().transformed(s.get_transform()).vertices
def _marker(p):
    for m in ("o", "X"):
        v = _verts(m)
        if len(p.vertices) == len(v) and _np.allclose(p.vertices, v):
            return m
    return "?"
_ax = _plt.gca()
_pc = _ax.collections[0]
_leg = _ax.get_legend()
_out = {"xy": _pc.get_offsets().tolist(),
        "colours": [_hex(c) for c in _pc.get_facecolor()],
        "areas": _pc.get_sizes().tolist(),
        "markers": [_marker(p) for p in _pc.get_paths()],
        "title": _leg.get_title().get_text() if _leg else None,
        "texts": [t.get_text() for t in _leg.get_texts()] if _leg else [],
        "handles": [[_hex(h.get_markerfacecolor()), h.get_markersize() ** 2, h.get_marker()]
                    for h in _leg.legend_handles] if _leg else [],
        "xlim": list(_ax.get_xlim()), "ylim": list(_ax.get_ylim()),
        "xticks": _ax.get_xticks().tolist(), "yticks": _ax.get_yticks().tolist()}
print("@@" + _json.dumps(_out))
_plt.close("all")
`;

interface Probe {
	xy: [number, number][];
	colours: string[];
	areas: number[];
	markers: string[];
	title: string | null;
	texts: string[];
	/** Per legend entry: marker colour, area (pt²) and marker; a column's name has marker "". */
	handles: [string, number, string][];
	xlim: [number, number];
	ylim: [number, number];
	xticks: number[];
	yticks: number[];
}

const probes = (src: string): Probe[] =>
	src
		.split('\n')
		.filter((l) => l.startsWith('@@'))
		.map((l) => JSON.parse(l.slice(2)));

/** matplotlib keeps one value for all points when it doesn't vary. */
const each =
	<T>(xs: T[]) =>
	(i: number) =>
		xs[xs.length === 1 ? 0 : i];

describe.skipIf(!hasVenvPython())('seaborn draws what the lesson draws', () => {
	const states = allStates();
	const ps = probes(runSnippet(states.map((s) => code(s) + PROBE).join('\n')));

	it('all 48 states: every point’s position, colour, area and marker', () => {
		expect(ps).toHaveLength(states.length);
		states.forEach((s, k) => {
			const at = call(s);
			const p = ps[k];
			const mine = points(s);
			expect(p.xy, at).toEqual(mine.map((q) => [q.x, q.y]));
			const [colour, area, marker] = [each(p.colours), each(p.areas), each(p.markers)];
			mine.forEach((q, i) => {
				expect(colour(i), at).toBe(q.colour);
				expect(area(i), at).toBeCloseTo(q.area, 9);
				expect(marker(i), at).toBe(q.marker);
			});
		});
	});

	it('all 48 states: the legend’s title, texts and every entry’s colour, area and marker', () => {
		states.forEach((s, k) => {
			const at = call(s);
			const cols = new Set([s.hue, s.size, s.style].filter((c) => c !== 'none'));
			if (cols.size === 0) return expect(ps[k].title, at).toBeNull();
			expect(ps[k].title, at).toBe(legend(s).title);
			expect(ps[k].texts, at).toEqual(legendTexts(s));
			const { groups } = legend(s);
			const entries = ps[k].handles.filter(([, , m]) => m !== '');
			expect(entries, at).toHaveLength(groups.flatMap((g) => g.entries).length);
			groups
				.flatMap((g) => g.entries)
				.forEach((e, i) => {
					expect(entries[i][0], `${at} ${e.level}`).toBe(e.colour);
					expect(entries[i][1], `${at} ${e.level}`).toBeCloseTo(e.area, 9);
					expect(entries[i][2], `${at} ${e.level}`).toBe(e.marker);
				});
		});
	});

	it('the axes: 68.45–80.55 mm and 15.4–24.2 g, as matplotlib pads the data', () => {
		const p = ps[0];
		X_DOMAIN.forEach((v, j) => expect(p.xlim[j]).toBeCloseTo(v, 9));
		Y_DOMAIN.forEach((v, j) => expect(p.ylim[j]).toBeCloseTo(v, 9));
		expect(X_DOMAIN.map((v) => v.toFixed(2))).toEqual(['68.45', '80.55']);
		expect(Y_DOMAIN.map((v) => v.toFixed(1))).toEqual(['15.4', '24.2']);
		const inside = (ts: number[], [lo, hi]: [number, number]) =>
			ts.filter((t) => t >= lo - 1e-9 && t <= hi + 1e-9);
		expect(inside(p.xticks, p.xlim)).toEqual(X_TICKS);
		expect(inside(p.yticks, p.ylim)).toEqual(Y_TICKS);
	});

	it('the mapping snippet prints colour and area per fat score', () => {
		const out = runSnippet(examples.mapping);
		levels('fat').forEach((f, i) =>
			expect(out).toMatch(
				new RegExp(`^\\s*${f} ${CUBEHELIX[i]}\\s+${areaOf('fat', f).toFixed(1)}\\s*$`, 'm')
			)
		);
	});

	it('the better snippet: fat 0 in #b77495, sex as circles and crosses', () => {
		const p = probes(runSnippet(examples.better + PROBE))[0];
		const fatOf = BIRDS.map((b) => b.fat);
		levels('fat').forEach((f, i) =>
			expect(p.colours[fatOf.indexOf(f as number)]).toBe(CUBEHELIX_55[i])
		);
		expect(new Set(p.markers)).toEqual(new Set(['o', 'X']));
		expect(p.texts).toEqual(['fat', '0', '1', '2', '3', '4', '5', 'sex', 'M', 'F']);
	});

	it('TryThis: sizes=(20, 200) → 20 to 200 pt², fat 0 still not 0', () => {
		const out = runSnippet(examples.mapping.replace(...TRY.sizes));
		expect(out).toMatch(/^\s*0 #edd1cb\s+20\.0\s*$/m);
		expect(out).toMatch(/^\s*5 #2d1e3e\s+200\.0\s*$/m);
	});

	it('TryThis: size_order=["F", "M"] makes the females the large ones', () => {
		const p = probes(
			runSnippet(code(st('none', 'sex', 'none')).replace(...TRY.sizeOrder) + PROBE)
		)[0];
		BIRDS.forEach((b, i) => expect(p.areas[i]).toBe(b.sex === 'F' ? 72 : 18));
	});

	it('TryThis: viridis puts the faint end on fat 5 (#fde725)', () => {
		const p = probes(runSnippet(examples.better.replace(...TRY.viridis) + PROBE))[0];
		const i5 = BIRDS.findIndex((b) => b.fat === 5);
		const i0 = BIRDS.findIndex((b) => b.fat === 0);
		expect([p.colours[i0], p.colours[i5]]).toEqual(['#440154', '#fde725']);
	});
});
