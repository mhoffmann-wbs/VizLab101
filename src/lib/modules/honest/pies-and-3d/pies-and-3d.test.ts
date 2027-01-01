// Pins every number content.{en,de}.md and the lesson state: the captures per habitat (against pandas),
// the geometry of the tilted pie (the flat pie keeps every share, the top faces keep them at any tilt,
// angles and ink swing with the rotation: the ranges and the rotations where reed looks bigger), the
// lesson's start (240°), matplotlib's pie defaults, the honest bars in four libraries (Altair's from
// headless Vega), and the TryThis edits.
import { describe, expect, it } from 'vitest';
import type { TopLevelSpec } from 'vega-lite';
import { vegaFigure } from '#lib/gg/vega.ts';
import type { FigSpec } from '#lib/python/figspec.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import { COUNTS, FLAT, HABITATS, SHARE, TILTED, TOTAL, wedges, type Habitat } from './pie3d.ts';

const r1 = (v: number) => Math.round(v * 1000) / 10;
const sweep = (view: { elevation: number; depth: number }, step = 1) =>
	Array.from({ length: 360 / step }, (_, k) => wedges({ ...view, rotation: k * step }));
const range = (all: ReturnType<typeof wedges>[], h: Habitat, key: 'inkShare' | 'angleShare') => {
	const v = all.map((ws) => ws.find((w) => w.habitat === h)![key]);
	return [r1(Math.min(...v)), r1(Math.max(...v))];
};

describe('the habitats', () => {
	it('garden 2,051, scrub 1,060, reed 994, dune 394 of 4,499; scrub 66 more than reed', () => {
		expect(COUNTS).toEqual({ garden: 2051, scrub: 1060, reed: 994, dune: 394 });
		expect(TOTAL).toBe(4499);
		expect(HABITATS.map((h) => r1(SHARE[h]))).toEqual([45.6, 23.6, 22.1, 8.8]);
		expect(COUNTS.scrub - COUNTS.reed).toBe(66);
	});
});

describe('the pie', () => {
	it('flat: angles and ink are the shares, whatever the rotation', () => {
		for (const rotation of [0, 77, 240])
			for (const w of wedges({ ...FLAT, rotation })) {
				expect(w.angleShare).toBeCloseTo(SHARE[w.habitat], 12);
				expect(w.inkShare).toBeCloseTo(SHARE[w.habitat], 12);
				expect(w.wall).toBe(0);
			}
	});

	it('tilted: the top faces keep the shares; angles and ink sum to one', () => {
		for (const ws of sweep(TILTED, 15)) {
			const tops = ws.reduce((a, w) => a + w.top, 0);
			for (const w of ws) expect(w.top / tops).toBeCloseTo(SHARE[w.habitat], 12);
			expect(ws.reduce((a, w) => a + w.angleShare, 0)).toBeCloseTo(1, 12);
			expect(ws.reduce((a, w) => a + w.inkShare, 0)).toBeCloseTo(1, 12);
		}
	});

	it('a rim only at the front: the whole front rim is 2 wide', () => {
		for (const ws of sweep(TILTED, 15)) {
			const widths = ws.flatMap((w) =>
				w.rims.map(([p, q]) => Math.sin((p * Math.PI) / 180) - Math.sin((q * Math.PI) / 180))
			);
			expect(widths.reduce((a, b) => a + b, 0)).toBeCloseTo(2, 9);
		}
	});

	it('at 240°: reed 30.9 % of the ink, scrub 20.9 %; angles 32.0 and 13.7 %', () => {
		const ws = wedges({ ...TILTED, rotation: 240 });
		const of = (h: Habitat) => ws.find((w) => w.habitat === h)!;
		expect([r1(of('reed').inkShare), r1(of('scrub').inkShare)]).toEqual([30.9, 20.9]);
		expect([r1(of('reed').angleShare), r1(of('scrub').angleShare)]).toEqual([32.0, 13.7]);
	});

	it('turned through a full circle: the ranges of ink and angle, reed bigger at 139 of 360', () => {
		const all = sweep(TILTED);
		expect(range(all, 'scrub', 'inkShare')).toEqual([18.5, 33.0]);
		expect(range(all, 'reed', 'inkShare')).toEqual([17.3, 31.1]);
		expect(range(all, 'garden', 'inkShare')).toEqual([35.7, 57.1]);
		expect(range(all, 'dune', 'inkShare')).toEqual([6.9, 12.7]);
		expect(range(all, 'scrub', 'angleShare')).toEqual([13.6, 34.1]);
		expect(all.filter((ws) => ws[2].inkShare > ws[1].inkShare)).toHaveLength(139);
	});

	it('TryThis: steeper (18°), dune gets up to 14.8 % of the ink, at 195° on the slider', () => {
		const all = sweep({ elevation: 18, depth: TILTED.depth }, 5);
		const dune = all.map((ws) => ws[3].inkShare);
		const max = Math.max(...dune);
		expect([r1(max), dune.indexOf(max) * 5]).toEqual([14.8, 195]);
	});
});

describe.skipIf(!hasVenvPython())('the panels, run in .venv', () => {
	it('pandas: the counts, the shares, 66', () => {
		const out = runSnippet(examples.numbers);
		for (const [h, n, p] of [
			['garden', 2051, 45.6],
			['scrub', 1060, 23.6],
			['reed', 994, 22.1],
			['dune', 394, 8.8]
		])
			expect(out).toMatch(new RegExp(`${h}\\s+${n}[\\s\\S]*${h}\\s+${p}`));
		expect(out.trim().split('\n').at(-1)).toBe('66');
	});

	it('matplotlib pie: four wedges with the shares, from 3 o’clock counterclockwise, shares written on', () => {
		const fs = runFigures(examples.pie).figures[0].figspec as FigSpec;
		const arc = fs.panels[0].marks[0];
		expect(arc.kind).toBe('arc');
		arc.shares!.forEach((s, i) => expect(s).toBeCloseTo(SHARE[HABITATS[i]], 6));
		expect(fs.notes).toContain('23.6 %');
		const out = runSnippet(
			examples.pie.replace('plt.show()', '') +
				'\nprint([(round(float(w.theta1), 1), round(float(w.theta2), 1)) for w in ax.patches[:2]])'
		);
		expect(out.trim().split('\n').at(-1)).toBe('[(0.0, 164.1), (164.1, 248.9)]');
	});

	it('TryThis: startangle=90, counterclock=False starts at 12 o’clock, clockwise', () => {
		const code = examples.pie.replace(
			'autopct="%.1f %%"',
			'autopct="%.1f %%", startangle=90, counterclock=False'
		);
		expect(code).not.toBe(examples.pie);
		const out = runSnippet(
			code.replace('plt.show()', '') +
				'\nprint([(round(float(w.theta1), 1), round(float(w.theta2), 1)) for w in ax.patches[:1]])'
		);
		expect(out.trim().split('\n').at(-1)).toBe('[(-74.1, 90.0)]');
	});

	const BARS = HABITATS.map((h) => [h, 0, 100 * SHARE[h]]);

	it.each(['matplotlib', 'seaborn', 'plotly'] as const)(
		'%s: four bars, largest at the top, the shares',
		(lib) => {
			const fs = runFigures(examples.libraries[lib]).figures[0].figspec as FigSpec;
			const bars = fs.panels[0].marks.find((m) => m.kind === 'bar')!;
			bars.bars!.forEach((b, i) => {
				expect(b[0]).toBe(BARS[i][0]);
				expect(b[2] as number).toBeCloseTo(BARS[i][2] as number, 9);
			});
			expect(fs.y.categories).toEqual([...HABITATS]);
			expect(fs.title).toBe('The garden nets caught almost half of the birds');
		}
	);

	it('matplotlib and seaborn write the shares on the bars', () => {
		for (const lib of ['matplotlib', 'seaborn'] as const) {
			const out = runSnippet(
				examples.libraries[lib].replace('plt.show()', '') +
					'\nimport matplotlib.pyplot as plt\nprint([t.get_text() for t in plt.gca().texts])'
			);
			expect(out.trim().split('\n').at(-1), lib).toBe("['45.6 %', '23.6 %', '22.1 %', '8.8 %']");
		}
	});

	it('Altair: sort=None keeps value_counts order (figspec and headless Vega)', async () => {
		const f = runFigures(examples.libraries.altair).figures[0] as {
			spec: string;
			figspec?: FigSpec;
		};
		expect(f.figspec!.y.categories).toEqual([...HABITATS]);
		const v = await vegaFigure(JSON.parse(f.spec) as TopLevelSpec);
		expect(v.y.domain).toEqual([...HABITATS]);
		const bars = v.panels[0].marks[0].bars!;
		bars.forEach((b, i) => expect(b[2] as number).toBeCloseTo(BARS[i][2] as number, 9));
	});

	it('TryThis: without invert_yaxis, barh puts dune at the top', () => {
		const code = examples.libraries.matplotlib.replace(
			'ax.invert_yaxis()  # the largest at the top\n',
			''
		);
		expect(code).not.toBe(examples.libraries.matplotlib);
		const out = runSnippet(
			code.replace('plt.show()', '') +
				'\nprint(ax.get_ylim()[0] < ax.get_ylim()[1], [t.get_text() for t in ax.get_yticklabels()])'
		);
		// y grows upwards: the first label (garden) at the bottom, dune at the top
		expect(out.trim().split('\n').at(-1)).toBe("True ['garden', 'scrub', 'reed', 'dune']");
	});
});
