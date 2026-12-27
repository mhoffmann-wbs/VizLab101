// Pins every number content.{en,de}.md and the lesson state: the three species, the fits, the t
// quantiles, the band at the mean and at the ends, how many birds each band holds; against seaborn
// every point, every point of the fitted line and the axes in all 12 states, and the bootstrap band
// against the lesson's t-band for five seeds; the snippets' printouts and what each TryThis edit does;
// and that meta.docs covers every call.
import { describe, expect, it } from 'vitest';
import { docMembers, usedMembers } from '#lib/docs/index.ts';
import { hasVenvPython, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import meta from './meta.ts';
import {
	BIRDS,
	FITS,
	SPECIES,
	allStates,
	bands,
	call,
	ciAtMean,
	code,
	domains,
	grid,
	inside,
	refits,
	shortest,
	tQuantile,
	ticks,
	type State
} from './fits.ts';

const TRY = {
	seed: ['scatter=False, ax=ax)', 'scatter=False, seed=0, ax=ax)'],
	ci68: ['y="mass_g")', 'y="mass_g", ci=68)']
} as const;
const wheat1: State = { species: 'WHEAT', order: 1, ci: 95 };

describe('the model', () => {
	it('three species: 323 blackcaps, 81 redstarts, 27 wheatears', () => {
		expect(SPECIES.map((s) => BIRDS[s].length)).toEqual([323, 81, 27]);
	});

	it('t quantiles as in the tables', () => {
		expect(tQuantile(0.975, 1).toFixed(3)).toBe('12.706');
		expect(tQuantile(0.975, 10).toFixed(3)).toBe('2.228');
		expect(tQuantile(0.975, 25).toFixed(4)).toBe('2.0595');
	});

	it('slopes 0.42, 0.32 and 0.44 g per mm; the birds spread about 1.1–1.4 g', () => {
		expect(SPECIES.map((s) => FITS[s][1].beta[1].toFixed(2))).toEqual(['0.42', '0.32', '0.44']);
		expect(SPECIES.map((s) => Math.sqrt(FITS[s][1].s2).toFixed(2))).toEqual([
			'1.29',
			'1.13',
			'1.40'
		]);
	});

	it('the band at the mean wing: ±0.14, ±0.25, ±0.56 g; three times as wide at the ends', () => {
		expect(SPECIES.map((s) => ciAtMean(s, 1).toFixed(2))).toEqual(['0.14', '0.25', '0.56']);
		const b = bands('BLACA', 1);
		expect([b[0].ci.toFixed(2), b[99].ci.toFixed(2)]).toEqual(['0.41', '0.43']);
		const w2 = bands('WHEAT', 2);
		expect([w2[0].ci.toFixed(2), bands('WHEAT', 1)[0].ci.toFixed(2)]).toEqual(['2.57', '1.48']);
	});

	it('inside the band: 31 of 323 blackcaps, 18 of 81 redstarts, 11 of 27 wheatears', () => {
		expect(SPECIES.map((s) => inside(s, 1))).toEqual([
			{ ci: 31, pi: 308 },
			{ ci: 18, pi: 79 },
			{ ci: 11, pi: 25 }
		]);
		// the prediction band at the mean: ±2.54 g for the blackcaps
		expect(bands('BLACA', 1)[50].pi.toFixed(2)).toBe('2.54');
	});

	it('the lesson’s refits scatter around the line, no wider than the band at the mean', () => {
		const rs = refits('BLACA', 1, 200);
		const mid = 50;
		const ys = rs.map((r) => r[mid]).sort((a, b) => a - b);
		const spread = (ys[194] - ys[5]) / 2;
		expect(spread / bands('BLACA', 1)[mid].ci).toBeGreaterThan(0.8);
		expect(spread / bands('BLACA', 1)[mid].ci).toBeLessThan(1.2);
	});

	it('one wheatear at 92 mm: a resample leaves it out 36 % of the time', () => {
		const sh = shortest('WHEAT');
		expect([sh.wing, sh.birds]).toEqual([92, 1]);
		expect(sh.missed).toBeCloseTo((26 / 27) ** 27, 12);
		expect((shortest('WHEAT').missed * 100).toFixed(0)).toBe('36');
	});

	it('12 states, each with its own code', () => {
		expect(allStates()).toHaveLength(12);
		expect(new Set(allStates().map(code)).size).toBe(12);
		expect(call({ species: 'WHEAT', order: 2, ci: 'None' })).toBe(
			'sns.regplot(birds, x="wing_mm", y="mass_g", order=2, ci=None)'
		);
	});
});

describe('docs', () => {
	it('meta.docs covers every call of the lesson code, the snippets and the TryThis edits', () => {
		const docs = meta.docs.flatMap(docMembers);
		const snippets = [...allStates().map(code), ...Object.values(examples)];
		for (const s of snippets) for (const m of usedMembers(s)) expect(docs, m).toContain(m);
	});
});

// ---- Against seaborn ---------------------------------------------------------------------------------

const PROBE = String.raw`
import json as _json
import numpy as _np
import matplotlib.pyplot as _plt
_ax = _plt.gca()
_line = _ax.lines[0]
_bands = [c for c in _ax.collections if type(c).__name__ != "PathCollection"]
_out = {"xy": _ax.collections[0].get_offsets().tolist(),
        "line": [_line.get_xdata().tolist(), _line.get_ydata().tolist()],
        "band": _bands[0].get_paths()[0].vertices.tolist() if _bands else None,
        "xlim": list(_ax.get_xlim()), "ylim": list(_ax.get_ylim()),
        "xticks": _ax.get_xticks().tolist(), "yticks": _ax.get_yticks().tolist()}
print("@@" + _json.dumps(_out))
_plt.close("all")
`;

interface Probe {
	xy: [number, number][];
	line: [number[], number[]];
	band: [number, number][] | null;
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

/** Half-width of a fill_between band at each grid x: half the distance of its two vertices there. */
function halfWidths(band: [number, number][], xs: number[]): number[] {
	return xs.map((x) => {
		const ys = band.filter(([vx]) => Math.abs(vx - x) < 1e-9).map(([, y]) => y);
		return (Math.max(...ys) - Math.min(...ys)) / 2;
	});
}

describe.skipIf(!hasVenvPython())('seaborn draws what the lesson draws', () => {
	const states = allStates();
	const ps = probes(runSnippet(states.map((s) => code(s) + PROBE).join('\n')));

	it('all 12 states: every bird, and the fitted line on 100 points from wing to wing', () => {
		expect(ps).toHaveLength(states.length);
		states.forEach((s, k) => {
			const at = `${s.species} ${call(s)}`;
			const p = ps[k];
			expect(p.xy, at).toEqual(BIRDS[s.species].map((b) => [b.wing_mm, b.mass_g]));
			const xs = grid(BIRDS[s.species]);
			const f = FITS[s.species][s.order];
			expect(p.line[0], at).toHaveLength(100);
			p.line[0].forEach((x, i) => expect(x, at).toBeCloseTo(xs[i], 9));
			p.line[1].forEach((y, i) => expect(y, at).toBeCloseTo(f.at(xs[i]), 8));
			expect(p.band === null, at).toBe(s.ci === 'None');
		});
	});

	it('ci=None: the axes as matplotlib pads points and line', () => {
		states.forEach((s, k) => {
			if (s.ci !== 'None') return;
			const d = domains(s);
			d.x.forEach((v, j) => expect(ps[k].xlim[j]).toBeCloseTo(v, 9));
			d.y.forEach((v, j) => expect(ps[k].ylim[j]).toBeCloseTo(v, 9));
			const inside = (ts: number[], [lo, hi]: [number, number]) =>
				ts.filter((t) => t >= lo - 1e-9 && t <= hi + 1e-9);
			expect(inside(ps[k].xticks, ps[k].xlim)).toEqual(ticks(s).x);
			expect(inside(ps[k].yticks, ps[k].ylim)).toEqual(ticks(s).y);
		});
	});

	// seaborn's band is a bootstrap: random unless seeded. Five seeds per state against the t-band.
	const SEEDS = [0, 1, 2, 3, 4];
	const ciStates = states.filter((s) => s.ci === 95);
	const seeded = probes(
		runSnippet(
			ciStates
				.flatMap((s) => SEEDS.map((seed) => code(s).replace(/\)\n$/, `, seed=${seed})\n`) + PROBE))
				.join('\n')
		)
	);
	const ratios = ciStates.map((s, k) => {
		const xs = grid(BIRDS[s.species]);
		const t = bands(s.species, s.order);
		return SEEDS.map((_, j) =>
			halfWidths(seeded[k * SEEDS.length + j].band!, xs).map((h, i) => h / t[i].ci)
		);
	});
	const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

	it('the bootstrap band: within 15 % of the t-band at its median, every seed, every state', () => {
		ratios.forEach((perSeed, k) =>
			perSeed.forEach((r, j) => {
				const at = `${call(ciStates[k])} ${ciStates[k].species} seed=${SEEDS[j]}`;
				expect(median(r), at).toBeGreaterThan(0.85);
				expect(median(r), at).toBeLessThan(1.15);
			})
		);
	});

	it('27 wheatears with order=2: at the ends the bootstrap band swings up to twice the t-band', () => {
		const k = ciStates.findIndex((s) => s.species === 'WHEAT' && s.order === 2);
		expect(Math.max(...ratios[k].flat())).toBeGreaterThan(1.9);
		const k1 = ciStates.findIndex((s) => s.species === 'BLACA' && s.order === 1);
		expect(Math.max(...ratios[k1].flat())).toBeLessThan(1.15);
	});

	it('the spread snippet: slope and the birds’ spread per species', () => {
		const out = runSnippet(examples.spread);
		expect(out).toContain('BLACA: 323 birds, 0.42 g per mm, birds spread 1.29 g');
		expect(out).toContain('REDST:  81 birds, 0.32 g per mm, birds spread 1.12 g');
		expect(out).toContain('WHEAT:  27 birds, 0.44 g per mm, birds spread 1.38 g');
	});

	it('the runs snippet: three bands that differ; TryThis seed=0 makes them one', () => {
		const lines = (src: string) =>
			runSnippet(src)
				.split('\n')
				.filter((l) => l.startsWith('run '))
				.map((l) => l.replace(/^run \d: /, ''));
		const free = lines(examples.runs);
		expect(free).toHaveLength(3);
		expect(new Set(free).size).toBeGreaterThan(1);
		const fixed = lines(examples.runs.replace(...TRY.seed));
		expect(new Set(fixed).size).toBe(1);
		// The t-band of the wheatears reaches about as far as the bootstrap bands.
		const b = bands('WHEAT', 1);
		const lo = Math.min(...b.map((p) => p.y - p.ci));
		const hi = Math.max(...b.map((p) => p.y + p.ci));
		expect([lo.toFixed(1), hi.toFixed(1)]).toEqual(['23.5', '30.7']);
		expect(fixed[0]).toMatch(/^band from 23\.\d\d to 30\.\d\d g$/);
	});

	it('TryThis: ci=68 → a band about half as wide (0.27 against 0.56 g at the mean)', () => {
		const p = probes(
			runSnippet(
				code(wheat1)
					.replace(...TRY.ci68)
					.replace(/\)\n$/, ', seed=0)\n') + PROBE
			)
		)[0];
		const xs = grid(BIRDS.WHEAT);
		const h = halfWidths(p.band!, xs);
		const f = FITS.WHEAT[1];
		const t68 = tQuantile(0.84, f.n - 2) * f.se(f.x0);
		expect(t68.toFixed(2)).toBe('0.27');
		expect(Math.abs(h[50] / t68 - 1)).toBeLessThan(0.2);
	});
});
