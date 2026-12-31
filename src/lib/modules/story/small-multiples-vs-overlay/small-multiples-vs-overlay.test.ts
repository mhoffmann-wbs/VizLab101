// Pins every number the lesson and content.{en,de}.md state (the habitats, the October peaks, the dune
// nets' maximum, the context table's size) against the engine's lines and pandas in .venv; the panels
// of every library (figspec: twelve, in habitat order, one shared y, each with its net in blue drawn
// last over eleven grey lines); and what the text says each library does (tab10's repeat in the
// overlay, seaborn's wrap, plotly's trace order and wrapped axes, sharey with context).
import { describe, expect, it } from 'vitest';
import { withVega } from '#lib/missions/figures.ts';
import { vegaFigure } from '#lib/gg/vega.ts';
import type { FigSpec } from '#lib/python/figspec.ts';
import type { Figure } from '#lib/python/figures.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import {
	HABITAT_OF,
	LINES,
	NETS,
	TAB10_OF,
	Y_MAX,
	countIn,
	leads,
	netsIn,
	peak
} from './panels.ts';

const BLUE = '#1f77b4';
const GREY = '#bbbbbb';
const PANELS = NETS.map((n) => `${n} ${HABITAT_OF[n]}`);
const SORTED = /\ncontext = context\.sort_values.*\n/;

describe('the numbers', () => {
	it('three nets per habitat, numbered in habitat order', () => {
		expect(PANELS).toEqual([
			'N01 garden',
			'N02 garden',
			'N03 garden',
			'N04 dune',
			'N05 dune',
			'N06 dune',
			'N07 reed',
			'N08 reed',
			'N09 reed',
			'N10 scrub',
			'N11 scrub',
			'N12 scrub'
		]);
	});

	it('October: garden 310, 264, 206; scrub 161, 136, 132 (about half); the dune nets never above 75', () => {
		expect(netsIn('garden').map((n) => countIn(n, 10))).toEqual([310, 264, 206]);
		expect(netsIn('scrub').map((n) => countIn(n, 10))).toEqual([161, 136, 132]);
		expect(netsIn('dune').map((n) => peak(n)[1])).toEqual([75, 53, 57]);
		expect(Y_MAX).toBe(310);
	});

	it('the reed nets are open April to September; N08 is the top line May to August, and beats N01 in June', () => {
		for (const n of netsIn('reed')) expect(LINES[n].map((p) => p.x)).toEqual([4, 5, 6, 7, 8, 9]);
		expect(leads('N08')).toEqual([5, 6, 7, 8]);
		expect([countIn('N08', 6), countIn('N01', 6)]).toEqual([21, 12]);
	});

	it('the overlay has ten colours for twelve nets: N11 and N12 repeat N01 and N02', () => {
		expect(TAB10_OF.N11).toBe(TAB10_OF.N01);
		expect(TAB10_OF.N12).toBe(TAB10_OF.N02);
		expect(new Set(Object.values(TAB10_OF)).size).toBe(10);
	});
});

async function figspecOf(f: Figure): Promise<FigSpec> {
	return f.kind === 'vegalite'
		? withVega(f.figspec!, await vegaFigure(JSON.parse(f.spec)))
		: f.figspec!;
}

describe.skipIf(!hasVenvPython())('the Python', () => {
	it('the overlay: the same counts, twelve lines, tab10 repeating after ten', () => {
		const { stdout, figures } = runFigures(examples.overlay);
		expect(stdout).toMatch(/^10\s+310\.0\s+264\.0\s+206\.0/m);
		const fs = figures[0].figspec!;
		const line = fs.panels[0].marks.find((m) => m.kind === 'line')!;
		expect(line.n).toBe(12);
		expect(line.colors).toEqual(NETS.map((n) => TAB10_OF[n]));
	});

	it('the context table: 12 panels × 99 rows = 1,188', () => {
		const out = runSnippet(
			examples.libraries.matplotlib.replace('plt.show()', '') +
				'\nprint(len(per_month), len(context), context["panel"].nunique(), context["self"].sum())'
		);
		expect(out.trim().split('\n').at(-1)).toBe('99 1188 12 99');
	});

	it('every library: 12 panels in habitat order on one shared y, each net blue on top of eleven grey lines', async () => {
		for (const [lib, code] of Object.entries(examples.libraries)) {
			const { figures } = runFigures(code);
			expect(figures, lib).toHaveLength(1);
			const fs = await figspecOf(figures[0]);
			expect(fs.title, lib).toBe('Captures per month: each net against the other eleven');
			expect(
				fs.panels.map((p) => p.title),
				lib
			).toEqual(PANELS);
			expect(fs.sharedY, lib).toBe(true);
			expect(fs.legend, lib).toBeUndefined();
			fs.panels.forEach((p, i) => {
				const line = p.marks.find((m) => m.kind === 'line')!;
				expect(line.colors, `${lib} ${p.title}`).toEqual([...Array(11).fill(GREY), BLUE]);
				const own = line.points!.at(-1)!.map(([x, y]) => [x, Math.round(y)]);
				expect(own, `${lib} ${p.title}`).toEqual(LINES[NETS[i]].map((q) => [q.x, q.y]));
			});
		}
	});

	it('plotly: without the sort, True comes first and every panel draws its net under the grey lines', async () => {
		const code = examples.libraries.plotly.replace(SORTED, '\n');
		expect(code).not.toBe(examples.libraries.plotly);
		const fs = await figspecOf(runFigures(code).figures[0]);
		for (const p of fs.panels) expect(p.marks[0].colors![0], p.title).toBe(BLUE);
		// seaborn draws by hue level, False first, sorted or not
		const sns = await figspecOf(
			runFigures(examples.libraries.seaborn.replace(SORTED, '\n')).figures[0]
		);
		for (const p of sns.panels) expect(p.marks[0].colors!.at(-1), p.title).toBe(BLUE);
	});

	it('plotly: above 1,000 rows px draws scattergl; render_mode="svg" keeps scatter', () => {
		type Px = { parsed: { data: { type: string }[] } };
		const types = (code: string) => [
			...new Set((runFigures(code).figures[0] as unknown as Px).parsed.data.map((t) => t.type))
		];
		expect(types(examples.libraries.plotly)).toEqual(['scatter']);
		expect(types(examples.libraries.plotly.replace(' render_mode="svg",', ''))).toEqual([
			'scattergl'
		]);
	});

	it('plotly numbers wrapped facets from the bottom row: the top-left panel is on x10', () => {
		const f = runFigures(examples.libraries.plotly).figures[0] as unknown as {
			parsed: { data: { xaxis: string; hovertemplate: string }[] };
		};
		const axes = (panel: string) => [
			...new Set(
				f.parsed.data.filter((t) => t.hovertemplate.includes(`panel=${panel}<`)).map((t) => t.xaxis)
			)
		];
		expect([axes('N01 garden'), axes('N10 scrub')]).toEqual([['x10'], ['x']]);
	});

	it('TryThis: col_wrap=4 puts N04 (dune) in the first row with the garden nets', () => {
		const out = runSnippet(
			examples.libraries.seaborn.replace('col_wrap=3', 'col_wrap=4') +
				'\nprint([ax.get_title() for ax in g.axes.flat if round(ax.get_position().y0, 3) == round(g.axes[0].get_position().y0, 3)])'
		);
		expect(out.trim()).toBe("['N01 garden', 'N02 garden', 'N03 garden', 'N04 dune']");
	});

	it('TryThis: sharey=False changes nothing with context: every panel holds the 310 line', async () => {
		const shared = (await figspecOf(runFigures(examples.libraries.matplotlib).figures[0])).panels;
		const own = await figspecOf(
			runFigures(examples.libraries.matplotlib.replace('sharey=True', 'sharey=False')).figures[0]
		);
		expect(own.sharedY).toBe(false);
		expect(own.panels.map((p) => p.y?.domain)).toEqual(shared.map((p) => p.y?.domain));
	});
});
