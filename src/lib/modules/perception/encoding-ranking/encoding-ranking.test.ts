// Pins what content.{en,de}.md says about the data and the charts, the TryThis answers, and that the
// four library snippets are exactly what the grammar engine writes for the lesson's spec.
import { describe, expect, it } from 'vitest';
import type { TopLevelSpec } from 'vega-lite';
import { codegen, LIBRARIES } from '#lib/gg/codegen/index.ts';
import { vegaFigure } from '#lib/gg/vega.ts';
import type { FigSpec } from '#lib/python/figspec.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import { FIRST, PAIRS, counts, ranking, share, spec } from './experiment.ts';

const byNet = Object.fromEntries(counts.map((c) => [c.net, c.n]));
const SORTED = ['N01', 'N02', 'N03', 'N08', 'N11', 'N10', 'N12', 'N07', 'N09', 'N04', 'N05', 'N06'];

describe('the counts the text quotes', () => {
	it('twelve nets, 4,499 captures; N01 most (851), N06 fewest (121), just below N05 (125)', () => {
		expect(counts).toHaveLength(12);
		expect(counts.reduce((s, c) => s + c.n, 0)).toBe(4499);
		expect(byNet.N01).toBe(851);
		expect(byNet.N06).toBe(121);
		expect(byNet.N05).toBe(125);
		expect(Math.max(...counts.map((c) => c.n))).toBe(851);
		expect(Math.min(...counts.map((c) => c.n))).toBe(121);
	});

	it('N04, N05, N06: 148, 125, 121; N04 the largest of the three', () => {
		expect([byNet.N04, byNet.N05, byNet.N06]).toEqual([148, 125, 121]);
	});

	it('TryThis: N08 (468) is about half of N01: 55 %; it is also the first pair', () => {
		expect(byNet.N08).toBe(468);
		expect(share(FIRST)).toBe(55);
		const half = counts.reduce((best, c) =>
			Math.abs(c.n / 851 - 0.5) < Math.abs(best.n / 851 - 0.5) ? c : best
		);
		expect(half.net).toBe('N08');
	});

	it('TryThis: sorted by size the order is N01, N02, N03, N08, N11, …, N06', () => {
		expect([...counts].sort((a, b) => b.n - a.n).map((c) => c.net)).toEqual(SORTED);
	});

	it('the experiment: pairs exist in range, the ranking sorts by mean error', () => {
		expect(PAIRS.length).toBeGreaterThan(20);
		for (const p of PAIRS) expect(share(p)).toBeGreaterThanOrEqual(15);
		const r = ranking([
			{ encoding: 'angle', error: 10 },
			{ encoding: 'position', error: 2 },
			{ encoding: 'angle', error: 6 }
		]);
		expect(r.map((x) => [x.encoding, x.tries, x.error])).toEqual([
			['position', 1, 2],
			['angle', 2, 8]
		]);
	});
});

describe('the code', () => {
	it.each(LIBRARIES)('%s: the snippet is what the grammar engine writes for the spec', (lib) => {
		const g = codegen(spec, lib);
		expect(g.ok && g.code).toBe(examples.libraries[lib]);
	});
});

describe.skipIf(!hasVenvPython())('the code, run in .venv', () => {
	it('pie and bars: value_counts prints the counts; 12 wedges with the shares, 12 bars', () => {
		const { stdout, figures } = runFigures(examples.pieAndBars);
		expect(stdout).toMatch(/N01\s+851/);
		expect(stdout).toMatch(/N06\s+121/);
		const fs = figures[0].figspec as FigSpec;
		expect(fs.panels).toHaveLength(2);
		const [pie, bars] = fs.panels.map((p) => p.marks[0]);
		expect(pie.kind).toBe('arc');
		expect(pie.n).toBe(12);
		// matplotlib keeps wedge angles as float32.
		pie.shares!.forEach((s, i) => expect(s).toBeCloseTo(counts[i].n / 4499, 6));
		expect(bars.kind).toBe('bar');
		expect(bars.bars!.map((b) => [b[0], b[2]])).toEqual(counts.map((c) => [c.net, c.n]));
		expect(fs.panels.map((p) => p.title)).toEqual([
			'Angle: a pie',
			'Position: bars on a common baseline'
		]);
	});

	it.each(['matplotlib', 'seaborn', 'plotly'] as const)(
		'%s draws twelve bars with the counts, titled "Captures per net"',
		(lib) => {
			const fs = runFigures(examples.libraries[lib]).figures[0].figspec as FigSpec;
			expect(fs.title).toBe('Captures per net');
			const bars = fs.panels[0].marks.find((m) => m.kind === 'bar')!;
			expect(bars.bars!.map((b) => [b[0], b[1], b[2]])).toEqual(counts.map((c) => [c.net, 0, c.n]));
		}
	);

	it('Altair draws twelve bars with the counts (Vega), titled "Captures per net"', async () => {
		const f = runFigures(examples.libraries.altair).figures[0] as {
			spec: string;
			figspec: FigSpec;
		};
		expect(f.figspec.title).toBe('Captures per net');
		const v = await vegaFigure(JSON.parse(f.spec) as TopLevelSpec);
		const bars = [...v.panels[0].marks[0].bars!].sort((a, b) => (a[0] < b[0] ? -1 : 1));
		bars.forEach((b, i) => {
			expect(b[0]).toBe(counts[i].net);
			expect(b[2]).toBeCloseTo(counts[i].n, 6);
		});
	});

	it('TryThis: autopct="%.0f%%" labels N01 with 19%', () => {
		const out = runSnippet(String.raw`import matplotlib
matplotlib.use("Agg")
${examples.pieAndBars
	.replace(
		'left.pie(per_net, labels=per_net.index)',
		'wedges, labels, pcts = left.pie(per_net, labels=per_net.index, autopct="%.0f%%")'
	)
	.replace('plt.show()', 'print(labels[0].get_text(), pcts[0].get_text())')}`);
		expect(out.trim().split('\n').at(-1)).toBe('N01 19%');
	});

	it('TryThis: sort_values(ascending=False) gives the sorted order; so does sort="-y" in Altair', async () => {
		const out = runSnippet(
			`import pandas as pd\nper_net = pd.read_csv("captures.csv")["net_id"].value_counts().sort_index()\nprint(list(per_net.sort_values(ascending=False).index))`
		);
		expect(out.trim()).toBe(`[${SORTED.map((n) => `'${n}'`).join(', ')}]`);
		const code = examples.libraries.altair.replace(
			'x="net_id:N"',
			'x=alt.X("net_id:N", sort="-y")'
		);
		expect(code).not.toBe(examples.libraries.altair);
		const f = runFigures(code).figures[0] as { spec: string };
		const v = await vegaFigure(JSON.parse(f.spec) as TopLevelSpec);
		expect(v.x.domain).toEqual(SORTED);
	});
});
