// Pins every number content.{en,de}.md and the lesson state: the bins seaborn picks, every bar, curve
// and step for all 14 states of the lesson (the code the lesson shows, run in .venv; bars and lines
// told apart by their tab10 colour), the y axis matplotlib gives each, the snippets' printouts and what
// each TryThis edit does; and that meta.docs covers every call.
import { describe, expect, it } from 'vitest';
import { docMembers, usedMembers } from '#lib/docs/index.ts';
import { hasVenvPython, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import meta from './meta.ts';
import {
	AT,
	EDGES,
	N,
	SPECIES,
	TOTAL,
	allStates,
	bars,
	code,
	densities,
	ecdfs,
	heightAt,
	total,
	wholeMm,
	WINGS,
	yAxis,
	type Species,
	type State
} from './wings.ts';

const S = (p: Partial<State>): State => ({
	func: 'histplot',
	bins: 'auto',
	stat: 'count',
	norm: 'common',
	...p
});

const TRY = {
	binwidth: ['discrete=True', 'binwidth=1'],
	bw: ['common_norm=True)', 'common_norm=True, bw_adjust=0.5)'],
	stack: ['common_norm=True, ax=axes[0]', 'common_norm=True, multiple="stack", ax=axes[0]']
} as const;

describe('the model', () => {
	it('264 chiffchaffs and 34 yellow-browed warblers, ringer RS left out', () => {
		expect(N).toEqual({ CHIFF: 264, YEBWA: 34 });
		expect(TOTAL).toBe(298);
	});

	it('auto bins: 14 of 0.857 mm from 51 to 63, and one of them holds no whole millimetre', () => {
		const e = EDGES.auto;
		expect(e.length - 1).toBe(14);
		expect(e[0]).toBe(51);
		expect(e.at(-1)).toBe(63);
		expect((e[1] - e[0]).toFixed(3)).toBe('0.857');
		const mm = wholeMm('auto');
		const empty = mm.findIndex((m) => m.length === 0);
		expect(mm.filter((m) => m.length === 0)).toHaveLength(1);
		expect([e[empty].toFixed(2), e[empty + 1].toFixed(2)]).toEqual(['56.14', '57.00']);
		expect(mm.every((m) => m.length <= 1)).toBe(true);
		// discrete: 13 bins, one per millimetre from 51 to 63
		expect(wholeMm('discrete')).toEqual(Array.from({ length: 13 }, (_, i) => [51 + i]));
	});

	it('counts: the tallest bars, and the bars at 55 mm', () => {
		const b = bars(S({ bins: 'discrete' }));
		const tallest = (sp: Species) =>
			b.filter((x) => x.species === sp).reduce((a, c) => (c.y > a.y ? c : a));
		expect([tallest('CHIFF').y, tallest('CHIFF').x0 + 0.5]).toEqual([48, 58]);
		expect([tallest('YEBWA').y, tallest('YEBWA').x0 + 0.5]).toEqual([15, 55]);
		expect([heightAt(S({}), 'CHIFF'), heightAt(S({}), 'YEBWA')]).toEqual([11, 15]);
		expect(AT).toBe(55);
	});

	it('percent at 55 mm: of all birds 3.7 and 5.0, of each species 4.2 and 44.1', () => {
		const at = (norm: 'common' | 'each') =>
			SPECIES.map((sp) => heightAt(S({ stat: 'percent', norm }), sp).toFixed(1));
		expect(at('common')).toEqual(['3.7', '5.0']);
		expect(at('each')).toEqual(['4.2', '44.1']);
	});

	it('what the heights add up to', () => {
		const t = (p: Partial<State>) => SPECIES.map((sp) => total(S(p), sp).toFixed(3));
		expect(t({})).toEqual(['264.000', '34.000']);
		expect(t({ stat: 'density' })).toEqual(['0.886', '0.114']);
		expect(t({ stat: 'density', norm: 'each' })).toEqual(['1.000', '1.000']);
		expect(t({ stat: 'percent' })).toEqual(['88.591', '11.409']);
		expect(t({ func: 'kdeplot' })).toEqual(['0.886', '0.114']);
		expect(t({ func: 'ecdfplot', stat: 'proportion' })).toEqual(['1.000', '1.000']);
		expect(t({ func: 'ecdfplot', stat: 'count' })).toEqual(['264.000', '34.000']);
	});

	it('the ratio at 55 mm: 1.36 in common, 10.6 each, 0.82 for the common KDE, 12.9 for the ECDF', () => {
		const r = (p: Partial<State>) => (heightAt(S(p), 'YEBWA') / heightAt(S(p), 'CHIFF')).toFixed(2);
		expect(r({})).toBe('1.36');
		expect(r({ stat: 'percent' })).toBe('1.36');
		expect(r({ stat: 'percent', norm: 'each' })).toBe('10.59');
		expect(r({ func: 'kdeplot' })).toBe('0.82');
		expect(r({ func: 'ecdfplot', stat: 'proportion' })).toBe('12.94');
		// 26 birds at 55 mm, 15 of them yellow-browed; 26 of 298 is 8.7 %
		expect(heightAt(S({}), 'CHIFF') + heightAt(S({}), 'YEBWA')).toBe(26);
		expect(((26 / TOTAL) * 100).toFixed(1)).toBe('8.7');
	});

	it('KDE peaks: 0.152 and 0.032 together, 0.171 and 0.282 each', () => {
		const peak = (norm: 'common' | 'each') =>
			densities(S({ func: 'kdeplot', norm })).map((c) =>
				Math.max(...c.points.map((p) => p.y)).toFixed(3)
			);
		expect(peak('common')).toEqual(['0.152', '0.032']);
		expect(peak('each')).toEqual(['0.171', '0.282']);
	});

	it('ECDF at 55 mm: 6 % of the chiffchaffs, 74 % of the yellow-browed', () => {
		const e = ecdfs(S({ func: 'ecdfplot', stat: 'proportion' }));
		expect(e.map((c) => c.at(55).toFixed(3))).toEqual(['0.057', '0.735']);
	});

	it('14 states, each with its own code line', () => {
		const states = allStates();
		expect(states).toHaveLength(14);
		expect(new Set(states.map(code)).size).toBe(14);
		expect(code(S({ bins: 'discrete', stat: 'density', norm: 'each' }))).toContain(
			'sns.histplot(warblers, x="wing_mm", hue="species", discrete=True, stat="density", common_norm=False)'
		);
	});
});

describe('docs', () => {
	it('meta.docs covers every call of the lesson code, the snippets and the TryThis edits', () => {
		const docs = meta.docs.flatMap(docMembers);
		const snippets = [
			...allStates().map(code),
			...Object.values(examples),
			examples.bins.replace(...TRY.binwidth),
			examples.shares.replace(...TRY.stack),
			code(S({ func: 'kdeplot' })).replace(...TRY.bw)
		];
		for (const s of snippets) for (const m of usedMembers(s)) expect(docs, m).toContain(m);
	});
});

// ---- Against seaborn ---------------------------------------------------------------------------------

const PROBE = String.raw`
import json as _json
import matplotlib.pyplot as _plt
import matplotlib.colors as _mc
_ax = _plt.gca()
_ax.figure.canvas.draw()
_name = {"#1f77b4": "CHIFF", "#ff7f0e": "YEBWA"}
_out = {"bars": [], "lines": [], "ylim": list(_ax.get_ylim()),
        "yticks": [t for t in _ax.get_yticks().tolist() if _ax.get_ylim()[0] - 1e-9 <= t <= _ax.get_ylim()[1] + 1e-9],
        "legend": [t.get_text() for t in _ax.get_legend().get_texts()]}
for p in _ax.patches:
    _out["bars"].append({"species": _name[_mc.to_hex(p.get_facecolor(), keep_alpha=False)],
                         "x0": p.get_x(), "x1": p.get_x() + p.get_width(), "y": float(p.get_height())})
for l in _ax.lines:
    xs = [float(x) for x in l.get_xdata()]
    _out["lines"].append({"species": _name[_mc.to_hex(l.get_color())],
                          "x": [x if x == x and abs(x) != float("inf") else None for x in xs],
                          "y": [float(y) for y in l.get_ydata()]})
print("@@" + _json.dumps(_out))
_plt.close("all")
`;

interface Probe {
	bars: { species: Species; x0: number; x1: number; y: number }[];
	lines: { species: Species; x: (number | null)[]; y: number[] }[];
	ylim: [number, number];
	yticks: number[];
	legend: string[];
}

describe.skipIf(!hasVenvPython())('seaborn draws what the lesson draws', () => {
	const states = allStates();
	const probes: Probe[] = runSnippet(states.map((s) => code(s) + PROBE).join('\n'))
		.split('\n')
		.filter((l) => l.startsWith('@@'))
		.map((l) => JSON.parse(l.slice(2)));

	it('all 14 states: bars, curves, steps, y limits and ticks', () => {
		expect(probes).toHaveLength(states.length);
		states.forEach((s, i) => {
			const p = probes[i];
			const at = code(s);
			expect(p.legend, at).toEqual([...SPECIES]);
			if (s.func === 'histplot') {
				const mine = bars(s);
				expect(p.bars.length, at).toBe(mine.length);
				for (const sp of SPECIES) {
					const theirs = p.bars.filter((b) => b.species === sp).sort((a, b) => a.x0 - b.x0);
					const ours = mine.filter((b) => b.species === sp);
					theirs.forEach((b, j) => {
						expect(b.x0, at).toBeCloseTo(ours[j].x0, 9);
						expect(b.x1, at).toBeCloseTo(ours[j].x1, 9);
						expect(b.y, at).toBeCloseTo(ours[j].y, 9);
					});
				}
			} else if (s.func === 'kdeplot') {
				for (const c of densities(s)) {
					const l = p.lines.find((x) => x.species === c.species)!;
					expect(l.y.length, at).toBe(c.points.length);
					l.y.forEach((y, j) => {
						expect(l.x[j], at).toBeCloseTo(c.points[j].x, 9);
						expect(y, at).toBeCloseTo(c.points[j].y, 9);
					});
				}
			} else {
				for (const c of ecdfs(s)) {
					const l = p.lines.find((x) => x.species === c.species)!;
					// seaborn starts at −inf with 0, then one point per bird, drawn steps-post.
					expect(l.x[0], at).toBeNull();
					expect(l.y.length - 1, at).toBe(N[c.species]);
					const k = s.stat === 'count' ? 1 : 1 / N[c.species];
					expect(l.x.slice(1), at).toEqual([...WINGS[c.species]].sort((a, b) => a - b));
					l.y.slice(1).forEach((y, j) => expect(y, at).toBeCloseTo((j + 1) * k, 9));
					expect(l.y.at(-1), at).toBeCloseTo(total(s, c.species), 9);
				}
			}
			expect(p.ylim[0], at).toBe(0);
			expect(p.ylim[1], at).toBeCloseTo(yAxis(s).domain[1], 9);
			expect(p.yticks.length, at).toBe(yAxis(s).ticks.length);
			p.yticks.forEach((t, j) => expect(t, at).toBeCloseTo(yAxis(s).ticks[j], 9));
		});
	});

	it('the bins snippet: 14 edges of 0.857 mm, the one empty bin, then one bar per mm', () => {
		const out = runSnippet(examples.bins);
		expect(out).toContain('bin width: 0.857 mm');
		expect(out).toContain('56.14 to 57.00: []');
		expect(out).toContain('54.43 to 55.29: [55]');
		expect(
			out
				.trim()
				.split('\n')
				.filter((l) => / to /.test(l))
		).toHaveLength(14);
	});

	it('the shares snippet: birds per mm, then each share at 55 mm', () => {
		const out = runSnippet(examples.shares);
		expect(out).toMatch(
			/species\s+CHIFF\s+YEBWA\nof all 298 birds\s+3\.7\s+5\.0\nof each species\s+4\.2\s+44\.1/
		);
	});

	it('TryThis: binwidth=1 gives 12 bars, the last one 62 and 63 mm (26 chiffchaffs)', () => {
		const out = runSnippet(
			examples.bins.replace(...TRY.binwidth) +
				'\nprint("@@", [(round(p.get_x()), round(p.get_height())) for p in axes[1].patches if p.get_x() >= 61.5])'
		);
		expect(out).toContain('@@ [(62, 0), (62, 26)]');
	});

	it('TryThis: bw_adjust=0.5 puts a bump on every whole millimetre of the chiffchaffs', () => {
		const out = runSnippet(
			code(S({ func: 'kdeplot' })).replace(...TRY.bw) +
				String.raw`
import matplotlib.pyplot as plt
for l in plt.gca().lines:
    x, y = l.get_xdata(), l.get_ydata()
    print("@@", [round(x[i]) for i in range(1, len(y) - 1) if y[i] > y[i - 1] and y[i] > y[i + 1]])`
		);
		const peaks = out.split('\n').filter((l) => l.startsWith('@@'));
		expect(peaks).toContain('@@ [53, 55, 56, 57, 58, 59, 60, 61, 62, 63]');
	});

	it('TryThis: multiple="stack" puts the yellow-browed on top; 55 mm reaches 8.7 %', () => {
		const out = runSnippet(
			examples.shares.replace(...TRY.stack) +
				'\nprint("@@", round(max(p.get_y() + p.get_height() for p in axes[0].patches if p.get_x() == 54.5), 1))'
		);
		expect(out).toContain('@@ 8.7');
	});
});
