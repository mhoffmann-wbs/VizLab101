// Pins every number content.{en,de}.md and the lesson state: the colours each palette's three
// strategies get as seen with each vision (against the snippet run in .venv), how far apart they look
// (CIEDE2000, lib/viz/cvd.ts), the lines (against days.ts), the four-library panel (codegen +
// crosscheck, colours included) and what the TryThis edits do.
import { describe, expect, it } from 'vitest';
import { codegen, LIBRARIES } from '#lib/gg/codegen/index.ts';
import { crosscheck } from '#lib/gg/crosscheck.ts';
import { render } from '#lib/gg/render.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import { difference } from '#lib/viz/cvd.ts';
import { lightness } from '#lib/viz/palettes.ts';
import { DAYS, SMOOTH_BY } from '../../choosing/change-over-time/days.ts';
import examples from './examples.ts';
import {
	HARD,
	PALETTE_NAMES,
	PALETTES,
	PEAKS,
	STRATEGIES,
	VISIONS,
	closest,
	pairs,
	seen,
	spec
} from './seen.ts';

const r1 = (v: number) => Math.round(v * 10) / 10;

describe('the closest pair, every palette and vision', () => {
	// [normal, protanopia, deuteranopia], CIEDE2000 to one decimal.
	const table = {
		matplotlib: [52.4, 1.4, 14.5],
		deep: [44.1, 4.8, 9.6],
		plotly: [45.0, 24.0, 18.5],
		altair: [25.5, 20.3, 12.9],
		colorblind: [38.1, 16.3, 24.3]
	};
	it.each(PALETTE_NAMES)('%s', (p) => {
		expect(VISIONS.map((v) => r1(closest(p, v).dE))).toEqual(table[p]);
	});

	it('with a deficiency the closest pair is always resident / short-distance', () => {
		for (const p of PALETTE_NAMES)
			for (const v of ['protanopia', 'deuteranopia'] as const)
				expect([closest(p, v).a, closest(p, v).b]).toEqual(['resident', 'short-distance']);
	});

	it(`below ${HARD}: matplotlib (protanopia) and seaborn "deep" (both); nothing with normal vision`, () => {
		const hard = PALETTE_NAMES.flatMap((p) =>
			VISIONS.filter((v) => closest(p, v).dE < HARD).map((v) => `${p} ${v}`)
		);
		expect(hard).toEqual(['matplotlib protanopia', 'deep protanopia', 'deep deuteranopia']);
	});

	it('matplotlib, protanopia: orange and green both turn olive, L* 60 each', () => {
		const c = seen('matplotlib', 'protanopia');
		expect([c.resident, c['short-distance']]).toEqual(['#a59100', '#a39119']);
		expect([r1(lightness(c.resident)), r1(lightness(c['short-distance']))]).toEqual([60.1, 60.0]);
		// the blue stays blue and far from both
		expect(c['long-distance']).toBe('#5a79b7');
		expect(Math.min(...pairs('matplotlib', 'protanopia').map((p) => p.dE)).toFixed(1)).toBe('1.4');
	});

	it('Altair’s third colour is red, so its closest pair is orange and red even with normal vision', () => {
		expect(PALETTES.altair).toEqual(['#4c78a8', '#f58518', '#e45756']);
		expect(closest('altair', 'normal').a).toBe('resident');
	});

	it('seaborn "colorblind" stays above 16 in every vision', () => {
		for (const v of VISIONS) expect(closest('colorblind', v).dE).toBeGreaterThan(16);
	});
});

describe('the lines', () => {
	it('peaks: short-distance 95 on 13 October, long-distance 28 on 27 August, residents below 5', () => {
		const peak = (s: (typeof STRATEGIES)[number]) => [DAYS[PEAKS[s].x].date, r1(PEAKS[s].y)];
		expect(peak('short-distance')).toEqual(['2026-10-13', 94.7]);
		expect(peak('long-distance')).toEqual(['2026-08-27', 28.3]);
		expect(PEAKS.resident.y).toBeLessThan(5);
	});
});

describe('the four-library panel', () => {
	it('three lines in the colorblind colours; no long-distance migrant in March, no short-distance one in July', () => {
		const r = render(spec);
		const months = r.panels[0].series.map((s) => s.points.map((p) => p.x));
		expect(months).toEqual([
			[4, 5, 6, 7, 8, 9, 10, 11],
			[3, 4, 5, 6, 7, 8, 9, 10, 11],
			[3, 4, 5, 6, 8, 9, 10, 11]
		]);
		expect(r.legend?.colors).toEqual(PALETTES.colorblind);
	});

	it.each(LIBRARIES)('%s: the snippet is what the grammar engine writes for spec', (lib) => {
		const g = codegen(spec, lib);
		expect(g.ok && g.code).toBe(examples.libraries[lib]);
	});
});

crosscheck('colour-vision-deficiency: captures per month in stated colours', { spec });

describe.skipIf(!hasVenvPython())('the panels, run in .venv', () => {
	const strip = (code: string) => code.replace('plt.show()', '');
	/** The `seen` dict the snippet prints for each vision. */
	function printed(out: string): Record<string, Record<string, string>> {
		return Object.fromEntries(
			out
				.trim()
				.split('\n')
				.filter((l) => /^(normal|protanopia|deuteranopia) \{/.test(l))
				.map((l) => {
					const i = l.indexOf(' ');
					return [l.slice(0, i), JSON.parse(l.slice(i + 1).replace(/'/g, '"'))];
				})
		);
	}

	it('prints the colours the lesson draws, for every vision', () => {
		const out = printed(runSnippet(strip(examples.seen)));
		for (const v of VISIONS) expect(out[v], v).toEqual(seen('matplotlib', v));
	});

	it('draws the lesson’s 7-day means', () => {
		const out = runSnippet(`${strip(examples.seen)}
import json
print(json.dumps({l.get_label(): [None if np.isnan(y) else float(y) for y in l.get_ydata()] for l in axes[0].lines}))`);
		const lines = JSON.parse(out.trim().split('\n').at(-1)!) as Record<string, (number | null)[]>;
		for (const s of STRATEGIES) {
			expect(lines[s]).toHaveLength(SMOOTH_BY[s].length);
			lines[s].forEach((y, i) =>
				y === null ? expect(SMOOTH_BY[s][i]).toBeNull() : expect(y).toBeCloseTo(SMOOTH_BY[s][i]!, 9)
			);
		}
	});

	it('TryThis: seaborn’s colorblind colours print the lesson’s colorblind row', () => {
		const code = strip(examples.seen).replace(
			'palette = ["#1f77b4", "#ff7f0e", "#2ca02c"]',
			'palette = ["#0173b2", "#de8f05", "#029e73"]'
		);
		expect(code).not.toBe(strip(examples.seen));
		const out = printed(runSnippet(code));
		for (const v of VISIONS) expect(out[v], v).toEqual(seen('colorblind', v));
		expect(r1(difference(out.protanopia.resident, out.protanopia['short-distance']))).toBe(16.3);
	});

	it('TryThis: labels at each line’s peak instead of the legend', () => {
		const code = strip(examples.seen).replace(
			'    ax.legend(title="strategy")',
			'    for name in smooth.columns:\n        ax.annotate(name, (smooth[name].idxmax(), smooth[name].max()))'
		);
		expect(code).not.toBe(strip(examples.seen));
		const out = runSnippet(`${code}
import json
fig.canvas.draw()
print(json.dumps([[t.get_text(), t.xy[0].strftime("%Y-%m-%d"), float(t.xy[1])] for t in axes[1].texts]))`);
		const texts = JSON.parse(out.trim().split('\n').at(-1)!) as [string, string, number][];
		expect(texts.map(([n, d, y]) => [n, d, r1(y)])).toEqual(
			STRATEGIES.map((s) => [s, DAYS[PEAKS[s].x].date, r1(PEAKS[s].y)])
		);
	});

	it('TryThis: seaborn’s palette="colorblind" colours by first appearance: residents get the blue', () => {
		const code = examples.libraries.seaborn.replace(/palette=\{[^}]*\}/, 'palette="colorblind"');
		expect(code).not.toBe(examples.libraries.seaborn);
		const [fig] = runFigures(code).figures;
		const lg = fig.figspec!.legend!;
		// March has residents and short-distance migrants, the first long-distance ones come in April.
		expect(Object.fromEntries(lg.entries.map((e, i) => [e, lg.colors![i]]))).toEqual({
			resident: PALETTES.colorblind[0],
			'short-distance': PALETTES.colorblind[1],
			'long-distance': PALETTES.colorblind[2]
		});
	});
});
