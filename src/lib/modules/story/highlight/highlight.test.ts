// Pins every number the lesson and content.{en,de}.md state (the robin, the long-distance migrants and
// their places, the species under 60) against the engine's counts and pandas in .venv; the colour of
// every bar and the title in every library (figspec, colours as bars); the labels on the lit bars; and
// what the text says each library does (seaborn's saturation, barh's order, plotly's traces and
// category order, Altair's sort).
import { describe, expect, it } from 'vitest';
import { withVega } from '#lib/missions/figures.ts';
import { vegaFigure } from '#lib/gg/vega.ts';
import type { FigSpec } from '#lib/python/figspec.ts';
import type { Figure } from '#lib/python/figures.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import { BARS, CONDITION, LIT, TOTAL, pct, sum } from './questions.ts';

const BLUE = '#1f77b4';
const GREY = '#bbbbbb';
const LONG = [
	'Willow Warbler',
	'Sedge Warbler',
	'Garden Warbler',
	'Common Whitethroat',
	'Reed Warbler',
	'Lesser Whitethroat',
	'European Pied Flycatcher',
	'Spotted Flycatcher',
	'Common Redstart',
	'Yellow-browed Warbler',
	'Northern Wheatear'
];
const TITLE = 'Long-distance migrants: 11 of 25 species, 34 % of the captures';

describe('the numbers', () => {
	it('25 species, 4,499 captures; the robin on top with 538 (12 %), the wheatear last with 27', () => {
		expect([BARS.length, TOTAL]).toEqual([25, 4499]);
		expect([BARS[0].name, BARS[0].n, pct([BARS[0]])]).toEqual(['Robin', 538, 12]);
		expect([BARS.at(-1)!.name, BARS.at(-1)!.n]).toEqual(['Northern Wheatear', 27]);
		expect(LIT.most.map((b) => b.name)).toEqual(['Robin']);
	});

	it('long-distance: 11 species, 1,523 birds (34 %), places 3 to 25; only the willow warbler in the top six', () => {
		expect(LIT.long.map((b) => b.name)).toEqual(LONG);
		expect([LIT.long.length, sum(LIT.long), pct(LIT.long)]).toEqual([11, 1523, 34]);
		expect(LIT.long.map((b) => b.rank)).toEqual([3, 7, 9, 11, 12, 16, 18, 19, 20, 24, 25]);
		expect(LIT.long.filter((b) => b.rank <= 6).map((b) => b.name)).toEqual(['Willow Warbler']);
	});

	it('under 60: four species, the four bars at the bottom, 182 birds (4 %)', () => {
		expect(LIT.rare.map((b) => [b.name, b.n, b.rank])).toEqual([
			['Great Tit', 53, 22],
			['Blue Tit', 52, 23],
			['Yellow-browed Warbler', 50, 24],
			['Northern Wheatear', 27, 25]
		]);
		expect([sum(LIT.rare), pct(LIT.rare)]).toEqual([182, 4]);
	});
});

/** The bars of a figure: category → fill, and the categories top to bottom. */
async function barsOf(f: Figure): Promise<{ fs: FigSpec; fill: Record<string, string | null> }> {
	let fs = f.figspec!;
	if (f.kind === 'vegalite') fs = withVega(fs, await vegaFigure(JSON.parse(f.spec)));
	const m = fs.panels[0].marks.find((k) => k.kind === 'bar')!;
	return {
		fs,
		fill: Object.fromEntries(m.bars!.map((b, i) => [b[0] as string, m.colors![i]]))
	};
}

describe.skipIf(!hasVenvPython())('the Python', () => {
	it('pandas: the same three answers', () => {
		const out = runSnippet(examples.numbers);
		expect(out).toContain('Robin 538 12 %');
		expect(out).toContain('11 species, 1523 birds, 34 %');
		expect(out).toContain("['Willow Warbler', 'Sedge Warbler', 'Garden Warbler']");
		expect(out).toMatch(
			/GRETI\s+Great Tit\s+53\nBLUTI\s+Blue Tit\s+52\nYEBWA\s+Yellow-browed Warbler\s+50\nWHEAT\s+Northern Wheatear\s+27/
		);
	});

	it('every library: the robin on top, the 11 long-distance migrants blue, the rest grey, the title, no legend', async () => {
		const order = BARS.map((b) => b.name);
		for (const [lib, code] of Object.entries(examples.libraries)) {
			const { figures } = runFigures(code);
			expect(figures, lib).toHaveLength(1);
			const { fs, fill } = await barsOf(figures[0]);
			expect(fs.title, lib).toBe(TITLE);
			expect(fs.y.categories, lib).toEqual(order);
			expect(fs.legend, lib).toBeUndefined();
			expect(Object.keys(fill).sort(), lib).toEqual([...order].sort());
			for (const name of order)
				expect(fill[name], `${lib} ${name}`).toBe(LONG.includes(name) ? BLUE : GREY);
		}
	});

	it('the lit bars carry their numbers, the grey ones none', () => {
		const want = LIT.long.map((b) => String(b.n));
		const mpl = runSnippet(
			examples.libraries.matplotlib.replace('plt.show()', '') +
				'\nprint([t.get_text() for t in ax.texts if t.get_text()])'
		);
		expect(mpl.trim()).toBe(`[${want.map((n) => `'${n}'`).join(', ')}]`);
		// seaborn: one container per hue value, False first, so containers[1] holds the blue bars
		const sns = runSnippet(
			examples.libraries.seaborn +
				'\nprint(len(ax.containers), [len(c) for c in ax.containers], [t.get_text() for t in ax.texts if t.get_text()])'
		);
		expect(sns.trim()).toBe(`2 [14, 11] [${want.map((n) => `'${n}'`).join(', ')}]`);
		const px = runFigures(examples.libraries.plotly).figures[0] as unknown as {
			parsed: { data: { name: string; text: string[]; textposition: string }[] };
		};
		expect(px.parsed.data.map((t) => [t.name, t.text.filter(Boolean), t.textposition])).toEqual([
			['False', [], 'outside'],
			['True', want, 'outside']
		]);
	});

	it('the highlight is the condition the lesson shows', () => {
		for (const [q, cond] of Object.entries(CONDITION)) {
			const out = runSnippet(
				examples.libraries.matplotlib
					.replace('counts["strategy"] == "long-distance"', cond)
					.replace('plt.show()', '') + '\nprint(lit["name"].tolist())'
			);
			const names = LIT[q as keyof typeof LIT].map((b) => `'${b.name}'`).join(', ');
			expect(out.trim().split('\n').at(-1), q).toBe(`[${names}]`);
		}
	});

	it('seaborn desaturates by default (0.75): #1f77b4 becomes #3274a1, the grey stays', async () => {
		const code = examples.libraries.seaborn.replace(' saturation=1,', '');
		expect(code).not.toBe(examples.libraries.seaborn);
		const { fill } = await barsOf(runFigures(code).figures[0]);
		expect([...new Set(Object.values(fill))].sort()).toEqual(['#3274a1', GREY]);
		expect(
			runSnippet(
				'import seaborn as sns, inspect\nprint(inspect.signature(sns.barplot).parameters["saturation"].default)'
			).trim()
		).toBe('0.75');
	});

	it('matplotlib: barh draws the first bar at the bottom; invert_yaxis puts it on top', async () => {
		const code = examples.libraries.matplotlib.replace('ax.invert_yaxis()', '');
		const { fs } = await barsOf(runFigures(code).figures[0]);
		expect(fs.y.categories![0]).toBe('Northern Wheatear');
		expect(fs.y.categories!.at(-1)).toBe('Robin');
	});

	it('plotly: two traces; without category_orders each brings its own, grey first: robin at the bottom, the blue bars in a block above', async () => {
		const code = examples.libraries.plotly.replace(
			'             category_orders={"name": counts["name"].tolist()},\n',
			''
		);
		expect(code).not.toBe(examples.libraries.plotly);
		const { fs } = await barsOf(runFigures(code).figures[0]);
		const top = [...fs.y.categories!];
		expect(top.at(-1)).toBe('Robin');
		expect(top.slice(0, 11)).toEqual([...LONG].reverse());
	});

	it('Altair: sort=None keeps the rows’ order; without it the bars go A–Z', async () => {
		const code = examples.libraries.altair.replace('sort=None, ', '');
		expect(code).not.toBe(examples.libraries.altair);
		const { fs } = await barsOf(runFigures(code).figures[0]);
		expect(fs.y.categories).toEqual(BARS.map((b) => b.name).sort());
	});

	it('TryThis: the third question in matplotlib lights the four bars at the bottom; the title must change', async () => {
		const code = examples.libraries.matplotlib.replace(
			'counts["strategy"] == "long-distance"',
			'counts["count"] < 60'
		);
		const { fs, fill } = await barsOf(runFigures(code).figures[0]);
		expect(fs.title).toBe('Long-distance migrants: 4 of 25 species, 4 % of the captures');
		expect(Object.keys(fill).filter((k) => fill[k] === BLUE)).toEqual(LIT.rare.map((b) => b.name));
		const fixed = code.replace(
			/title = f"Long.*"/,
			'title = f"{len(lit)} species with fewer than 60 captures each"'
		);
		expect((await barsOf(runFigures(fixed).figures[0])).fs.title).toBe(
			'4 species with fewer than 60 captures each'
		);
	});
});
