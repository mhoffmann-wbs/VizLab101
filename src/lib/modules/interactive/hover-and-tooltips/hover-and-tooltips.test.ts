// Pins every number content.{en,de}.md and the lesson state: the five planted errors and their
// records, the hovertemplate, customdata and hovertext px writes for each of the 32 choices, the
// labels they give, the snippets' printouts and Altair specs and what each TryThis edit does; and
// that meta.docs covers every call. How plotly.js and vega-embed draw a label is checked in the
// browser (PLAN.md).
import { describe, expect, it } from 'vitest';
import { compile } from 'vega-lite';
import { docMembers, usedMembers } from '#lib/docs/index.ts';
import { hasVenvPython, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import meta from './meta.ts';
import {
	BIRDS,
	PREAMBLE,
	RANGE,
	SUSPECTS,
	TRACE_COLOUR,
	allChoices,
	call,
	code,
	customdata,
	hovertemplate,
	labelLines,
	toggleExtra,
	type Choice
} from './hover.ts';

const FULL: Choice = { name: 'species', data: ['ring', 'caught_at', 'ringer'] };
const NONE: Choice = { name: 'none', data: [] };

const TRY = {
	only: [
		'hover_name="species")',
		'hover_name="species", hover_data={"wing_mm": False, "ring": True})'
	],
	noTooltip: ['    tooltip=["species", "ring", "caught_at", "ringer", "wing_mm", "mass_g"],\n', ''],
	markTooltip: ['mark_circle(size=20)', 'mark_circle(size=20, tooltip=True)'],
	format: [
		'"wing_mm", "mass_g"]',
		'"wing_mm", alt.Tooltip("mass_g", format=".1f", title="mass (g)")]'
	]
} as const;

const text = (c: Choice, row: number) => labelLines(c, row).map((l) => l.text);

describe('the model', () => {
	it('4,499 captures; five planted errors, from three ringers', () => {
		expect(BIRDS).toHaveLength(4499);
		expect(RANGE).toEqual({ x: [8.2, 153], y: [4.8, 192] });
		expect(SUSPECTS.map((r) => BIRDS[r])).toEqual([
			{
				capture_id: 538,
				species: 'ROBIN',
				wing_mm: 73,
				mass_g: 192,
				ring: 'SK00491',
				caught_at: '2026-04-22 09:48:00',
				ringer: 'AK'
			},
			{
				capture_id: 1336,
				species: 'REEWA',
				wing_mm: 67,
				mass_g: 131,
				ring: 'SK01163',
				caught_at: '2026-07-27 06:26:00',
				ringer: 'LT'
			},
			{
				capture_id: 1706,
				species: 'WILWA',
				wing_mm: 8.2,
				mass_g: 63,
				ring: 'SK01486',
				caught_at: '2026-08-19 04:31:00',
				ringer: 'AK'
			},
			{
				capture_id: 2278,
				species: 'LESWH',
				wing_mm: 66,
				mass_g: 126,
				ring: 'SK01991',
				caught_at: '2026-09-09 08:03:00',
				ringer: 'EB'
			},
			{
				capture_id: 3337,
				species: 'YEBWA',
				wing_mm: 55,
				mass_g: 63,
				ring: 'SK02953',
				caught_at: '2026-10-08 06:57:00',
				ringer: 'LT'
			}
		]);
		expect(SUSPECTS[0]).toBe(537);
	});

	it('the median mass of each suspect’s species: the slips are ten times it', () => {
		const median = (sp: string) => {
			const ms = BIRDS.filter((b) => b.species === sp)
				.map((b) => b.mass_g)
				.sort((a, b) => a - b);
			const m = ms.length >> 1;
			return ms.length % 2 ? ms[m] : (ms[m - 1] + ms[m]) / 2;
		};
		expect(['ROBIN', 'REEWA', 'LESWH', 'YEBWA', 'WILWA'].map(median)).toEqual([
			18.2, 12, 12.2, 6.6, 9.5
		]);
	});

	it('the five lie apart; 538 robins; none shares its minute; ringers AK, LT, AK, EB, LT', () => {
		const others = BIRDS.filter((_, r) => !SUSPECTS.includes(r));
		expect(Math.max(...others.filter((b) => b.wing_mm < 100).map((b) => b.mass_g))).toBe(30.7);
		expect(Math.min(...others.map((b) => b.wing_mm))).toBe(45);
		expect(BIRDS.filter((b) => b.species === 'ROBIN')).toHaveLength(538);
		for (const r of SUSPECTS)
			expect(BIRDS.filter((b) => b.caught_at === BIRDS[r].caught_at)).toHaveLength(1);
		expect(SUSPECTS.map((r) => BIRDS[r].ringer)).toEqual(['AK', 'LT', 'AK', 'EB', 'LT']);
		// Up to 7 birds share a minute elsewhere.
		const perMinute = new Map<string, number>();
		for (const b of BIRDS) perMinute.set(b.caught_at, (perMinute.get(b.caught_at) ?? 0) + 1);
		expect(Math.max(...perMinute.values())).toBe(7);
	});

	it('labels: wing and mass alone; with the name and every extra column, the record', () => {
		expect(text(NONE, 537)).toEqual(['wing_mm=73', 'mass_g=192']);
		expect(labelLines(FULL, 537)).toEqual([
			{ text: 'ROBIN', bold: true },
			{ text: '', bold: false },
			{ text: 'wing_mm=73', bold: false },
			{ text: 'mass_g=192', bold: false },
			{ text: 'ring=SK00491', bold: false },
			{ text: 'caught_at=2026-04-22 09:48:00', bold: false },
			{ text: 'ringer=AK', bold: false }
		]);
		expect(text({ name: 'none', data: ['ringer', 'ring'] }, 537)).toEqual([
			'wing_mm=73',
			'mass_g=192',
			'ringer=AK',
			'ring=SK00491'
		]);
	});

	it('hover_data keeps the order you list the columns in', () => {
		expect(toggleExtra([], 'ringer')).toEqual(['ringer']);
		expect(toggleExtra(['ringer'], 'ring')).toEqual(['ringer', 'ring']);
		expect(toggleExtra(['ringer', 'ring'], 'ringer')).toEqual(['ring']);
	});

	it('32 choices, each with its own code', () => {
		const all = allChoices();
		expect(all).toHaveLength(32);
		expect(new Set(all.map(code)).size).toBe(32);
		expect(call(NONE)).toBe('fig = px.scatter(captures, x="wing_mm", y="mass_g")');
		expect(call({ name: 'species', data: [] })).toBe(
			'fig = px.scatter(captures, x="wing_mm", y="mass_g", hover_name="species")'
		);
		expect(call(FULL)).toBe(
			'fig = px.scatter(\n    captures, x="wing_mm", y="mass_g",\n    hover_name="species", hover_data=["ring", "caught_at", "ringer"],\n)'
		);
	});
});

describe('docs', () => {
	it('meta.docs covers every call of the lesson code, the snippets and the TryThis edits', () => {
		const docs = meta.docs.flatMap(docMembers);
		const snippets = [
			...allChoices().map(code),
			...Object.values(examples),
			examples.altair.replace(...TRY.format)
		];
		for (const s of snippets) for (const m of usedMembers(s)) expect(docs, m).toContain(m);
	});
});

// ---- Against plotly and Altair -----------------------------------------------------------------------

const PROBE = String.raw`
import json as _json
def _probe(fig):
    t = fig.data[0]
    rows = ${JSON.stringify(SUSPECTS)}
    print("@@" + _json.dumps({
        "n": len(fig.data), "type": t.type, "colour": t.marker.color,
        "hovertemplate": t.hovertemplate,
        "customdata": None if t.customdata is None else [list(t.customdata[r]) for r in rows],
        "hovertext": None if t.hovertext is None else [t.hovertext[r] for r in rows],
        "hovermode": fig.layout.hovermode or fig.layout.template.layout.hovermode,
    }, default=str))
`;

interface Probe {
	n: number;
	type: string;
	colour: string;
	hovertemplate: string;
	customdata: (string | number)[][] | null;
	hovertext: string[] | null;
	hovermode: string;
}

const probes = (out: string): Probe[] =>
	out
		.split('\n')
		.filter((l) => l.startsWith('@@'))
		.map((l) => JSON.parse(l.slice(2)));

/** The tooltip Vega-Lite compiles for a mark and encoding: the signal vega-embed's handler shows. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const tooltipSignal = (s: any): string | null =>
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	(compile({ data: { values: [] }, mark: s.mark, encoding: s.encoding }).spec.marks as any)[0]
		.encode.update.tooltip?.signal ?? null;

const spec = (code: string) => {
	const out = runSnippet(
		`${code}\nimport json as _j\n_d = chart.to_dict()\nprint("@@" + _j.dumps({'mark': _d['mark'], 'encoding': _d['encoding']}))`
	);
	return JSON.parse(
		out
			.split('\n')
			.find((l) => l.startsWith('@@'))!
			.slice(2)
	);
};

describe.skipIf(!hasVenvPython())('px writes what the lesson draws', () => {
	const choices = allChoices();
	const ps = probes(
		runSnippet(PREAMBLE + PROBE + choices.map((c) => `${call(c)}\n_probe(fig)\n`).join(''))
	);

	it('every choice: one scattergl trace, its hovertemplate, customdata and hovertext', () => {
		expect(ps).toHaveLength(32);
		choices.forEach((c, k) => {
			const p = ps[k];
			const tag = JSON.stringify(c);
			expect([p.n, p.type, p.colour, p.hovermode], tag).toEqual([
				1,
				'scattergl',
				TRACE_COLOUR,
				'closest'
			]);
			expect(p.hovertemplate, tag).toBe(hovertemplate(c));
			expect(p.customdata, tag).toEqual(
				c.data.length ? SUSPECTS.map((r) => customdata(c, r)) : null
			);
			expect(p.hovertext, tag).toEqual(
				c.name === 'none' ? null : SUSPECTS.map((r) => BIRDS[r].species)
			);
		});
	});

	it('the template snippet: custom_data adds no line; row 537 holds the robin’s record', () => {
		const out = runSnippet(examples.template).trim().split('\n');
		expect(out).toEqual([
			'<b>%{hovertext}</b><br><br>wing_mm=%{x}<br>mass_g=%{y}<extra></extra>',
			"['SK00491' '2026-04-22 09:48:00' 'AK']"
		]);
	});

	it('TryThis: hover_data as a dict drops wing_mm and adds ring', () => {
		const ch: Choice = { name: 'species', data: [] };
		const out = runSnippet(code(ch).replace(...TRY.only) + PROBE + '_probe(fig)\n');
		expect(probes(out)[0].hovertemplate).toBe(
			'<b>%{hovertext}</b><br><br>mass_g=%{y}<br>ring=%{customdata[0]}<extra></extra>'
		);
	});

	it('Altair: six tooltip fields, all nominal but wing and mass; no tooltip without them', () => {
		const s = spec(examples.altair);
		expect(s.mark).toEqual({ type: 'circle', size: 20 });
		expect(s.encoding.tooltip).toEqual([
			{ field: 'species', type: 'nominal' },
			{ field: 'ring', type: 'nominal' },
			{ field: 'caught_at', type: 'nominal' },
			{ field: 'ringer', type: 'nominal' },
			{ field: 'wing_mm', type: 'quantitative' },
			{ field: 'mass_g', type: 'quantitative' }
		]);
		const bare = spec(examples.altair.replace(...TRY.noTooltip));
		expect(bare.encoding.tooltip).toBeUndefined();
		expect(bare.mark).toEqual({ type: 'circle', size: 20 });
		const own = spec(examples.altair.replace(...TRY.noTooltip).replace(...TRY.markTooltip));
		expect(own.mark).toEqual({ type: 'circle', size: 20, tooltip: true });
		// Compiled: no tooltip without one; `tooltip: true` shows the encoded fields, x and y only.
		expect(tooltipSignal(bare)).toBeNull();
		expect(tooltipSignal(own)).toBe(
			'{"wing_mm": format(datum["wing_mm"], ""), "mass_g": format(datum["mass_g"], "")}'
		);
		expect(tooltipSignal(s)).toMatch(
			/^\{"species": .*"mass_g": format\(datum\["mass_g"\], ""\)\}$/
		);
	});

	it('TryThis: alt.Tooltip with a format and a title', () => {
		const s = spec(examples.altair.replace(...TRY.format));
		expect(s.encoding.tooltip.at(-1)).toEqual({
			field: 'mass_g',
			format: '.1f',
			title: 'mass (g)',
			type: 'quantitative'
		});
		expect(tooltipSignal(s)).toMatch(/"mass \(g\)": format\(datum\["mass_g"\], "\.1f"\)\}$/);
	});
});
