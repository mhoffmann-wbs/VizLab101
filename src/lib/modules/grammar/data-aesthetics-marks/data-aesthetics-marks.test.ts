// Pins every number content.{en,de}.md and the lesson state: the lesson's reasons agree with the
// engine on all 72 choices, what each drawn choice becomes (points, lines, bars), the three species'
// ranges, the Altair snippet's printout and what its TryThis edits draw, and that the four-library panel
// and the lesson's code are what the grammar engine writes (every drawn choice crosschecked in .venv).
import { describe, expect, it } from 'vitest';
import type { TopLevelSpec } from 'vega-lite';
import { codegen, LIBRARIES } from '#lib/gg/codegen/index.ts';
import { crosscheck } from '#lib/gg/crosscheck.ts';
import { render, rowsOf } from '#lib/gg/render.ts';
import { validate } from '#lib/gg/spec.ts';
import { vegaFigure } from '#lib/gg/vega.ts';
import { docMembers, usedMembers } from '#lib/docs/index.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import meta from './meta.ts';
import { CHOICES, SPECIES, START, nameOf, problems, specOf, type Choice } from './grammar.ts';

const drawn = CHOICES.filter((c) => problems(c).length === 0);
const panel = (c: Choice) => render(specOf(c)).panels[0];
const at = (mark: Choice['mark'], x: Choice['x'], y: Choice['y'], color: Choice['color']) =>
	panel({ mark, x, y, color });

describe('the lesson’s choices', () => {
	it('72 choices; the lesson refuses exactly those the engine refuses, 22 are drawn', () => {
		expect(CHOICES).toHaveLength(72);
		for (const c of CHOICES)
			expect(problems(c).length === 0, nameOf(c)).toBe(validate(specOf(c)).length === 0);
		expect(drawn).toHaveLength(22);
	});

	it('the data: 1,100 birds of three species, the first five as the table shows them', () => {
		const rows = rowsOf(specOf(START));
		expect(rows).toHaveLength(1100);
		const per = (sp: string) => rows.filter((r) => r.species === sp).length;
		expect(SPECIES.map(per)).toEqual([421, 323, 356]);
	});

	it('every drawn choice keeps all 1,100 rows', () => {
		for (const c of drawn) expect(rowsOf(specOf(c)), nameOf(c)).toHaveLength(1100);
	});

	it('wing and mass never overlap between the species', () => {
		const rows = rowsOf(specOf(START));
		const range = (sp: string, f: string) => {
			const v = rows.filter((r) => r.species === sp).map((r) => r[f] as number);
			return [Math.min(...v), Math.max(...v)];
		};
		expect(SPECIES.map((sp) => range(sp, 'wing_mm'))).toEqual([
			[50, 58],
			[69, 80],
			[108, 123]
		]);
		expect(SPECIES.map((sp) => range(sp, 'mass_g'))).toEqual([
			[4.8, 7.1],
			[15.8, 23.8],
			[53.1, 80.4]
		]);
	});

	it('points: one per bird', () => {
		expect(at('point', 'wing_mm', 'mass_g', 'species').points).toHaveLength(1100);
	});

	it('line through mass_g: one line per colour through every bird; count: one point per x', () => {
		expect(at('line', 'wing_mm', 'mass_g', 'none').series.map((s) => s.points.length)).toEqual([
			1100
		]);
		expect(at('line', 'wing_mm', 'mass_g', 'species').series.map((s) => s.points.length)).toEqual([
			323, 421, 356
		]);
		// 35 wing lengths: 12 for the blackcap, 9 for the goldcrest, 14 for the redwing (no overlap)
		expect(at('line', 'wing_mm', 'count', 'none').series[0].points).toHaveLength(35);
		expect(at('line', 'wing_mm', 'count', 'species').series.map((s) => s.points.length)).toEqual([
			12, 9, 14
		]);
	});

	it('bars: three, or six stacked segments with age', () => {
		expect(at('bar', 'species', 'count', 'none').bars).toHaveLength(3);
		const seg = at('bar', 'species', 'count', 'age').bars;
		expect(seg.map((b) => [b.x, b.group, b.y1 - b.y0])).toEqual([
			['BLACA', 'first-year', 228],
			['BLACA', 'adult', 95],
			['GOLDC', 'first-year', 290],
			['GOLDC', 'adult', 131],
			['REDWI', 'first-year', 259],
			['REDWI', 'adult', 97]
		]);
	});
});

describe('the code', () => {
	it.each(LIBRARIES)(
		'%s: the four-library panel is what the engine writes for the start',
		(lib) => {
			const g = codegen(specOf(START), lib);
			expect(g.ok && g.code).toBe(examples.libraries[lib]);
		}
	);

	it('every drawn choice has Altair code, and meta.docs covers every call in it', () => {
		const documented = new Set(meta.docs.flatMap(docMembers));
		const missing = new Set<string>();
		for (const c of drawn) {
			const g = codegen(specOf(c), 'altair');
			expect(g.ok, nameOf(c)).toBe(true);
			if (g.ok) for (const m of usedMembers(g.code)) if (!documented.has(m)) missing.add(m);
		}
		expect([...missing]).toEqual([]);
	});

	it('switching the mark changes one word of the Altair code', () => {
		const lines = (c: Choice) => {
			const g = codegen(specOf(c), 'altair');
			return g.ok ? g.code.split('\n') : [];
		};
		const a = lines(START);
		const b = lines({ ...START, mark: 'line' });
		const diff = a.filter((l, i) => l !== b[i]);
		expect(diff).toEqual(['alt.Chart(captures).mark_point().encode(']);
		expect(b).toContain('alt.Chart(captures).mark_line().encode(');
	});
});

crosscheck(
	'data-aesthetics-marks: every choice the lesson draws',
	Object.fromEntries(drawn.map((c) => [nameOf(c), specOf(c)]))
);

describe.skipIf(!hasVenvPython())('the Altair snippet, run in .venv', () => {
	const vegaOf = async (code: string) => {
		const { stdout, figures } = runFigures(code);
		expect(figures).toHaveLength(1);
		const vl = (figures[0] as unknown as { parsed: TopLevelSpec }).parsed;
		return { stdout, vf: await vegaFigure(vl) };
	};

	it('prints the mark, the encodings (sorted by channel) and 1,100 rows, then draws 1,100 points', async () => {
		const { stdout, vf } = await vegaOf(examples.grammar);
		expect(stdout.trim().split('\n')).toEqual([
			"mark: {'type': 'point'}",
			"encoding: {'color': {'field': 'species', 'type': 'nominal'}, 'x': {'field': 'wing_mm', 'type': 'quantitative'}, 'y': {'field': 'mass_g', 'type': 'quantitative'}}",
			'rows: 1100'
		]);
		expect(vf.panels[0].marks).toEqual([expect.objectContaining({ kind: 'point', n: 1100 })]);
		expect(vf.legend?.entries).toEqual(SPECIES.toSorted());
	});

	it('TryThis: mark_line joins each species’ birds into one line (three lines)', async () => {
		const code = examples.grammar.replace('mark_point()', 'mark_line()');
		expect(code).not.toBe(examples.grammar);
		const { stdout, vf } = await vegaOf(code);
		expect(stdout).toContain("mark: {'type': 'line'}");
		const line = vf.panels[0].marks.find((m) => m.kind === 'line')!;
		expect(line.n).toBe(3);
	});

	it('TryThis: species:O gives the species shades of one blue instead of three hues', async () => {
		const code = examples.grammar.replace('"species:N"', '"species:O"');
		expect(code).not.toBe(examples.grammar);
		const { vf: nominal } = await vegaOf(examples.grammar);
		const { vf } = await vegaOf(code);
		expect(nominal.legend?.colors).toEqual(['#4c78a8', '#f58518', '#e45756']);
		expect(vf.legend?.colors).toEqual(['#9cc8e2', '#5ba3cf', '#2978b8']);
	});

	it('Altair draws choices the lesson refuses: points on species (a strip per species)', async () => {
		const code = examples.grammar.replace('"wing_mm:Q"', '"species:N"');
		const { vf } = await vegaOf(code);
		expect(vf.x.domain).toEqual(SPECIES.toSorted());
		expect(vf.panels[0].marks).toEqual([expect.objectContaining({ kind: 'point', n: 1100 })]);
	});

	it('TryThis: wing_mm:N puts each of the 35 wing lengths on its own band, in sorted order', async () => {
		const code = examples.grammar.replace('"wing_mm:Q"', '"wing_mm:N"');
		expect(code).not.toBe(examples.grammar);
		const { vf } = await vegaOf(code);
		const domain = vf.x.domain as string[];
		expect(domain).toHaveLength(35);
		expect(domain.slice(0, 3)).toEqual(['50', '51', '52']);
	});
});

describe.skipIf(!hasVenvPython())('the seaborn panel, run in .venv', () => {
	/** Each line's number of points and the number of bands, after the TryThis edit. */
	const lines = (code: string) => {
		const out = runSnippet(`${code}
import json
print(json.dumps([sorted(len(l.get_xdata()) for l in ax.lines if len(l.get_xdata())), len(ax.collections)]))`);
		return JSON.parse(out.trim().split('\n').at(-1)!);
	};

	it('TryThis: lineplot draws the mean mass at each wing length, with bands; estimator=None one point per bird', () => {
		const code = examples.libraries.seaborn.replace('scatterplot', 'lineplot');
		expect(code).not.toBe(examples.libraries.seaborn);
		// 9, 12 and 14 wing lengths (goldcrest, blackcap, redwing), one band each
		expect(lines(code)).toEqual([[9, 12, 14], 3]);
		const none = code.replace('hue="species")', 'hue="species", estimator=None)');
		expect(none).not.toBe(code);
		expect(lines(none)).toEqual([[323, 356, 421], 0]);
	});
});
