// Pins every number the lesson and content.{en,de}.md state: the wing bins against seaborn's histplot
// (default bins and discrete=True, RS in the bars, stacked by hue or left out), the last digits against
// crosstab, the wing summaries against pandas, the five suspects and their fixes, and the notebook page
// with its TryThis changes in .venv.
import { describe, expect, it } from 'vitest';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import { median } from '#lib/viz/stats.ts';
import examples from './examples.ts';
import {
	BIRDS,
	NOT_WHOLE,
	PLANTED,
	RINGERS,
	RS,
	SELECTIONS,
	SHORTEST_WING,
	SUSPECTS,
	digits,
	summary,
	wingBins,
	type Binning,
	type RsMode
} from './quality.ts';

const medianOf = (sp: string, col: 'wing_mm' | 'mass_g') =>
	median(BIRDS.filter((b) => b.species === sp).map((b) => b[col]));
const suspectIds = new Set(SUSPECTS.map((b) => b.id));
const real = BIRDS.filter((b) => !suspectIds.has(b.id));
/** Count of the 1 mm bin that holds `mm` (all species, RS in the bars). */
const at = (mm: number) => {
	const b = wingBins('all', 'discrete', 'in').find((x) => x.x0 <= mm && mm < x.x1)!;
	return b.others + b.rs;
};

describe('heaping', () => {
	it('RS rounds every wing to 0 or 5; the other four ringers spread over all ten digits (7–14 % each, 20–22 % on 0 or 5)', () => {
		expect(RS).toBe('RS');
		expect(RINGERS).toEqual(['AK', 'EB', 'JM', 'LT', 'RS']);
		const rs = digits('all', RS);
		expect(rs.n).toBe(789);
		expect(rs.share.map((s, i) => (s ? i : -1)).filter((i) => i >= 0)).toEqual([0, 5]);
		expect(Math.round(rs.share[0] * 100)).toBe(43);
		expect(Math.round(rs.share[5] * 100)).toBe(57);
		for (const r of RINGERS.filter((r) => r !== RS)) {
			const { share } = digits('all', r);
			expect(Math.min(...share)).toBeGreaterThanOrEqual(0.07);
			expect(Math.max(...share)).toBeLessThan(0.14);
			expect(Math.round((share[0] + share[5]) * 100)).toBeGreaterThanOrEqual(20);
			expect(Math.round((share[0] + share[5]) * 100)).toBeLessThanOrEqual(22);
		}
		const roundOnes = BIRDS.filter((b) => b.wing_mm % 5 === 0).length;
		expect(roundOnes).toBe(1569);
		expect(Math.round((roundOnes / BIRDS.length) * 100)).toBe(35);
	});

	it('one wing is not a whole number: 8.2 mm, the swapped willow warbler', () => {
		expect(NOT_WHOLE.map((b) => [b.id, b.wing_mm])).toEqual([[PLANTED.swapped, 8.2]]);
	});

	it('the default bins make a comb of their own: 2.30 mm wide, 239 then 131, with RS left out too', () => {
		const withRs = wingBins('all', 'auto', 'in');
		const without = wingBins('all', 'auto', 'out');
		expect(withRs[0].x1 - withRs[0].x0).toBeCloseTo(2.3, 2);
		expect(without[0].x1 - without[0].x0).toBeCloseTo(2.3, 2);
		const i = without.findIndex((b) => b.others === 239);
		expect(without[i + 1].others).toBe(131);
		// The bin of 239 holds three whole millimetres, the one of 131 two.
		const whole = (b: { x0: number; x1: number }) => Math.ceil(b.x1) - Math.ceil(b.x0);
		expect([whole(without[i]), whole(without[i + 1])]).toEqual([3, 2]);
	});

	it('for the robins the default bins are 0.71 mm: 17 bins, 6 empty, 4 of them holding no whole mm', () => {
		const bins = wingBins('ROBIN', 'auto', 'in');
		expect(bins).toHaveLength(17);
		expect(bins[0].x1 - bins[0].x0).toBeCloseTo(0.71, 2);
		const empty = bins.filter((b) => b.others + b.rs === 0);
		expect(empty).toHaveLength(6);
		const noWhole = empty.filter((b) => Math.ceil(b.x0) >= b.x1);
		expect(noWhole).toHaveLength(4);
		// The other two hold 78 and 79 mm, which no robin has.
		const robinWings = new Set(BIRDS.filter((b) => b.species === 'ROBIN').map((b) => b.wing_mm));
		expect(robinWings.has(78) || robinWings.has(79)).toBe(false);
	});

	it('in 1 mm bins: 65 mm 238 (neighbours 94, 159), 75 mm 261 (next 80); RS’s robins 63 at 70, 61 at 75, 1 at 80', () => {
		expect([at(64), at(65), at(66)]).toEqual([94, 238, 159]);
		expect([at(75), at(76)]).toEqual([261, 80]);
		const robins = wingBins('ROBIN', 'discrete', 'marked').filter((b) => b.rs > 0);
		expect(robins.map((b) => [b.x0 + 0.5, b.rs])).toEqual([
			[70, 63],
			[75, 61],
			[80, 1]
		]);
		expect(summary('ROBIN').rs.count).toBe(125);
	});

	it('the robins: mean 72.52 against 72.78, median 70 against 73, std 2.59 against 1.66', () => {
		const { rs, others } = summary('ROBIN');
		expect(rs.mean).toBeCloseTo(72.52, 2);
		expect(others.mean).toBeCloseTo(72.78, 2);
		expect([rs.median, others.median]).toEqual([70, 73]);
		expect(rs.std).toBeCloseTo(2.59, 2);
		expect(others.std).toBeCloseTo(1.66, 2);
	});
});

describe('slips and the swap', () => {
	it('five masses over 3× their species’ median: the generator’s four slips and one swap', () => {
		expect(SUSPECTS.filter((b) => b.kind === 'slip').map((b) => b.id)).toEqual(
			[...PLANTED.slips].sort((a, b) => a - b)
		);
		expect(SUSPECTS.filter((b) => b.kind === 'swap').map((b) => b.id)).toEqual([PLANTED.swapped]);
		// No real wing is under 40 mm: the wren's shortest is 45.
		expect(Math.min(...real.map((b) => b.wing_mm))).toBe(45);
		expect(real.filter((b) => b.wing_mm === 45).every((b) => b.species === 'WREN')).toBe(true);
		expect(SHORTEST_WING).toBeLessThan(45);
	});

	it('every real bird lies below mass = wing (the closest a thrush, 1.1 mm per g); all five errors above', () => {
		expect(real.every((b) => b.wing_mm > b.mass_g)).toBe(true);
		const closest = real.reduce((a, b) => (b.wing_mm / b.mass_g < a.wing_mm / a.mass_g ? b : a));
		expect(['BLABI', 'SONTH', 'REDWI', 'FIELD']).toContain(closest.species);
		expect(closest.wing_mm / closest.mass_g).toBeCloseTo(1.1, 1);
		expect(SUSPECTS.every((b) => b.mass_g > b.wing_mm)).toBe(true);
	});

	it('the slips are 9.5–10.9× their median, about one decade; on linear axes the robin’s arrow 172.8 g, the yellow-browed warbler’s 56.7 g', () => {
		const slips = SUSPECTS.filter((b) => b.kind === 'slip');
		expect(Math.min(...slips.map((b) => b.ratio))).toBeCloseTo(9.55, 2);
		expect(Math.max(...slips.map((b) => b.ratio))).toBeCloseTo(10.92, 2);
		for (const b of slips) expect(Math.abs(Math.log10(b.ratio) - 1)).toBeLessThan(0.05);
		const arrow = (sp: string) => {
			const b = slips.find((x) => x.species === sp)!;
			return b.mass_g - b.massFixed;
		};
		expect(arrow('ROBIN')).toBeCloseTo(172.8, 9);
		expect(arrow('YEBWA')).toBeCloseTo(56.7, 9);
	});

	it('the swap: 63 mm / 8.2 g typed as 8.2 mm / 63 g; after the fixes masses 0.86–1.09×, wings 0.95–1.03× their median', () => {
		const swap = SUSPECTS.find((b) => b.kind === 'swap')!;
		expect([swap.wing_mm, swap.mass_g, swap.wingFixed, swap.massFixed]).toEqual([8.2, 63, 63, 8.2]);
		const mass = SUSPECTS.map((b) => b.massFixed / medianOf(b.species, 'mass_g'));
		const wing = SUSPECTS.map((b) => b.wingFixed / medianOf(b.species, 'wing_mm'));
		expect(Math.min(...mass)).toBeCloseTo(0.86, 2);
		expect(Math.max(...mass)).toBeCloseTo(1.09, 2);
		expect(Math.min(...wing)).toBeCloseTo(0.95, 2);
		expect(Math.max(...wing)).toBeCloseTo(1.03, 2);
	});
});

describe.skipIf(!hasVenvPython())('against seaborn and pandas in .venv', () => {
	it('the bins are seaborn histplot’s, the digits crosstab’s, the summaries pandas’', () => {
		const out = runSnippet(`import json
import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt
captures = pd.read_csv("captures.csv")
captures["measured by"] = captures["ringer"].where(captures["ringer"] == "RS", "others")
out = {}
for sel in ${JSON.stringify(SELECTIONS)}:
    d = captures if sel == "all" else captures[captures["species"] == sel]
    for binning in ["auto", "discrete"]:
        kw = {"discrete": True} if binning == "discrete" else {}
        for rs in ["in", "marked", "out"]:
            data = d[d["ringer"] != "RS"] if rs == "out" else d
            if rs == "marked":
                ax = sns.histplot(data, x="wing_mm", hue="measured by", multiple="stack", **kw)
            else:
                ax = sns.histplot(data, x="wing_mm", **kw)
            out[f"{sel} {binning} {rs}"] = [[p.get_x(), p.get_x() + p.get_width(), p.get_y(), p.get_height()] for p in ax.patches]
            plt.close("all")
    tab = pd.crosstab(d["ringer"], d["wing_mm"] % 10, normalize="index")
    out[f"{sel} digits"] = {r: [float(tab.loc[r].get(float(i), 0)) for i in range(10)] for r in tab.index}
    out[f"{sel} n"] = d["ringer"].value_counts().to_dict()
    out[f"{sel} summary"] = d.groupby("measured by")["wing_mm"].agg(["count", "mean", "median", "std"]).to_dict("index")
print(json.dumps(out, default=float))`);
		const py = JSON.parse(out);
		for (const sel of SELECTIONS) {
			for (const binning of ['auto', 'discrete'] as Binning[]) {
				for (const rs of ['in', 'marked', 'out'] as RsMode[]) {
					const ours = wingBins(sel, binning, rs);
					const patches = py[`${sel} ${binning} ${rs}`] as number[][];
					const msg = `${sel} ${binning} ${rs}`;
					if (rs !== 'marked') {
						expect(
							patches.map((p) => p[3]),
							msg
						).toEqual(ours.map((b) => b.others + b.rs));
						ours.forEach((b, i) => {
							expect(b.x0, msg).toBeCloseTo(patches[i][0], 9);
							expect(b.x1, msg).toBeCloseTo(patches[i][1], 9);
						});
					} else {
						// Every hue level draws every bin; stacked, the upper one starts where the lower ends.
						ours.forEach((b) => {
							const here = patches
								.filter((p) => Math.abs(p[0] - b.x0) < 1e-9 && Math.abs(p[1] - b.x1) < 1e-9)
								.sort((p, q) => p[2] - q[2] || p[3] - q[3]);
							expect(here, msg).toHaveLength(2);
							const top = here.reduce((a, p) => Math.max(a, p[2] + p[3]), 0);
							expect(top, msg).toBe(b.others + b.rs);
							expect(
								here.map((p) => p[3]).sort((p, q) => p - q),
								msg
							).toEqual([b.others, b.rs].sort((p, q) => p - q));
						});
					}
				}
			}
			for (const r of RINGERS) {
				const { n, share } = digits(sel, r);
				expect(n).toBe(py[`${sel} n`][r]);
				share.forEach((v, i) => expect(v).toBeCloseTo(py[`${sel} digits`][r][i], 12));
			}
			const sum = summary(sel);
			for (const [who, st] of [
				['RS', sum.rs],
				['others', sum.others]
			] as const) {
				const p = py[`${sel} summary`][who];
				expect(st.count).toBe(p.count);
				expect(st.mean).toBeCloseTo(p.mean, 10);
				expect(st.median).toBe(p.median);
				expect(st.std).toBeCloseTo(p.std, 10);
			}
		}
	});

	it('the notebook page: the shares, the robins, the five suspects and their fixes, three panels', () => {
		const { stdout, figures } = runFigures(examples.checks);
		expect(stdout).toMatch(/AK\s+0\.212\nEB\s+0\.216\nJM\s+0\.222\nLT\s+0\.199\nRS\s+1\.000/);
		expect(stdout).toMatch(
			/RS\s+125\s+72\.52\s+70\.0\s+2\.59\nothers\s+413\s+72\.78\s+73\.0\s+1\.66/
		);
		expect(stdout).toMatch(/538\s+ROBIN\s+73\.0\s+192\.0\s+73\.0\s+19\.2/);
		expect(stdout).toMatch(/1706\s+WILWA\s+8\.2\s+63\.0\s+63\.0\s+8\.2/);
		expect(stdout).toMatch(/3337\s+YEBWA\s+55\.0\s+63\.0\s+55\.0\s+6\.3/);
		const rows = stdout.split('\n').filter((l) => /^\s+\d+\s+[A-Z]{4,5}\s/.test(l));
		expect(rows.map((l) => Number(l.trim().split(/\s+/)[0]))).toEqual(SUSPECTS.map((b) => b.id));

		expect(figures).toHaveLength(1);
		const fs = figures[0].figspec!;
		expect(fs.panels.map((p) => p.title)).toEqual([
			'Last digit of wing_mm, share per ringer',
			'Robins, 1 mm bins',
			'Mass against wing, each error and its fix'
		]);
		// The heat map: 5 ringers × 11 "digits", one of them 8.2.
		const cells = fs.panels[0].marks.find((m) => m.kind === 'rect')!.cells!;
		expect(cells).toHaveLength(55);
		expect(new Set(cells.map((c) => c[0]))).toContain('8.2');
		const rs5 = cells.find((c) => c[0] === '5.0' && c[1] === 'RS')!;
		expect(rs5[2]).toBeCloseTo(0.574, 3);
		// The robins: the legend lists "others" first, and RS's birds sit at the bottom of each bar.
		expect(fs.legend?.entries).toEqual(['others', 'RS']);
		const bars = fs.panels[1].marks.find((m) => m.kind === 'bar')!.bars! as [
			[number, number],
			number,
			number
		][];
		const tops = (mm: number) =>
			bars.filter((b) => b[0][0] < mm && mm < b[0][1]).map((b) => [b[1], b[2]]);
		expect(tops(70)).toEqual([
			[0, 63],
			[63, 86]
		]);
		expect(tops(75)).toEqual([
			[0, 61],
			[61, 110]
		]);
		expect(fs.panels[2].marks.map((m) => m.kind)).toContain('point');
	});

	it('the TryThis changes: bins="auto" gives the robins 17 bins of 0.71 mm; without aspect="equal" the panel is not square', () => {
		const auto = runSnippet(
			`${examples.checks.replace('discrete=True', 'bins="auto"')}
xs = sorted({round(p.get_x(), 9) for p in axs[1].patches})
print(len(xs), round(axs[1].patches[0].get_width(), 3))
print(axs[2].get_aspect())`
		);
		expect(auto.trim().split('\n').slice(-2)).toEqual(['17 0.706', '1.0']);
		const loose = runSnippet(
			`${examples.checks.replace(', aspect="equal"', '')}
fig.canvas.draw()
box = axs[2].get_position()
w, h = fig.get_size_inches()
print(axs[2].get_aspect(), round(box.width * w / (box.height * h), 2) != 1)`
		);
		expect(loose.trim().split('\n').at(-1)).toBe('auto True');
	});
});
