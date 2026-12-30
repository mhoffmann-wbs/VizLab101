// Pins every number content.{en,de}.md, the lesson and the jobs state: the five the filter selects,
// what px, update_traces and add_annotation write for each of the 16 carrier choices, what the
// reader gets in each state, the file sizes the weight snippet prints, the matplotlib paper copy and
// what each TryThis edit does; and that meta.docs covers every call. How plotly.js places the
// annotations is checked in the browser (PLAN.md).
import { describe, expect, it } from 'vitest';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import { modules } from '#lib/modules/registry.ts';
import examples from './examples.ts';
import { FORMS, JOBS, verdict } from './jobs.ts';
import {
	BIRDS,
	HEX,
	NOTES,
	SUSPECTS,
	TITLE,
	TRACE_COLOUR,
	allCarriers,
	code,
	isError,
	reading,
	type Carriers
} from './paper.ts';

const NONE: Carriers = { hover: false, title: false, highlight: false, annotate: false };
const ALL: Carriers = { hover: true, title: true, highlight: true, annotate: true };

const TRY = {
	image: [
		'fig.write_html("captures_cdn.html", include_plotlyjs="cdn")',
		'fig.write_html("captures_cdn.html", include_plotlyjs="cdn")\nfig.write_image("captures.png")'
	],
	columns: [
		'alt.Chart(captures)',
		'alt.Chart(captures[["species", "ring", "caught_at", "wing_mm", "mass_g"]])'
	],
	svg: ['fig.savefig("captures.png", dpi=200)', 'fig.savefig("captures.svg")']
} as const;

describe('the model', () => {
	it('the filter selects exactly the five, in file order', () => {
		expect(BIRDS.filter(isError).map((b) => b.species)).toEqual([
			'ROBIN',
			'REEWA',
			'WILWA',
			'LESWH',
			'YEBWA'
		]);
		expect(SUSPECTS.every((r) => isError(BIRDS[r]))).toBe(true);
		expect(BIRDS.length - SUSPECTS.length).toBe(4494);
	});

	it('the notes: species and ring, REEWA and LESWH pushed apart by hand', () => {
		expect(NOTES.map((n) => [n.text, n.ax, n.ay])).toEqual([
			['ROBIN SK00491', 40, 0],
			['REEWA SK01163', 40, -12],
			['WILWA SK01486', 20, 24],
			['LESWH SK01991', 40, 12],
			['YEBWA SK02953', 40, 0]
		]);
		expect(NOTES.map((n) => BIRDS[n.row].mass_g)).toEqual([192, 131, 63, 126, 63]);
	});

	it('what the reader gets: the page carries title and annotations, the screen adds hover', () => {
		expect(reading('screen', NONE)).toEqual({ spot: 'none', meaning: 'none', which: 'none' });
		expect(reading('screen', { ...NONE, hover: true })).toEqual({
			spot: 'none',
			meaning: 'none',
			which: 'pointer'
		});
		expect(reading('paper', { ...NONE, hover: true })).toEqual({
			spot: 'none',
			meaning: 'none',
			which: 'none'
		});
		for (const m of ['screen', 'paper'] as const)
			expect(reading(m, { ...NONE, title: true, highlight: true, annotate: true })).toEqual({
				spot: 'page',
				meaning: 'page',
				which: 'page'
			});
		expect(reading('paper', { ...NONE, annotate: true }).spot).toBe('page');
	});

	it('16 choices; the code without carriers is the plain px.scatter', () => {
		expect(allCarriers()).toHaveLength(16);
		expect(new Set(allCarriers().map(code)).size).toBe(16);
		expect(code(NONE)).toBe(
			'import pandas as pd\nimport plotly.express as px\n\ncaptures = pd.read_csv("captures.csv")\n\nfig = px.scatter(captures, x="wing_mm", y="mass_g")\nfig\n'
		);
	});
});

describe('the jobs', () => {
	it('six jobs, every form the best for at least one; links name real modules', () => {
		expect(JOBS).toHaveLength(6);
		expect(new Set(JOBS.map((j) => j.id)).size).toBe(6);
		for (const f of FORMS) expect(JOBS.some((j) => j.best === f)).toBe(true);
		const slugs = new Set(modules.map((m) => `${m.chapter}/${m.slug}`));
		for (const j of JOBS) {
			expect(slugs.has(j.link), j.link).toBe(true);
			expect(j.ok === undefined || j.ok !== j.best).toBe(true);
			// A second form that works needs a text saying what it costs, in both languages.
			expect(Boolean(j.text.en.ok), j.id).toBe(Boolean(j.ok));
			expect(Boolean(j.text.de.ok), j.id).toBe(Boolean(j.ok));
		}
		expect(JOBS.map((j) => FORMS.map((f) => verdict(j, f)))).toEqual([
			['no', 'ok', 'best'],
			['best', 'no', 'no'],
			['best', 'ok', 'no'],
			['no', 'best', 'no'],
			['no', 'best', 'ok'],
			['best', 'no', 'no']
		]);
	});

	it('the fall of 14 October: 286 birds', () => {
		expect(BIRDS.filter((b) => b.caught_at.startsWith('2026-10-14'))).toHaveLength(286);
	});
});

const PROBE = String.raw`
import json as _json
def _probe(fig):
    t = fig.data[0]
    c = t.marker.color
    print("@@" + _json.dumps({
        "n": len(fig.data), "type": t.type,
        "colour": c if c is None or isinstance(c, str) else sorted(set(c)),
        "errorColours": None if c is None or isinstance(c, str) else [c[r] for r in ${JSON.stringify(SUSPECTS)}],
        "crimson": None if c is None or isinstance(c, str) else list(c).count("crimson"),
        "hovertemplate": t.hovertemplate,
        "title": fig.layout.title.text,
        "notes": [{"text": a.text, "x": a.x, "y": a.y, "ax": a.ax, "ay": a.ay, "xanchor": a.xanchor,
                   "showarrow": a.showarrow} for a in fig.layout.annotations],
        "defaults": fig.layout.template.layout.annotationdefaults.to_plotly_json(),
    }))
`;

describe.skipIf(!hasVenvPython())('px writes what the lesson draws', () => {
	const choices = allCarriers();
	const ps = runSnippet(PROBE + choices.map((c) => `${code(c)}_probe(fig)\n`).join(''))
		.split('\n')
		.filter((l) => l.startsWith('@@'))
		.map((l) => JSON.parse(l.slice(2)));

	it('every choice: one scattergl trace, its colours, hover, title and annotations', () => {
		expect(ps).toHaveLength(16);
		choices.forEach((c, k) => {
			const p = ps[k];
			const tag = JSON.stringify(c);
			expect([p.n, p.type], tag).toEqual([1, 'scattergl']);
			if (c.highlight) {
				expect(p.colour, tag).toEqual(['crimson', 'darkgrey']);
				expect(p.errorColours, tag).toEqual(Array(5).fill('crimson'));
				expect(p.crimson, tag).toBe(5);
			} else expect(p.colour, tag).toBe(TRACE_COLOUR);
			expect(p.hovertemplate, tag).toBe(
				c.hover
					? '<b>%{hovertext}</b><br><br>wing_mm=%{x}<br>mass_g=%{y}<br>ring=%{customdata[0]}<br>caught_at=%{customdata[1]}<extra></extra>'
					: 'wing_mm=%{x}<br>mass_g=%{y}<extra></extra>'
			);
			expect(p.title, tag).toBe(c.title ? TITLE : null);
			expect(p.notes, tag).toEqual(
				c.annotate
					? NOTES.map((n) => ({
							text: n.text,
							x: BIRDS[n.row].wing_mm,
							y: BIRDS[n.row].mass_g,
							ax: n.ax,
							ay: n.ay,
							xanchor: 'left',
							showarrow: null
						}))
					: []
			);
			expect(p.defaults, tag).toEqual({ arrowcolor: '#2a3f5f', arrowhead: 0, arrowwidth: 1 });
		});
	});

	it('plotly’s named colours', () => {
		expect(HEX).toEqual({ crimson: '#dc143c', darkgrey: '#a9a9a9' });
		const out = runSnippet(
			'import matplotlib.colors as mc\nprint(mc.to_hex("crimson"), mc.to_hex("darkgrey"))'
		);
		expect(out.trim()).toBe('#dc143c #a9a9a9');
		expect(code(ALL)).toContain('marker_color=captures.error.map(');
	});

	it('the weight snippet: 5 MB with plotly.js inside, 293 kB without, Altair 1 MB', () => {
		expect(runSnippet(examples.weight).trimEnd().split('\n')).toEqual([
			'captures.html           5,009 kB',
			'captures_cdn.html         293 kB',
			'captures_altair.html    1,010 kB'
		]);
	});

	it('the CDN file loads plotly.js from the web and holds every point; Altair inlines every column', () => {
		const out = runSnippet(
			`${examples.weight}\nimport re\ns = open("captures_cdn.html").read()\nprint(re.findall(r'<script[^>]*src="([^"]*)"', s))\nprint(s.count('"SK0'))\na = open("captures_altair.html").read()\nprint(re.findall(r'src="([^"]*)"', a))\nprint(all(f'"{c}"' in a for c in captures.columns), len(captures.columns))`
		)
			.trimEnd()
			.split('\n')
			.slice(3);
		expect(out).toEqual([
			"['https://cdn.plot.ly/plotly-4.4.0.min.js']",
			'4499',
			"['https://cdn.jsdelivr.net/npm/vega@6', 'https://cdn.jsdelivr.net/npm/vega-lite@6.1.0', 'https://cdn.jsdelivr.net/npm/vega-embed@7']",
			'True 12'
		]);
	});

	it('TryThis: write_image needs Kaleido', () => {
		expect(() => runSnippet(examples.weight.replace(...TRY.image))).toThrow(
			/RuntimeError: \nImage export requires the Kaleido package, v1\.0\.0 or greater/
		);
	});

	it('TryThis: Altair’s PNG needs vl-convert-python', () => {
		expect(() =>
			runSnippet(
				examples.weight.replace('chart.save("captures_altair.html")', 'chart.save("captures.png")')
			)
		).toThrow(/ValueError: Saving charts in 'png' format requires the vl-convert-python package/);
	});

	it('TryThis: five columns instead of twelve halve Altair’s file', () => {
		const out = runSnippet(examples.weight.replace(...TRY.columns))
			.trimEnd()
			.split('\n');
		expect(out[2]).toBe('captures_altair.html      496 kB');
	});

	it('the paper copy: grey birds, five crimson, five labels, the finding as the title', () => {
		const { figures, files } = runFigures(examples.paper);
		expect(figures).toHaveLength(1);
		expect(files.map((f) => f.name)).toEqual(['captures.png']);
		const out = runSnippet(
			`${examples.paper}\nimport os\nfrom matplotlib.colors import to_hex\nprint([t.get_text() for t in ax.texts])\nprint([len(c.get_offsets()) for c in ax.collections], [to_hex(c.get_facecolor()[0]) for c in ax.collections])\nprint(ax.get_title(), fig.get_size_inches().tolist())\nprint(os.path.getsize("captures.png") // 1000)`
		)
			.trimEnd()
			.split('\n');
		expect(out.slice(0, 3)).toEqual([
			"['ROBIN SK00491', 'REEWA SK01163', 'WILWA SK01486', 'LESWH SK01991', 'YEBWA SK02953']",
			"[4499, 5] ['#a9a9a9', '#dc143c']",
			"Five of the 4,499 captures can't be right [6.4, 4.0]"
		]);
		// The PNG's size depends on the renderer's build (67 kB here, 78 kB in Pyodide); the text says
		// "well under 100 kB".
		expect(Number(out[3])).toBeGreaterThan(50);
		expect(Number(out[3])).toBeLessThan(90);
	});

	it('TryThis: the same figure as SVG is about half a megabyte: every dot an element', () => {
		const out = runSnippet(
			`${examples.paper}\n${TRY.svg[1]}\nimport os\nprint(os.path.getsize("captures.svg") // 1000)\nprint(open("captures.svg").read().count("<use "))`
		)
			.trimEnd()
			.split('\n');
		expect(Number(out[0])).toBeGreaterThan(450);
		expect(Number(out[0])).toBeLessThan(560);
		expect(Number(out[1])).toBeGreaterThanOrEqual(4504);
	});
});
