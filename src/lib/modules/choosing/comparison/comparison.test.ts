// Pins every number, place and order content.{en,de}.md states (through species.ts, i.e. the grammar
// engine's render), that the four snippets are what the engine writes for `spec`, and, in .venv, where
// each library puts the first bar, with and without the lines the TryThis tasks delete or change.
import { describe, expect, it } from 'vitest';
import type { TopLevelSpec } from 'vega-lite';
import { codegen, LIBRARIES } from '#lib/gg/codegen/index.ts';
import { render } from '#lib/gg/render.ts';
import { validate } from '#lib/gg/spec.ts';
import { vegaFigure } from '#lib/gg/vega.ts';
import type { FigSpec } from '#lib/python/figspec.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import { RANKS, SPECIES, ordered, spec } from './species.ts';

const byCode = (c: string) => SPECIES.find((s) => s.code === c)!;

describe('the species and their counts', () => {
	it('25 species, ranks 1–25 without ties; ROBIN 538 most, WHEAT 27 least', () => {
		expect(validate(spec)).toEqual([]);
		expect(SPECIES).toHaveLength(25);
		expect(new Set(SPECIES.map((s) => s.n)).size).toBe(25);
		expect(SPECIES.map((s) => s.rank).sort((a, b) => a - b)).toEqual(
			Array.from({ length: 25 }, (_, i) => i + 1)
		);
		const top = ordered('count');
		expect([top[0].code, top[0].name, top[0].n]).toEqual(['ROBIN', 'Robin', 538]);
		expect([top[24].code, top[24].name, top[24].n]).toEqual(['WHEAT', 'Northern Wheatear', 27]);
	});

	it('the engine sorts the same way (render of the spec)', () => {
		expect(render(spec).y.domain).toEqual(ordered('count').map((s) => s.code));
	});

	it('chiffchaff 334 (place 5) beats blackcap 323 (place 6); two species between them in the table', () => {
		const ch = byCode('CHIFF');
		const bl = byCode('BLACA');
		expect([ch.n, ch.rank, bl.n, bl.rank]).toEqual([334, 5, 323, 6]);
		const t = ordered('table').map((s) => s.code);
		expect(t.indexOf('BLACA') - t.indexOf('CHIFF') - 1).toBe(2);
	});

	it('A–Z: five "Common …" species in a row', () => {
		const names = ordered('name').map((s) => s.name);
		const common = names.flatMap((n, i) => (n.startsWith('Common ') ? [i] : []));
		expect(common).toHaveLength(5);
		expect(common.at(-1)! - common[0]).toBe(4);
	});

	it('the table order is not the count order, nor A–Z', () => {
		const codes = (o: 'table' | 'name' | 'count') => ordered(o).map((s) => s.code);
		expect(codes('table')).not.toEqual(codes('count'));
		expect(codes('table')).not.toEqual(codes('name'));
	});

	it('the task asks for places that exist, never the same twice in a row', () => {
		for (const r of RANKS) expect(r).toBeGreaterThanOrEqual(1);
		for (const r of RANKS) expect(r).toBeLessThanOrEqual(25);
		RANKS.forEach((r, i) => expect(r).not.toBe(RANKS[(i + 1) % RANKS.length]));
	});
});

describe('the code', () => {
	it.each(LIBRARIES)('%s: the snippet is what the grammar engine writes for spec', (lib) => {
		const g = codegen(spec, lib);
		expect(g.ok && g.code).toBe(examples.libraries[lib]);
	});
});

const yCategories = (code: string) =>
	(runFigures(code).figures[0].figspec as FigSpec).y.categories!;

describe.skipIf(!hasVenvPython())('the code, run in .venv', () => {
	it.each(['matplotlib', 'seaborn', 'plotly'] as const)(
		'%s: 25 bars, ROBIN on top, WHEAT at the bottom',
		(lib) => {
			const fs = runFigures(examples.libraries[lib]).figures[0].figspec as FigSpec;
			expect(fs.title).toBe('Captures per species');
			expect(fs.panels[0].marks.find((m) => m.kind === 'bar')!.n).toBe(25);
			expect(fs.y.categories![0]).toBe('ROBIN');
			expect(fs.y.categories![24]).toBe('WHEAT');
		}
	);

	it('Altair: ROBIN on top (Vega)', async () => {
		const f = runFigures(examples.libraries.altair).figures[0] as { spec: string };
		const v = await vegaFigure(JSON.parse(f.spec) as TopLevelSpec);
		expect((v.y.domain as string[])[0]).toBe('ROBIN');
		expect(v.panels[0].marks[0].n).toBe(25);
	});

	it('TryThis: without invert_yaxis / update_yaxes, ROBIN is at the bottom', () => {
		const mpl = examples.libraries.matplotlib.replace(/^ax\.invert_yaxis.*\n/m, '');
		const ply = examples.libraries.plotly.replace(
			/^(# plotly draws.*|fig\.update_yaxes.*)\n/gm,
			''
		);
		expect(mpl).not.toBe(examples.libraries.matplotlib);
		expect(ply).not.toContain('update_yaxes');
		expect(yCategories(mpl).at(-1)).toBe('ROBIN');
		expect(yCategories(ply).at(-1)).toBe('ROBIN');
	});

	it('TryThis: Altair sort="x" puts WHEAT on top; no sort, BLABI', async () => {
		const top = async (code: string) => {
			const f = runFigures(code).figures[0] as { spec: string };
			return ((await vegaFigure(JSON.parse(f.spec) as TopLevelSpec)).y.domain as string[])[0];
		};
		const code = examples.libraries.altair;
		expect(await top(code.replace('sort="-x"', 'sort="x"'))).toBe('WHEAT');
		expect(await top(code.replace(', sort="-x"', ''))).toBe('BLABI');
		expect(byCode('BLABI').name).toBe('Common Blackbird');
	});

	// plotly.js, not plotly.py, thins the labels: checked in the build (headless Chrome), 13 of 25 names
	// at the default height, all 25 with height=650. Here: the figure leaves the height to plotly.js.
	it('TryThis: the plotly figure sets no height (plotly.js default, 450 px)', () => {
		const out = runSnippet(
			examples.libraries.plotly.replace('fig.show()', 'print(fig.layout.height)')
		);
		expect(out.trim()).toBe('None');
	});

	it('value_counts() gives the same sorted counts', () => {
		const out = runSnippet(String.raw`import pandas as pd
c = pd.read_csv("captures.csv")
a = c.groupby("species").size().sort_values(ascending=False)
b = c["species"].value_counts()
print(list(a.index) == list(b.index), list(a) == list(b))`);
		expect(out.trim()).toBe('True True');
	});
});
