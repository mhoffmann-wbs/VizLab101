// Pins every number content.{en,de}.md and the lesson state: the captures, the traces px builds for
// each colour (names, order, type, colour, points, hovertemplate, legend), the colours the species
// share, what hiding and isolating a trace leaves on the axes, the snippets' printouts and what each
// TryThis edit does; and that meta.docs covers every call. What plotly.js does with a click is
// checked in the browser (figure.ts).
import { describe, expect, it } from 'vitest';
import { docMembers, usedMembers } from '#lib/docs/index.ts';
import { PLOTLY } from '#lib/viz/palettes.ts';
import { hasVenvPython, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import meta from './meta.ts';
import {
	BIRDS,
	COLOURS,
	COLORWAY,
	FAT_RANGE,
	PLASMA,
	call,
	code,
	extent,
	fatColour,
	heaviest,
	hoverLines,
	isolate,
	levels,
	sharedColours,
	toggle,
	traces,
	type Colour
} from './figure.ts';

const TRY = {
	alphabet: [
		'color="species")',
		'color="species", color_discrete_sequence=px.colors.qualitative.Alphabet)'
	],
	svg: ['color="species")', 'color="species", render_mode="svg")'],
	hide: ['\nfig\n', '\nfig.update_traces(visible="legendonly", selector=dict(name="ROBIN"))\nfig\n']
} as const;

const species = traces('species');
const at = (name: string) => species.findIndex((t) => t.name === name);
const all = (ts = species) => ts.map(() => true);

describe('the model', () => {
	it('4,499 captures of 25 species, the first a robin; wing 8.2–153 mm, mass 4.8–192 g', () => {
		expect(BIRDS).toHaveLength(4499);
		expect(levels('species')).toHaveLength(25);
		expect(levels('species').slice(0, 3)).toEqual(['ROBIN', 'REDWI', 'GRETI']);
		expect(levels('species')[10]).toBe('CHIFF');
		expect(levels('species')[20]).toBe('LESWH');
		expect(levels('age')).toEqual(['first-year', 'adult']);
		expect(FAT_RANGE).toEqual([0, 7]);
		expect(extent(traces('none'), [true])).toEqual({ birds: 4499, x: [8.2, 153], y: [4.8, 192] });
	});

	it('the heaviest bird is a 192 g robin with a 73 mm wing; the heaviest fieldfare 125.4 g', () => {
		const top = heaviest(species, all())!;
		expect([top.trace.name, BIRDS[top.row].mass_g, BIRDS[top.row].wing_mm]).toEqual([
			'ROBIN',
			192,
			73
		]);
		expect(hoverLines(top.trace, top.row)).toEqual(['species=ROBIN', 'wing_mm=73', 'mass_g=192']);
		expect(hoverLines(traces('none')[0], top.row)).toEqual(['wing_mm=73', 'mass_g=192']);
		expect(hoverLines(traces('fat')[0], top.row)).toEqual(['wing_mm=73', 'mass_g=192', 'fat=1']);
		expect(extent([species[at('FIELD')]], [true])!.y[1]).toBe(125.4);
		// Four in five under 32 g; the first capture a first-year robin.
		expect(BIRDS.filter((b) => b.mass_g < 32).length / BIRDS.length).toBeCloseTo(0.82, 2);
		expect([BIRDS[0].species, BIRDS[0].age]).toEqual(['ROBIN', 'first-year']);
	});

	it('medians: robins 18.2 g, reed warblers 12.0 g (192 and 131 g are slips)', () => {
		const median = (name: string) => {
			const ms = species[at(name)].rows.map((i) => BIRDS[i].mass_g).sort((a, b) => a - b);
			const m = ms.length >> 1;
			return ms.length % 2 ? ms[m] : (ms[m - 1] + ms[m]) / 2;
		};
		expect(median('ROBIN').toFixed(1)).toBe('18.2');
		expect(median('REEWA').toFixed(1)).toBe('12.0');
	});

	it('25 species on 10 colours: every colour two or three species, ROBIN/CHIFF/LESWH blue', () => {
		const shared = sharedColours(species);
		expect(shared).toHaveLength(10);
		expect(shared.every((g) => g.names.length === 2 || g.names.length === 3)).toBe(true);
		expect(shared[0]).toEqual({ colour: '#636efa', names: ['ROBIN', 'CHIFF', 'LESWH'] });
		expect(sharedColours(traces('age'))).toEqual([]);
		expect(traces('age').map((t) => t.colour)).toEqual(['#636efa', '#EF553B']);
	});

	it('a click toggles one trace; a double-click shows it alone, and again shows all', () => {
		expect(toggle([true, true, true], 1)).toEqual([true, false, true]);
		expect(toggle([true, false, true], 1)).toEqual([true, true, true]);
		expect(isolate([true, true, true], 1)).toEqual([false, true, false]);
		expect(isolate([false, true, false], 1)).toEqual([true, true, true]);
		expect(isolate([true, false, false], 1)).toEqual([false, true, false]);
	});

	it('ROBIN hidden: the top is the 131 g reed warbler; WILWA alone: 8.2–73 mm, 7.4–63 g', () => {
		const noRobin = toggle(all(), at('ROBIN'));
		expect(extent(species, noRobin)).toEqual({ birds: 4499 - 538, x: [8.2, 153], y: [4.8, 131] });
		const top = heaviest(species, noRobin)!;
		expect(top.trace.name).toBe('REEWA');
		expect(extent(species, isolate(all(), at('WILWA')))).toEqual({
			birds: 398,
			x: [8.2, 73],
			y: [7.4, 63]
		});
		expect(
			extent(
				species,
				species.map(() => false)
			)
		).toBeNull();
	});

	it('four choices, each with its own code', () => {
		expect(new Set(COLOURS.map(code)).size).toBe(4);
		expect(call('species')).toBe(
			'fig = px.scatter(captures, x="wing_mm", y="mass_g", color="species")'
		);
	});
});

describe('docs', () => {
	it('meta.docs covers every call of the lesson code, the snippets and the TryThis edits', () => {
		const docs = meta.docs.flatMap(docMembers);
		const snippets = [
			...COLOURS.map(code),
			...Object.values(examples),
			code('species').replace(...TRY.hide)
		];
		for (const s of snippets) for (const m of usedMembers(s)) expect(docs, m).toContain(m);
	});
});

// ---- Against plotly ----------------------------------------------------------------------------------

const PROBE = String.raw`
import json as _json
_fig = fig
_out = {"traces": [{"name": t.name, "type": t.type, "x": list(t.x), "y": list(t.y),
                    "colour": t.marker.color if isinstance(t.marker.color, str) else None,
                    "markerColour": None if isinstance(t.marker.color, str) else list(t.marker.color),
                    "showlegend": t.showlegend, "legendgroup": t.legendgroup, "visible": t.visible,
                    "hovertemplate": t.hovertemplate} for t in _fig.data],
        "legendTitle": _fig.layout.legend.title.text,
        "coloraxis": [c[1] for c in _fig.layout.coloraxis.colorscale] if _fig.layout.coloraxis.colorscale else None,
        "colorbarTitle": _fig.layout.coloraxis.colorbar.title.text}
print("@@" + _json.dumps(_out, default=float))
`;

interface Probe {
	traces: {
		name: string;
		type: string;
		x: number[];
		y: number[];
		colour: string | null;
		markerColour: number[] | null;
		showlegend: boolean | null;
		legendgroup: string | null;
		visible: string | boolean | null;
		hovertemplate: string;
	}[];
	legendTitle: string | null;
	coloraxis: string[] | null;
	colorbarTitle: string | null;
}

const probe = (src: string): Probe => {
	const line = src.split('\n').find((l) => l.startsWith('@@'))!;
	return JSON.parse(line.slice(2));
};

describe.skipIf(!hasVenvPython())('px builds what the lesson draws', () => {
	const ps = Object.fromEntries(
		COLOURS.map((c) => [c, probe(runSnippet(code(c) + PROBE))])
	) as Record<Colour, Probe>;

	it('every choice: the traces’ names, order, type, points, colour, legend and hovertemplate', () => {
		for (const c of COLOURS) {
			const mine = traces(c);
			const py = ps[c].traces;
			expect(
				py.map((t) => t.name),
				c
			).toEqual(mine.map((t) => t.name));
			mine.forEach((t, k) => {
				const p = py[k];
				expect(p.type, `${c} ${t.name}`).toBe(t.type);
				expect(p.x, `${c} ${t.name}`).toEqual(t.rows.map((i) => BIRDS[i].wing_mm));
				expect(p.y, `${c} ${t.name}`).toEqual(t.rows.map((i) => BIRDS[i].mass_g));
				expect(p.colour, `${c} ${t.name}`).toBe(t.colour);
				expect(p.showlegend, `${c} ${t.name}`).toBe(t.showlegend);
				expect(p.hovertemplate, `${c} ${t.name}`).toBe(t.hovertemplate);
				expect(p.visible, `${c} ${t.name}`).toBeNull();
			});
		}
	});

	it('species: 25 scattergl traces in a legend titled "species", each its own legendgroup', () => {
		const p = ps.species;
		expect(p.traces).toHaveLength(25);
		expect(p.legendTitle).toBe('species');
		expect(p.traces.map((t) => t.legendgroup)).toEqual(p.traces.map((t) => t.name));
		expect(ps.age.legendTitle).toBe('age');
		expect(ps.none.legendTitle).toBeNull();
	});

	it('fat: one trace coloured by the column, on plasma 0–7 with a colour bar titled "fat"', () => {
		const p = ps.fat;
		expect(p.traces[0].markerColour).toEqual(BIRDS.map((b) => b.fat));
		expect(p.coloraxis).toEqual(PLASMA);
		expect(p.colorbarTitle).toBe('fat');
		expect(p.legendTitle).toBeNull();
		expect([fatColour(0), fatColour(7)]).toEqual([PLASMA[0], PLASMA[9]]);
	});

	it('the traces snippet prints 25 traces, the three blues among them', () => {
		const out = runSnippet(examples.traces);
		expect(out).toMatch(/^25 traces$/m);
		for (const name of ['ROBIN', 'CHIFF', 'LESWH'])
			expect(out).toMatch(new RegExp(`^${name}\\s+scattergl\\s+\\d+ #636efa$`, 'm'));
		expect(out).toMatch(/^ROBIN\s+scattergl\s+538 #636efa$/m);
		expect(out.trim().split('\n')).toHaveLength(26);
	});

	it('the go.Figure loop builds the same traces as px: True', () => {
		expect(runSnippet(examples.byHand).trim()).toBe('True');
		expect(COLORWAY.map((c) => c.toLowerCase())).toEqual(PLOTLY);
	});

	it('TryThis: the Alphabet sequence (26 colours) gives every species its own', () => {
		const out = runSnippet(examples.traces.replace(...TRY.alphabet));
		const colours = out
			.trim()
			.split('\n')
			.slice(1)
			.map((l) => l.split(' ').at(-1));
		expect(new Set(colours).size).toBe(25);
	});

	it('TryThis: render_mode="svg" makes every trace a scatter', () => {
		const out = runSnippet(examples.traces.replace(...TRY.svg));
		expect(out.match(/ scatter /g)).toHaveLength(25);
		expect(out).not.toMatch(/scattergl/);
	});

	it('TryThis: update_traces(visible="legendonly", selector=…) hides ROBIN alone', () => {
		const p = probe(runSnippet(code('species').replace(...TRY.hide) + PROBE));
		expect(p.traces.map((t) => t.visible)).toEqual(
			species.map((t) => (t.name === 'ROBIN' ? 'legendonly' : null))
		);
	});
});
