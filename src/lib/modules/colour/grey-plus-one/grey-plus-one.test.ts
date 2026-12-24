// Pins every number content.{en,de}.md and the lesson state: the nets' captures per month (against
// the snippet run in .venv), which net is the top line when, the colours matplotlib's default cycle
// gives the nets, the four-library panel (codegen + crosscheck, line colours and drawing order
// included) and what the TryThis edits do.
import { describe, expect, it } from 'vitest';
import type { TopLevelSpec } from 'vega-lite';
import { codegen, LIBRARIES } from '#lib/gg/codegen/index.ts';
import { crosscheck } from '#lib/gg/crosscheck.ts';
import { render } from '#lib/gg/render.ts';
import { vegaFigure } from '#lib/gg/vega.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import { TAB10 } from '#lib/viz/palettes.ts';
import examples from './examples.ts';
import {
	HIGHLIGHT,
	HIGHLIGHT_COLOR,
	HIGHLIGHT_GREY,
	LINES,
	MONTHS,
	NETS,
	TAB10_OF,
	best,
	leads,
	openMonths,
	spec,
	twinOf
} from './nets.ts';

describe('the nets', () => {
	it('12 nets; the reed nets N07–N09 are open from April to September, the others all season', () => {
		expect(NETS).toEqual(
			Array.from({ length: 12 }, (_, i) => `N${String(i + 1).padStart(2, '0')}`)
		);
		for (const n of NETS)
			expect(openMonths(n), n).toEqual(
				['N07', 'N08', 'N09'].includes(n) ? [4, 5, 6, 7, 8, 9] : MONTHS
			);
	});

	it('N08 is the top line from May to August; N01 in March, April and September to November', () => {
		expect(leads('N08')).toEqual([5, 6, 7, 8]);
		expect(leads('N01')).toEqual([3, 4, 9, 10, 11]);
		// nobody else is ever on top, so N01 leads in the most months
		expect(NETS.filter((n) => leads(n).length)).toEqual(['N01', 'N08']);
	});

	it('the three dune nets (N04–N06) are never in the top five; every other net is', () => {
		expect(NETS.filter((n) => best(n).place > 5)).toEqual(['N04', 'N05', 'N06']);
		expect([best('N04'), best('N05'), best('N06')]).toEqual([
			{ place: 6, month: 3 },
			{ place: 6, month: 3 },
			{ place: 7, month: 11 }
		]);
	});

	it('October: each garden net above 200 (N01 310); nine of twelve nets peak then', () => {
		const oct = (n: string) => LINES[n].find((p) => p.x === 10)!.y;
		expect(['N01', 'N02', 'N03'].map(oct)).toEqual([310, 264, 206]);
		const peak = (n: string) => LINES[n].reduce((a, p) => (p.y > a.y ? p : a)).x;
		expect(NETS.filter((n) => peak(n) === 10)).toHaveLength(9);
		expect(Math.max(...NETS.flatMap((n) => LINES[n].map((p) => p.y)))).toBe(310);
	});

	it('N08 ends in September at 133, where its label goes', () => {
		expect(LINES.N08.at(-1)).toEqual({ x: 9, y: 133 });
	});
});

describe('matplotlib’s default cycle', () => {
	it('tab10 gives N08 its grey; N11 and N12 repeat N01’s blue and N02’s orange', () => {
		expect(TAB10_OF.N08).toBe('#7f7f7f');
		expect(TAB10[7]).toBe('#7f7f7f');
		expect([TAB10_OF.N11, TAB10_OF.N12]).toEqual([TAB10_OF.N01, TAB10_OF.N02]);
		expect([TAB10_OF.N01, TAB10_OF.N02]).toEqual(['#1f77b4', '#ff7f0e']);
		expect(NETS.filter((n) => twinOf(n))).toEqual(['N01', 'N02', 'N11', 'N12']);
	});
});

describe('the four-library panel', () => {
	it('every net in grey, N08 last in colour; no legend', () => {
		const r = render(spec);
		const series = r.panels[0].series;
		expect(series.map((s) => s.group)).toEqual([...NETS.filter((n) => n !== HIGHLIGHT), HIGHLIGHT]);
		expect(series.map((s) => s.color)).toEqual([
			...Array(11).fill(HIGHLIGHT_GREY),
			HIGHLIGHT_COLOR
		]);
		expect(r.legend).toBeUndefined();
	});

	it.each(LIBRARIES)('%s: the snippet is what the grammar engine writes for spec', (lib) => {
		const g = codegen(spec, lib);
		expect(g.ok && g.code).toBe(examples.libraries[lib]);
	});
});

crosscheck('grey-plus-one: captures per month by net, N08 highlighted', { spec });

describe.skipIf(!hasVenvPython())('the panels, run in .venv', () => {
	const strip = (code: string) => code.replace('plt.show()', '');
	type Drawn = {
		left: [string, string, number[]][];
		right: [string, number, number[]][];
		texts: [string, number, number][];
		title: string;
	};
	/** What the first panel draws: each Axes' lines (label or colour, width, y values) and its labels. */
	function drawn(code: string): Drawn {
		const out = runSnippet(`${strip(code)}
import json
from matplotlib.colors import to_hex
ys = lambda l: [None if np.isnan(v) else float(v) for v in l.get_ydata()]
import numpy as np
print(json.dumps({
    "left": [[l.get_label(), to_hex(l.get_color()), ys(l)] for l in left.lines],
    "right": [[to_hex(l.get_color()), l.get_linewidth(), ys(l)] for l in right.lines],
    "texts": [[t.get_text(), float(t.xy[0]), float(t.xy[1])] for t in right.texts],
    "title": right.get_title(),
}))`);
		return JSON.parse(out.trim().split('\n').at(-1)!);
	}
	/** A net's counts on the months axis (March–November), null where it was closed. */
	const full = (n: string) => MONTHS.map((m) => LINES[n].find((p) => p.x === m)?.y ?? null);

	it('left: every net in matplotlib’s default colours, the lesson’s counts', () => {
		const d = drawn(examples.greyPlusOne);
		expect(d.left.map(([n, c]) => [n, c])).toEqual(NETS.map((n) => [n, TAB10_OF[n]]));
		for (const [n, , y] of d.left) expect(y, n).toEqual(full(n));
	});

	it('right: eleven grey lines, then N08 in blue, 2.5 wide, labelled at September (133)', () => {
		const d = drawn(examples.greyPlusOne);
		expect(d.right.map(([c, w]) => [c, w])).toEqual([
			...Array(11).fill([HIGHLIGHT_GREY, 1]),
			[HIGHLIGHT_COLOR, 2.5]
		]);
		expect(d.right.at(-1)![2]).toEqual(full('N08'));
		expect(d.texts).toEqual([['N08', 9, 133]]);
		expect(d.title).toBe('N08 catches the most birds from May to August');
	});

	it('TryThis: highlight = "N01" moves colour and label, but not the title', () => {
		const code = examples.greyPlusOne.replace('highlight = "N08"', 'highlight = "N01"');
		expect(code).not.toBe(examples.greyPlusOne);
		const d = drawn(code);
		expect(d.right.at(-1)![2]).toEqual(full('N01'));
		expect(d.texts).toEqual([['N01', 11, 24]]);
		expect(d.title).toBe('N01 catches the most birds from May to August');
	});

	it('TryThis: without units and estimator=None seaborn averages the grey nets, with a band', () => {
		const code = examples.libraries.seaborn.replace(', units="net_id", estimator=None', '');
		expect(code).not.toBe(examples.libraries.seaborn);
		const out = runSnippet(`${code}
import json
print(json.dumps([len(ax.lines), len(ax.collections), [l.get_ydata().size for l in ax.lines]]))`);
		const [lines, bands, sizes] = JSON.parse(out.trim().split('\n').at(-1)!);
		// one averaged grey line over the nine months, one band around it, then N08
		expect([lines, bands, sizes]).toEqual([2, 1, [9, 6]]);
	});

	it('TryThis: without detail Altair counts the eleven grey nets as one line, far above N08', async () => {
		const code = examples.libraries.altair.replace('    detail="net_id:N",\n', '');
		expect(code).not.toBe(examples.libraries.altair);
		const [fig] = runFigures(code).figures;
		const vf = await vegaFigure((fig as unknown as { parsed: TopLevelSpec }).parsed);
		const line = vf.panels[0].marks.find((m) => m.kind === 'line')!;
		expect(line.lengths).toEqual([9, 6]);
		expect(line.colors).toEqual([HIGHLIGHT_GREY, HIGHLIGHT_COLOR]);
		const total = (m: number) =>
			NETS.filter((n) => n !== HIGHLIGHT).reduce(
				(a, n) => a + (LINES[n].find((p) => p.x === m)?.y ?? 0),
				0
			);
		// (read back through Vega's pixel scale: to within 1e-9)
		expect(line.points![0].map(([, y]) => Math.round(y * 1e9) / 1e9)).toEqual(MONTHS.map(total));
		// above N08 in every month N08 is open
		for (const [m, y] of line.points![1]) expect(total(m)).toBeGreaterThan(y);
	});
});
