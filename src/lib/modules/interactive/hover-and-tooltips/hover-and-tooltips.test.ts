// Pins every number content.{en,de}.md and the lesson state: the five planted errors and their
// records, the hovertemplate, customdata and hovertext px writes for each of the 32 choices, the
// labels they give, the snippets' printouts and Altair specs and what each TryThis edit does; and
// that meta.docs covers every call. How plotly.js and vega-embed draw a label is checked in the
// browser (PLAN.md).
import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { compile } from 'vega-lite';
import { docMembers, usedMembers } from '#lib/docs/index.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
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
import {
	COLOUR,
	DASH,
	DAYS,
	LABELS,
	MODES,
	SEASON,
	STRATEGIES,
	code as lineCode,
	tip
} from './days.ts';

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

// The second example's TryThis edits: [old, new] applied to examples.lines / examples.linesAltair.
const LINE_TRY: Record<string, [string, string]> = {
	closest: ['hovermode="x unified"', 'hovermode="closest"'],
	template: [
		'hovertemplate="%{y}"',
		'hovertemplate="%{x|%d %b}: %{y}<extra>%{fullData.name}</extra>"'
	],
	noFormat: ['fig.update_xaxes(hoverformat="%d %b")\n', '']
};
const ALT_TRY: Record<string, [string, string]> = {
	time: ['format="%d %b"', 'format="%d %b %H:%M"'],
	strings: ['chart = ', 'daily["day"] = daily["day"].dt.strftime("%Y-%m-%d")\nchart = '],
	utc: [
		'alt.Tooltip("day:T", format="%d %b")',
		'alt.Tooltip("day:T", timeUnit="utcyearmonthdate", format="%d %b")'
	]
};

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
			examples.altair.replace(...TRY.format),
			...Object.values(LINE_TRY).map((t) => examples.lines.replace(...t)),
			...Object.values(ALT_TRY).map((t) => examples.linesAltair.replace(...t))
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

// ---- The second example: three lines, three hover modes, dates in the hover -------------------------------
//
// What plotly.js 4.4 (the version plotly 7.3 writes for) shows was read off the figures in headless
// Chrome (Plotly.Fx.hover on 2026-10-14, and a real pointer for "closest") and is what days.ts `tip`
// rebuilds:
//  - px's default label (`strategy=…<br>day=%{x}<br>captures=%{y}`) shows the date as "Oct 14, 2026";
//  - "closest": one box, for the line nearest the pointer (short-distance, 278 at 14 Oct);
//  - "x": the axis' box "Oct 14, 2026" and one box per line, each with the whole default label; with
//    `%{x|%d %b}: %{y}<extra>%{fullData.name}</extra>` each box reads "14 Oct: 278" and its side
//    label the line's name; the axis' box still reads "Oct 14, 2026";
//  - "x unified": one box headed "Oct 14, 2026", then each line's default label; with
//    `hovertemplate="%{y}"` and `xaxis.hoverformat="%d %b"`: heading "14 Oct", lines
//    "long-distance : 8", "resident : 0", "short-distance : 278";
//  - `xaxis.hoverformat` also formats the `%{x}` of the default label ("day=14 Oct");
//  - the same under TZ=America/Los_Angeles and TZ=Asia/Tokyo (Chrome honours TZ): plotly.js shows the
//    date string as given ("14 Oct 00:00" with a time in the format), whatever the browser's clock.

const DAILY_JSON = String.raw`
import json
print("@@" + json.dumps({
    "rows": len(daily),
    "days": int(daily["day"].nunique()),
    "totals": daily.groupby("strategy")["captures"].sum().to_dict(),
    "table": [[d.strftime("%Y-%m-%d"), *row] for d, row in
              daily.pivot(index="day", columns="strategy", values="captures").iterrows()],
    "peak": daily.loc[daily["captures"].idxmax()].astype(str).tolist(),
    "oct14": daily[daily["day"] == "2026-10-14"].set_index("strategy")["captures"].to_dict(),
}))
`;

const PROBE_LINES = String.raw`
import json
def _probe(fig):
    print("@@" + json.dumps({
        "names": [t.name for t in fig.data],
        "dash": [t.line.dash for t in fig.data],
        "hovertemplate": [t.hovertemplate for t in fig.data],
        "hovermode": fig.layout.hovermode,
        "template_hovermode": fig.layout.template.layout.hovermode,
        "hoverformat": fig.layout.xaxis.hoverformat,
        "xtype": type(fig.data[0].x[0]).__name__,
        "x0": str(fig.data[0].x[0]),
    }))
`;

/** The Vega-Lite tooltip of the first point as Vega renders it, with the process' clock set to `tz`. */
function tooltipIn(tz: string, vlSpec: unknown): Record<string, string> {
	const script = `
import * as vega from 'vega';
import { compile } from 'vega-lite';
let input = '';
for await (const c of process.stdin) input += c;
const view = new vega.View(vega.parse(compile(JSON.parse(input)).spec), { renderer: 'none' });
await view.runAsync();
let found;
(function walk(n) {
  if (!n) return;
  if (n.role === 'mark' && n.marktype === 'symbol' && !found) found = n.items[0].tooltip;
  n.items?.forEach?.(walk);
})(view.scenegraph().root);
console.log(JSON.stringify(found));
`;
	const out = execFileSync(process.execPath, ['--input-type=module', '-e', script], {
		cwd: process.cwd(),
		env: { ...process.env, TZ: tz },
		input: JSON.stringify(vlSpec),
		encoding: 'utf8'
	});
	return JSON.parse(out);
}

describe('the three lines: the model', () => {
	it('238 days with captures, 15 March to 15 November; 278 short-distance birds on 14 October', () => {
		expect(DAYS).toHaveLength(238);
		expect(SEASON).toEqual({ first: '2026-03-15', last: '2026-11-15', span: 245 });
		const totals = STRATEGIES.map((_, j) => DAYS.reduce((a, d) => a + d.count[j], 0));
		expect(totals).toEqual([1523, 352, 2624]);
		expect(totals.reduce((a, b) => a + b)).toBe(4499);
		const oct = DAYS.find((d) => d.iso === '2026-10-14')!;
		expect(oct.count).toEqual([8, 0, 278]);
		expect(Math.max(...DAYS.flatMap((d) => d.count))).toBe(278);
	});

	it('px.line(line_dash="strategy") draws solid, dotted, dashed; three series colours', () => {
		expect(DASH).toEqual({ 'long-distance': undefined, resident: '2 3', 'short-distance': '7 4' });
		expect(new Set(Object.values(COLOUR)).size).toBe(3);
	});

	it('what each hovermode and label shows on 14 October (browser-checked texts)', () => {
		const d = DAYS.find((x) => x.iso === '2026-10-14')!;
		const def = (s: string, v: number) => [`strategy=${s}`, 'day=Oct 14, 2026', `captures=${v}`];
		expect(tip('closest', 'default', d, 'short-distance')).toEqual({
			boxes: [{ strategy: 'short-distance', lines: def('short-distance', 278) }],
			unified: false
		});
		expect(tip('closest', 'format', d, 'short-distance')).toEqual({
			boxes: [{ strategy: 'short-distance', lines: ['14 Oct: 278'], extra: 'short-distance' }],
			unified: false
		});
		const x = tip('x', 'default', d, 'resident');
		expect([x.header, x.unified, x.boxes.map((b) => b.lines)]).toEqual([
			'Oct 14, 2026',
			false,
			[def('long-distance', 8), def('resident', 0), def('short-distance', 278)]
		]);
		const xf = tip('x', 'format', d, 'resident');
		expect(xf.header).toBe('Oct 14, 2026');
		expect(xf.boxes.map((b) => [b.lines[0], b.extra])).toEqual([
			['14 Oct: 8', 'long-distance'],
			['14 Oct: 0', 'resident'],
			['14 Oct: 278', 'short-distance']
		]);
		const u = tip('x unified', 'default', d, 'resident');
		expect([u.header, u.unified, u.boxes.map((b) => b.lines)]).toEqual([
			'Oct 14, 2026',
			true,
			[def('long-distance', 8), def('resident', 0), def('short-distance', 278)]
		]);
		const uf = tip('x unified', 'format', d, 'resident');
		expect(uf.header).toBe('14 Oct');
		expect(uf.boxes.map((b) => b.lines[0])).toEqual([
			'long-distance : 8',
			'resident : 0',
			'short-distance : 278'
		]);
	});
});

describe.skipIf(!hasVenvPython())('the three lines against px and Altair', () => {
	const base = examples.lines.split('print(fig.layout.hovermode)')[0];
	const probed = (out: string) =>
		out
			.split('\n')
			.filter((l) => l.startsWith('@@'))
			.map((l) => JSON.parse(l.slice(2)));
	/** The snippet without its two prints and its last line, then the probe. */
	const tail = examples.lines
		.split('print(fig.data[0].hovertemplate)\n')[1]
		.replace(/\nfig$/, '\n');

	it('the table: 714 rows, the same counts as the lesson, 14 October as the peak', () => {
		const [t] = probed(runSnippet(base + DAILY_JSON));
		expect([t.rows, t.days]).toEqual([714, 238]);
		expect(t.totals).toEqual({ 'long-distance': 1523, resident: 352, 'short-distance': 2624 });
		expect(t.oct14).toEqual({ 'long-distance': 8, resident: 0, 'short-distance': 278 });
		expect(t.peak[0]).toContain('2026-10-14');
		expect(t.table).toEqual(DAYS.map((d) => [d.iso, ...d.count]));
	});

	it('the snippet: no hovermode on the figure (the template’s closest), px’s label, then x unified', () => {
		expect(runSnippet(examples.lines).trim().split('\n')).toEqual([
			'None',
			'strategy=long-distance<br>day=%{x}<br>captures=%{y}<extra></extra>'
		]);
		const [before, after] = probed(
			runSnippet(base + PROBE_LINES + '_probe(fig)\n' + tail + '_probe(fig)\n')
		);
		expect(before).toEqual({
			names: [...STRATEGIES],
			dash: ['solid', 'dot', 'dash'],
			hovertemplate: STRATEGIES.map(
				(s) => `strategy=${s}<br>day=%{x}<br>captures=%{y}<extra></extra>`
			),
			hovermode: null,
			template_hovermode: 'closest',
			hoverformat: null,
			xtype: 'datetime64',
			x0: '2026-03-15T00:00:00.000000'
		});
		expect(after).toMatchObject({
			hovermode: 'x unified',
			hovertemplate: ['%{y}', '%{y}', '%{y}'],
			hoverformat: '%d %b'
		});
	});

	it('the lesson’s code for every mode and label is what the figure gets', () => {
		let prog = 'import plotly.graph_objects as go\nbase = fig\n';
		const combos = MODES.flatMap((m) => LABELS.map((l) => [m, l] as const));
		for (const [m, l] of combos) prog += `fig = go.Figure(base)\n${lineCode(m, l)}\n_probe(fig)\n`;
		probed(runSnippet(base + PROBE_LINES + prog)).forEach((p, i) => {
			const [m, l] = combos[i];
			const tag = `${m} ${l}`;
			expect(p.hovermode, tag).toBe(m);
			if (l === 'default') {
				expect(p.hoverformat, tag).toBeNull();
				expect(p.hovertemplate[0], tag).toMatch(/^strategy=/);
			} else if (m === 'x unified') {
				expect([p.hoverformat, p.hovertemplate[0]], tag).toEqual(['%d %b', '%{y}']);
			} else {
				expect([p.hoverformat, p.hovertemplate[0]], tag).toEqual([
					null,
					'%{x|%d %b}: %{y}<extra>%{fullData.name}</extra>'
				]);
			}
		});
		// The snippet's own three lines are the lesson's "x unified" + "format" choice.
		expect(examples.lines).toContain(lineCode('x unified', 'format'));
	});

	it('TryThis: "closest", a template with a date format, no hoverformat', () => {
		const probe = (code: string) =>
			probed(runSnippet(code.replace(/\nfig$/, '\n') + PROBE_LINES + '_probe(fig)\n'))[0];
		expect(probe(examples.lines.replace(...LINE_TRY.closest)).hovermode).toBe('closest');
		const b = probe(examples.lines.replace(...LINE_TRY.closest).replace(...LINE_TRY.template));
		expect(b.hovertemplate).toEqual(
			STRATEGIES.map(() => '%{x|%d %b}: %{y}<extra>%{fullData.name}</extra>')
		);
		const c = probe(examples.lines.replace(...LINE_TRY.noFormat));
		expect([c.hovermode, c.hoverformat]).toEqual(['x unified', null]);
	});

	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const spec = (code: string) => (runFigures(code).figures[0] as { parsed: any }).parsed;

	it('Altair: a tooltip per point; the date is a temporal field with a format', () => {
		const s = spec(examples.linesAltair);
		expect(s.mark).toEqual({ type: 'line', point: true });
		expect(s.encoding.x).toEqual({ field: 'day', type: 'temporal' });
		expect(s.encoding.tooltip).toEqual([
			{ field: 'day', format: '%d %b', type: 'temporal' },
			{ field: 'strategy', type: 'nominal' },
			{ field: 'captures', type: 'quantitative' }
		]);
		expect(s.encoding.strokeDash).toEqual({ field: 'strategy', type: 'nominal' });
		// The inline data carries the day as an ISO string without a zone.
		const ds = Object.values(s.datasets)[0] as Record<string, unknown>[];
		expect(ds).toHaveLength(714);
		expect(ds[0]).toEqual({ day: '2026-03-15T00:00:00', strategy: 'long-distance', captures: 0 });
		// No `hovermode`: a tooltip belongs to the mark under the pointer.
		expect(JSON.stringify(s)).not.toContain('hovermode');
	});

	it('time zones: a zone-less datetime shows the same day everywhere; a date-only string moves', () => {
		const naive = spec(examples.linesAltair);
		for (const tz of ['UTC', 'America/Los_Angeles', 'Asia/Tokyo', 'Europe/Berlin'])
			expect(tooltipIn(tz, naive).day, tz).toBe('15 Mar');
		// A date-only string is read as UTC midnight by the browser, and shown in its own zone.
		const dateOnly = spec(examples.linesAltair.replace(...ALT_TRY.strings));
		expect(Object.values(dateOnly.datasets)[0]).toSatisfy(
			(d: { day: string }[]) => d[0].day === '2026-03-15'
		);
		expect(tooltipIn('UTC', dateOnly).day).toBe('15 Mar');
		expect(tooltipIn('Europe/Berlin', dateOnly).day).toBe('15 Mar');
		expect(tooltipIn('Asia/Tokyo', dateOnly).day).toBe('15 Mar');
		expect(tooltipIn('America/Los_Angeles', dateOnly).day).toBe('14 Mar');
		// With the time in the format the shift shows on either side of Greenwich.
		const withTime = spec(
			examples.linesAltair.replace(...ALT_TRY.strings).replace(...ALT_TRY.time)
		);
		expect(tooltipIn('Europe/Berlin', withTime).day).toBe('15 Mar 01:00');
		expect(tooltipIn('America/Los_Angeles', withTime).day).toBe('14 Mar 17:00');
		// ... and the zone-less datetime shows midnight, the time the data has, in every zone.
		const naiveTime = spec(examples.linesAltair.replace(...ALT_TRY.time));
		expect(naiveTime.encoding.tooltip[0].format).toBe('%d %b %H:%M');
		for (const tz of ['UTC', 'America/Los_Angeles', 'Asia/Tokyo'])
			expect(tooltipIn(tz, naiveTime).day, tz).toBe('15 Mar 00:00');
		// A `utc` time unit on zone-less data reads local midnight as a UTC time: east of Greenwich
		// the day moves back.
		const utc = spec(examples.linesAltair.replace(...ALT_TRY.utc));
		expect(utc.encoding.tooltip[0]).toEqual({
			field: 'day',
			format: '%d %b',
			timeUnit: 'utcyearmonthdate',
			type: 'temporal'
		});
		expect(Object.values(tooltipIn('Asia/Tokyo', utc))[0]).toBe('14 Mar');
		expect(Object.values(tooltipIn('Europe/Berlin', utc))[0]).toBe('14 Mar');
		expect(Object.values(tooltipIn('UTC', utc))[0]).toBe('15 Mar');
	});
});
