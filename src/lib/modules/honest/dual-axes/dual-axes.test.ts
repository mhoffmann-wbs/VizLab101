// Pins every number content.{en,de}.md and the lesson state: captures and mean temperature per month
// as twin.ts computes them and as pandas prints them, r, matplotlib's twin axes (its own fit, and the
// limits and ticks that make the lines meet in each month, run in .venv against meetAxis), where the
// lines cross, the honest two panels in four libraries (Altair's axes from headless Vega) and what
// the TryThis edits do.
import { describe, expect, it } from 'vitest';
import type { TopLevelSpec } from 'vega-lite';
import { vegaFigure } from '#lib/gg/vega.ts';
import type { FigSpec } from '#lib/python/figspec.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import {
	CAPTURES,
	LEFT,
	MONTHS,
	R,
	RIGHT_DEFAULT,
	TEMPS,
	crossingPoint,
	crossings,
	meetAxis,
	rightAxis,
	type Crossing,
	type Meet
} from './twin.ts';

const r1 = (v: number) => v.toFixed(1);
const r2 = (v: number) => v.toFixed(2);

/** Crossings as the text writes them: "=May", "Aug–Sep". */
const named = (cs: Crossing[]) =>
	cs.map((c) => ('at' in c ? `=${MONTHS[c.at]}` : c.between.map((i) => MONTHS[i]).join('–')));
const where = (meet: Meet) => named(crossings(rightAxis(meet).domain));

describe('the numbers', () => {
	it('captures: Oct 1,394 the most, Jun 94 the fewest; temperature: Jul 15.3 °C the warmest', () => {
		expect(CAPTURES).toEqual([134, 533, 472, 94, 126, 685, 944, 1394, 117]);
		expect(TEMPS.map(r1)).toEqual([
			'5.3',
			'7.6',
			'10.4',
			'12.4',
			'15.3',
			'15.2',
			'13.9',
			'11.3',
			'8.6'
		]);
		expect(MONTHS[CAPTURES.indexOf(Math.max(...CAPTURES))]).toBe('Oct');
		expect(MONTHS[CAPTURES.indexOf(Math.min(...CAPTURES))]).toBe('Jun');
		expect(MONTHS[TEMPS.indexOf(Math.max(...TEMPS))]).toBe('Jul');
		expect(r2(R)).toBe('0.25');
	});

	it('the axes matplotlib fits: captures 29–1,459, temperature 4.8–15.8 °C', () => {
		expect(LEFT.domain).toEqual([29, 1459]);
		expect(RIGHT_DEFAULT.domain.map(r1)).toEqual(['4.8', '15.8']);
	});

	it('by default the lines cross between Apr and May, Sep and Oct, Oct and Nov', () => {
		expect(where('default')).toEqual(['Apr–May', 'Sep–Oct', 'Oct–Nov']);
	});

	it('meeting in a month: where else they cross, and the right axis it takes', () => {
		const table = Object.fromEntries(
			MONTHS.map((m) => [m, [...meetAxis(MONTHS.indexOf(m)).domain.map(r1), ...where(m)]])
		);
		expect(table).toEqual({
			Mar: ['4.5', '15.3', '=Mar', 'Apr–May', 'Sep–Oct', 'Oct–Nov'],
			Apr: ['3.5', '15.3', '=Apr', 'Sep–Oct', 'Oct–Nov'],
			May: ['5.3', '21.8', '=May', 'Aug–Sep', 'Oct–Nov'],
			Jun: ['5.3', '162.0', '=Jun'],
			Jul: ['5.3', '152.6', 'May–Jun', '=Jul'],
			Aug: ['5.3', '26.9', 'May–Jun', '=Aug', 'Oct–Nov'],
			Sep: ['5.3', '18.7', 'Apr–May', '=Sep', 'Oct–Nov'],
			Oct: ['-71.3', '15.3', '=Oct'],
			Nov: ['5.3', '58.7', 'May–Jun', 'Jul–Aug', '=Nov']
		});
	});

	it('five months need an axis Skerryholm could have (−30 to 40 °C), four give the trick away', () => {
		const plausible = MONTHS.filter((m) => {
			const [lo, hi] = rightAxis(m).domain;
			return lo >= -30 && hi <= 40;
		});
		expect(plausible).toEqual(['Mar', 'Apr', 'May', 'Aug', 'Sep']);
	});

	it('the ring sits on the captures line: in the month, or where the segments cross', () => {
		const right = rightAxis('default').domain;
		for (const c of crossings(right)) {
			const p = crossingPoint(c, right);
			const i = Math.floor(p.x);
			const f = p.x - i;
			const t = TEMPS[i] + f * ((TEMPS[i + 1] ?? TEMPS[i]) - TEMPS[i]);
			const pos = (v: number, [lo, hi]: [number, number]) => (v - lo) / (hi - lo);
			expect(pos(p.y, LEFT.domain)).toBeCloseTo(pos(t, right), 9);
		}
	});
});

describe.skipIf(!hasVenvPython())('the panels, run in .venv', () => {
	it('prints the table and r = 0.25', () => {
		const out = runSnippet(examples.numbers);
		expect(out).toContain('Mar         134     5.3');
		expect(out).toContain('Oct        1394    11.3');
		expect(out).toContain('r = 0.25');
	});

	const twin = (code: string) => {
		const out = runSnippet(
			`${code}\nimport json\nprint(json.dumps([ax.get_ylim(), right.get_ylim(), right.get_yticks().tolist(), right.get_lines()[0].get_color()]))`
		);
		const [left, r, ticks, color] = JSON.parse(out.trim().split('\n').pop()!) as [
			[number, number],
			[number, number],
			number[],
			string
		];
		return { left, right: r, ticks: ticks.filter((t) => t >= r[0] && t <= r[1]), color };
	};
	const meetIn = (m: string) => examples.twin.replace('meet = "May"', `meet = "${m}"`);

	it('twinx fits each axis on its own (without set_ylim): 29–1,459 and 4.78–15.77', () => {
		const code = examples.twin.replace(/\n# how high[\s\S]*?right\.set_ylim\([^\n]*\n/, '\n');
		expect(code).not.toContain('set_ylim');
		const t = twin(code);
		expect(t.left).toEqual([29, 1459]);
		expect(t.right.map(r2)).toEqual(RIGHT_DEFAULT.domain.map(r2));
		expect(t.ticks).toEqual(RIGHT_DEFAULT.ticks);
	});

	it('meetAxis gives matplotlib’s limits and ticks in every month', () => {
		for (const m of MONTHS) {
			const t = twin(meetIn(m));
			expect(t.left).toEqual(LEFT.domain);
			const axis = meetAxis(MONTHS.indexOf(m));
			expect(t.right[0]).toBeCloseTo(axis.domain[0], 9);
			expect(t.right[1]).toBeCloseTo(axis.domain[1], 9);
			expect(t.ticks, m).toEqual(axis.ticks);
		}
	});

	it('TryThis: without color="C1" the temperature line is blue too (twinx has its own cycle)', () => {
		expect(twin(examples.twin).color).toBe('C1');
		const code = examples.twin.replace(', color="C1")\n', ')\n');
		expect(code).not.toBe(examples.twin);
		expect(twin(code).color).toBe('#1f77b4');
	});

	it.each(['matplotlib', 'seaborn'] as const)(
		'%s: two panels, a y axis each, one x axis',
		(lib) => {
			const fs = runFigures(examples.libraries[lib]).figures[0].figspec as FigSpec;
			expect(fs.panels).toHaveLength(2);
			expect(fs.sharedY).toBe(false);
			expect(fs.panels.map((p) => p.y!.domain!.map(r1))).toEqual([
				['29.0', '1459.0'],
				['4.8', '15.8']
			]);
			expect(fs.x.categories).toEqual([...MONTHS]);
			if (lib === 'seaborn') expect(fs.panels.map((p) => p.title)).toEqual(['captures', 'temp_c']);
		}
	);

	it('plotly: two panels, matches=None unlinks their y axes', () => {
		const fs = runFigures(examples.libraries.plotly).figures[0].figspec as FigSpec;
		expect(fs.panels).toHaveLength(2);
		expect(fs.sharedY).toBe(false);
		expect(fs.x.categories).toEqual([...MONTHS]);
		const code = examples.libraries.plotly.replace('fig.update_yaxes(matches=None)\n', '');
		expect(code).not.toBe(examples.libraries.plotly);
		expect((runFigures(code).figures[0].figspec as FigSpec).sharedY).toBe(true);
	});

	const altair = async (code: string) => {
		const f = runFigures(code).figures[0] as { spec: string };
		return vegaFigure(JSON.parse(f.spec) as TopLevelSpec);
	};

	it('Altair: a y scale per row, fitted (zero=False), months in data order', async () => {
		const v = await altair(examples.libraries.altair);
		expect(v.x.domain).toEqual([...MONTHS]);
		expect(v.panels.map((p) => p.ownY!.domain)).toEqual([
			[0, 1400],
			[5, 16]
		]);
	});
});
