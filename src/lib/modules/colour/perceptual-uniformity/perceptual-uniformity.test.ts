// Pins every number content.{en,de}.md and the lesson state: the temperatures (against pandas), the
// colours and lightness each day gets in jet and viridis (against matplotlib's imshow and the snippet's
// own lightness()), the lookalike days in grey, the four-library calendar (codegen + crosscheck) and
// what the TryThis edits do.
import { describe, expect, it } from 'vitest';
import * as vega from 'vega';
import { codegen, LIBRARIES } from '#lib/gg/codegen/index.ts';
import { crosscheck } from '#lib/gg/crosscheck.ts';
import { render } from '#lib/gg/render.ts';
import { hasVenvPython, runSnippet } from '#lib/python/testing.ts';
import { lightness } from '#lib/viz/palettes.ts';
import examples from './examples.ts';
import {
	ALIKE,
	APART,
	DAYS,
	HI,
	LIGHTNESS,
	LO,
	colour,
	dayLightness,
	entryTemp,
	grey,
	lookalikes,
	near,
	spec
} from './temperature.ts';

const round = (v: number, d = 0) => Math.round(v * 10 ** d) / 10 ** d;
const steps = (l: number[]) => l.slice(1).map((v, i) => v - l[i]);

describe('the year', () => {
	it('365 days, 1.0 °C on 28 February to 17.8 °C on 3 August', () => {
		expect(DAYS).toHaveLength(365);
		expect([LO, HI]).toEqual([1, 17.8]);
		expect(DAYS.find((d) => d.temp === LO)!.date).toBe('2026-02-28');
		expect(DAYS.find((d) => d.temp === HI)!.date).toBe('2026-08-03');
	});
});

describe('lightness along the maps', () => {
	it('viridis rises from L* 15 to 91 (steps never below −0.05: 8-bit rounding)', () => {
		const l = LIGHTNESS.viridis;
		expect([round(l[0]), round(l[255])]).toEqual([15, 91]);
		expect(Math.min(...steps(l))).toBeGreaterThan(-0.05);
	});

	it('jet: 13, up to 90 by 7.3 °C, highest 96 at 11.7 °C, down to 26', () => {
		const l = LIGHTNESS.jet;
		expect([round(l[0]), round(l[255])]).toEqual([13, 26]);
		const top = l.indexOf(Math.max(...l));
		expect([round(l[top]), round(entryTemp(top) - 0.5 * ((HI - LO) / 256), 1)]).toEqual([96, 11.7]);
		expect(round(LO + (96 / 256) * (HI - LO), 1)).toBe(7.3);
		expect(round(l[96])).toBe(90);
		// "stays high" between the two peaks
		expect(Math.min(...l.slice(96, 164))).toBeGreaterThan(89.5);
	});

	it('grey keeps the lightness: the grey of a colour has (about) the same L*', () => {
		for (const t of [LO, 7.3, 11.7, HI])
			for (const m of ['jet', 'viridis'] as const) {
				const l = dayLightness(m, t);
				expect(Math.abs(lightness(grey(l)) - l)).toBeLessThan(0.5);
			}
	});
});

describe('lookalikes in grey', () => {
	it(`rule: ${APART} °C apart, lightness within ${ALIKE}`, () => {
		expect([APART, ALIKE]).toEqual([5, 2]);
	});

	it('jet: the warmest day (L* 26) looks like three winter days at 2.0–2.3 °C', () => {
		expect(round(dayLightness('jet', HI))).toBe(26);
		const a = lookalikes('jet', HI);
		expect(a.map((d) => d.temp).sort()).toEqual([2, 2.2, 2.3]);
		expect(a.every((d) => d.month <= 3 || d.month === 12)).toBe(true);
	});

	it('jet: at 17.2 °C, 21 days at least 5 °C colder look the same', () => {
		const a = lookalikes('jet', 17.2);
		expect(a).toHaveLength(21);
		expect(a.every((d) => d.temp <= 12.2)).toBe(true);
	});

	it('jet: the lightest days are mild ones of about 12 °C in June and autumn', () => {
		const most = Math.max(...DAYS.map((d) => dayLightness('jet', d.temp)));
		const top = DAYS.filter((d) => dayLightness('jet', d.temp) === most);
		expect(top.map((d) => [d.date, d.temp])).toEqual([
			['2026-06-01', 11.7],
			['2026-06-09', 11.7],
			['2026-09-22', 11.7],
			['2026-10-07', 11.7]
		]);
	});

	it('viridis: no temperature has a lookalike', () => {
		for (let i = 0; i <= 168; i++) expect(lookalikes('viridis', LO + i / 10)).toEqual([]);
	});

	it('the slider starts at the warmest day, one day at that temperature', () => {
		expect(near(HI)).toHaveLength(1);
	});
});

describe('the calendar in four libraries', () => {
	it('365 cells, 1 to 17.8 °C', () => {
		const r = render(spec);
		expect(r.panels[0].cells).toHaveLength(365);
		expect(r.colorbar?.domain).toEqual([1, 17.8]);
	});

	it.each(LIBRARIES)('%s: the snippet is what the grammar engine writes for spec', (lib) => {
		const g = codegen(spec, lib);
		expect(g.ok && g.code).toBe(examples.libraries[lib]);
	});

	it('Vega has no jet; its "rainbow" rises and falls in lightness', () => {
		expect(vega.scheme('jet')).toBeUndefined();
		const rainbow = vega.scheme('rainbow') as (t: number) => string;
		const l = [0, 0.25, 0.5, 0.75, 1].map((t) => {
			const [r, g, b] = rainbow(t).match(/\d+/g)!.map(Number);
			const hex = '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
			return lightness(hex);
		});
		const top = l.indexOf(Math.max(...l));
		expect(top).toBeGreaterThan(0);
		expect(top).toBeLessThan(4);
	});
});

crosscheck('perceptual-uniformity: the temperature calendar in viridis', { spec });

describe.skipIf(!hasVenvPython())('the panel, run in .venv', () => {
	const strip = (code: string) => code.replace('plt.show()', '');
	const last = (out: string) => out.trim().split('\n').at(-1)!;

	it('prints the range and both lightness curves', () => {
		const out = runSnippet(strip(examples.two));
		expect(out).toContain('coldest: 1.0 warmest: 17.8');
		expect(out).toContain('jet: L* from 13 to 26, highest 96 at 11.7 °C');
		expect(out).toContain('viridis: L* from 15 to 91, highest 91 at 17.8 °C');
	});

	it('every day gets the colour the lesson gives it, in both maps', () => {
		const out = runSnippet(`${strip(examples.two)}
import json
from matplotlib.colors import to_hex
res = {}
for ax, name in [(top, "jet"), (middle, "viridis")]:
    image = ax.images[0]
    rgba = image.to_rgba(image.get_array())
    res[name] = {f"2026-{m:02d}-{d:02d}": to_hex(rgba[i, j]) for i, m in enumerate(calendar.index)
                 for j, d in enumerate(calendar.columns) if not np.isnan(calendar.loc[m, d])}
print(json.dumps(res))`);
		const res = JSON.parse(last(out)) as Record<'jet' | 'viridis', Record<string, string>>;
		for (const m of ['jet', 'viridis'] as const) {
			expect(Object.keys(res[m])).toHaveLength(365);
			for (const d of DAYS) expect(res[m][d.date], `${m} ${d.date}`).toBe(colour(m, d.temp));
		}
	});

	it('the snippet’s lightness() is palettes.ts’s, on the same 8-bit colours', () => {
		const out = runSnippet(`${strip(examples.two)}
import json
print(json.dumps({n: lightness(plt.colormaps[n]).tolist() for n in ["jet", "viridis"]}))`);
		const py = JSON.parse(last(out)) as Record<'jet' | 'viridis', number[]>;
		for (const m of ['jet', 'viridis'] as const)
			py[m].forEach((v, i) => expect(v, `${m} ${i}`).toBeCloseTo(LIGHTNESS[m][i], 9));
	});

	it('TryThis: turbo peaks at L* 91 at 9.2 °C with dark ends (12, 24); magma runs 0 to 98', () => {
		const code = strip(examples.two).replace(
			'["jet", "viridis"]:',
			'["jet", "viridis", "turbo", "magma"]:'
		);
		expect(code).not.toBe(strip(examples.two));
		const out = runSnippet(code);
		expect(out).toContain('turbo: L* from 12 to 24, highest 91 at 9.2 °C');
		expect(out).toContain('magma: L* from 0 to 98, highest 98 at 17.8 °C');
	});

	it('the libraries’ defaults rise or fall evenly: rocket, plasma (and yellowgreenblue in Vega)', () => {
		const out = runSnippet(`${strip(examples.two)}
import json, seaborn as sns, plotly.express as px
from matplotlib.colors import LinearSegmentedColormap
plasma = LinearSegmentedColormap.from_list("p", px.colors.sequential.Plasma)
print(json.dumps([lightness(sns.color_palette("rocket", as_cmap=True)).tolist(), lightness(plasma).tolist()]))`);
		for (const l of JSON.parse(last(out)) as number[][])
			expect(Math.min(...steps(l))).toBeGreaterThan(-0.05);
		const ygb = vega.scheme('yellowgreenblue') as (t: number) => string;
		const l = Array.from({ length: 51 }, (_, i) => {
			const [r, g, b] = ygb(i / 50)
				.match(/\d+/g)!
				.map(Number);
			return lightness('#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join(''));
		});
		expect(Math.max(...steps(l))).toBeLessThan(0.05);
	});
});
