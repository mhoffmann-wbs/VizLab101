// Pins every number the verdicts and content.{en,de}.md state (against the engine's counts and
// against pandas in .venv), the title and subtitle every library's figure carries (figspec), and the
// title defaults of each library the text names.
import * as vega from 'vega';
import { compile, type TopLevelSpec } from 'vega-lite';
import { describe, expect, it } from 'vitest';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import { FACTS, LABEL, PYTHON_SUBTITLE, PYTHON_TITLE, TITLES, YEAR_TOTAL } from './titles.ts';

describe('the six titles', () => {
	it('one label, three findings, one cause the chart can’t show, one reading it contradicts', () => {
		expect(TITLES.map((t) => t.verdict)).toEqual([
			'label',
			'finding',
			'finding',
			'finding',
			'not-shown',
			'contradicted'
		]);
		expect(TITLES[0].text).toEqual(LABEL);
		for (const t of TITLES)
			for (const l of ['en', 'de'] as const) expect(t.why[l]).not.toMatch(/undefined|NaN/);
	});

	it('October: 1,394 captures, 31 % of 4,499; 1,338 short-distance migrants (96 %)', () => {
		expect(YEAR_TOTAL).toBe(4499);
		expect([FACTS.octTotal, FACTS.octShareOfYear, FACTS.octShort, FACTS.octShortShare]).toEqual([
			1394, 31, 1338, 96
		]);
	});

	it('long-distance migrants: 356 in May, 601 in August, 31 in June between; the peaks are local maxima', () => {
		expect([FACTS.longMay, FACTS.longAug, FACTS.longJun]).toEqual([356, 601, 31]);
	});

	it('residents outnumber migrants in June (62 vs 32) and July (82 vs 44), in no other month', () => {
		expect([FACTS.residentsJun, FACTS.migrantsJun, FACTS.residentsJul, FACTS.migrantsJul]).toEqual([
			62, 32, 82, 44
		]);
	});

	it('captures fall from May (472) to June (94) and from October (1,394) to November (117)', () => {
		expect([FACTS.mayTotal, FACTS.junTotal, FACTS.octTotal, FACTS.novTotal]).toEqual([
			472, 94, 1394, 117
		]);
	});
});

describe.skipIf(!hasVenvPython())('the Python', () => {
	it('pandas counts the same: October 1394, 31 % of the year, 96 % short-distance', () => {
		const out = runSnippet(examples.numbers);
		expect(out).toContain('1394 captures in October, 31 % of the year');
		expect(out).toContain('96 % of them short-distance migrants');
		// the crosstab rows for June and July: long-distance, resident, short-distance
		expect(out).toMatch(/\n6\s+31\s+62\s+1\n/);
		expect(out).toMatch(/\n7\s+44\s+82\s+0\n/);
	});

	it('every library carries the finding as the title and the label as the subtitle', () => {
		expect(PYTHON_TITLE).toBe('Short-distance migrants make October the busiest month');
		expect(PYTHON_SUBTITLE).toBe('Captures per month by migration strategy, Skerryholm 2026');
		for (const [lib, code] of Object.entries(examples.libraries)) {
			const { figures } = runFigures(code);
			expect(figures, lib).toHaveLength(1);
			const fs = figures[0].figspec!;
			expect([fs.title, fs.subtitle], lib).toEqual([PYTHON_TITLE, PYTHON_SUBTITLE]);
			// Altair's numbers come from Vega (gg/vega.ts), not from the Python side
			const line = fs.panels[0].marks.find((m) => m.kind === 'line');
			expect(line, lib).toBeDefined();
			if (lib !== 'altair') expect(line!.n, lib).toBe(3);
		}
	});

	it('figspec reads a matplotlib title at any loc, and an Axes title alone is no subtitle', () => {
		const code = (loc: string) =>
			`import matplotlib.pyplot as plt\nfig, ax = plt.subplots()\nax.plot([1, 2])\nax.set_title("T", loc="${loc}")`;
		for (const loc of ['left', 'center', 'right']) {
			const fs = runFigures(code(loc)).figures[0].figspec!;
			expect([fs.title, fs.subtitle], loc).toEqual(['T', undefined]);
		}
	});

	it('defaults: matplotlib centres the title (12 pt, normal weight); plotly’s template puts it at x = 0.05', () => {
		const out = runSnippet(
			`import matplotlib as mpl, matplotlib.font_manager as fm, plotly.io as pio\nprint(mpl.rcParams["axes.titlelocation"], fm.FontProperties(size=mpl.rcParams["axes.titlesize"]).get_size_in_points(), mpl.rcParams["axes.titleweight"])\nprint(pio.templates["plotly"].layout.title.x)`
		);
		expect(out.trim().split('\n')).toEqual(['center 12.0 normal', '0.05']);
	});
});

describe('Altair title defaults (Vega, headless)', () => {
	async function title(anchor?: 'start') {
		const vl = {
			width: 300,
			height: 200,
			title: { text: 'T', subtitle: 'S', ...(anchor ? { anchor } : {}) },
			data: { values: [{ a: 1, b: 2 }] },
			mark: 'point',
			encoding: { x: { field: 'a', type: 'quantitative' }, y: { field: 'b', type: 'quantitative' } }
		} as TopLevelSpec;
		const view = new vega.View(vega.parse(compile(vl).spec), { renderer: 'none' });
		await view.runAsync();
		type N = { role?: string; items?: N[]; align?: string; fontSize?: number; fontWeight?: string };
		const found: Record<string, N> = {};
		const walk = (n: N) => {
			if (n.role === 'title-text' || n.role === 'title-subtitle') found[n.role] = n.items![0];
			n.items?.forEach(walk);
		};
		walk((view.scenegraph() as unknown as { root: N }).root);
		const t = found['title-text'];
		const s = found['title-subtitle'];
		return { align: t.align, size: t.fontSize, weight: t.fontWeight, subSize: s.fontSize };
	}

	it('centred, bold 13 px, subtitle 12 px; anchor="start" puts both on the left', async () => {
		expect(await title()).toEqual({ align: 'center', size: 13, weight: 'bold', subSize: 12 });
		expect((await title('start')).align).toBe('left');
	});
});
