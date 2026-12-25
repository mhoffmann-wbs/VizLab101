// Pins every number content.{en,de}.md and the lesson state: the ticks the locator returns, the label
// on each (shown or not), which labels name the wrong month and which overlap, for every width the
// slider reaches, each of the four ways and both y formats, against matplotlib in .venv running the
// lesson's own code; the label widths; the snippets' printouts and what each TryThis edit gives; and
// that meta.docs covers every call.
import { describe, expect, it } from 'vitest';
import { docMembers, usedMembers } from '#lib/docs/index.ts';
import { hasVenvPython, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import meta from './meta.ts';
import {
	CLASSES,
	DIGIT,
	NAME_WIDTH,
	NAMES,
	WAYS,
	WIDTHS,
	YFORMATS,
	Y_CLASSES,
	code,
	state
} from './axis.ts';

describe('the model', () => {
	it('at 6.4 in the locator returns 2–12, nine of them in the view; set_xticklabels starts at 2', () => {
		const s = state(6.4, 'labels', 'default');
		expect(s.xticks.map((t) => t.at)).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
		expect(s.xticks.filter((t) => t.shown)).toHaveLength(9);
		expect(s.xticks.map((t) => t.label)).toEqual([...NAMES, '', '']);
		expect(s.wrong).toBe(9); // eight names one month late, and an empty label at November
	});

	it('below 5.2 in, ticks every two months: Apr, May, Jun, Jul on April, June, August, October', () => {
		const s = state(4.8, 'labels', 'default');
		const shown = s.xticks.filter((t) => t.shown);
		expect(shown.map((t) => [t.at, t.label])).toEqual([
			[4, 'Apr'],
			[6, 'May'],
			[8, 'Jun'],
			[10, 'Jul']
		]);
		expect(s.wrong).toBe(3);
		expect(WIDTHS.filter((w) => state(w, 'numbers', 'default').xticks.length === 11)[0]).toBe(5.2);
	});

	it('from 2.8 to 4.8 in, steps of two; at 2.4 in, 2.5: 5.0, 7.5, 10.0, and the formatter leaves 7.5 unnamed', () => {
		const two = WIDTHS.filter(
			(w) =>
				state(w, 'numbers', 'default').xticks[1]?.at -
					state(w, 'numbers', 'default').xticks[0].at ===
				2
		);
		expect(two).toEqual([2.8, 3.2, 3.6, 4, 4.4, 4.8]);
		for (const w of two)
			expect(
				state(w, 'labels', 'default')
					.xticks.filter((t) => t.shown)
					.map((t) => t.label)
			).toEqual(['Apr', 'May', 'Jun', 'Jul']);
		const narrow = (way: 'numbers' | 'formatter') =>
			state(2.4, way, 'default')
				.xticks.filter((t) => t.shown)
				.map((t) => t.label);
		expect(narrow('numbers')).toEqual(['5.0', '7.5', '10.0']);
		expect(narrow('formatter')).toEqual(['May', '', 'Oct']);
	});

	it('set_xticks keeps nine ticks at every width: the labels overlap below 3.2 in', () => {
		expect(WIDTHS.filter((w) => state(w, 'ticks', 'default').overlaps > 0)).toEqual([2.4, 2.8]);
		expect(WIDTHS.every((w) => state(w, 'ticks', 'default').wrong === 0)).toBe(true);
	});

	it('a formatter names whatever ticks the locator picks: never wrong, never overlapping', () => {
		for (const w of WIDTHS) {
			const s = state(w, 'formatter', 'default');
			expect(s.wrong, String(w)).toBe(0);
			expect(s.overlaps, String(w)).toBe(0);
		}
	});

	it('the y axis: 0 to 1,400 by 200 at every width', () => {
		expect(state(6.4, 'numbers', 'comma').yticks.map((t) => t.label)).toEqual([
			'0',
			'200',
			'400',
			'600',
			'800',
			'1,000',
			'1,200',
			'1,400'
		]);
	});
});

describe('the code', () => {
	it('meta.docs covers every call in the snippets, the lesson code and the TryThis edits', () => {
		const documented = new Set(meta.docs.flatMap(docMembers));
		const all = [
			examples.objects,
			examples.shifted,
			...WAYS.flatMap((w) => YFORMATS.map((y) => code(6.4, w, y))),
			'ax.yaxis.set_major_locator(MultipleLocator(500))'
		];
		const missing = new Set(all.flatMap(usedMembers).filter((m) => !documented.has(m)));
		expect([...missing]).toEqual([]);
	});
});

/** Appended to the lesson's code (without plt.show) for each state. */
const PROBE = String.raw`
import json, warnings
fig.draw_without_rendering()
x0, x1 = ax.get_xlim()
y0, y1 = ax.get_ylim()
ticks = list(zip(ax.get_xticks(), ax.get_xticklabels()))
shown = [l for t, l in ticks if x0 <= t <= x1 and l.get_text()]
ext = [l.get_window_extent() for l in shown]
print(json.dumps({
    "locator": type(ax.xaxis.get_major_locator()).__name__,
    "formatter": type(ax.xaxis.get_major_formatter()).__name__,
    "yformatter": type(ax.yaxis.get_major_formatter()).__name__,
    "xticks": [[float(t), l.get_text()] for t, l in ticks],
    "overlaps": int(sum(ext[i].x1 > ext[i + 1].x0 for i in range(len(ext) - 1))),
    "yticks": [[float(t), l.get_text()] for t, l in zip(ax.get_yticks(), ax.get_yticklabels()) if y0 <= t <= y1],
    "warned": [str(w.message)[:40] for w in caught],
}))
plt.close("all")
`;

describe.skipIf(!hasVenvPython())('matplotlib in .venv', () => {
	const states = WIDTHS.flatMap((w) => WAYS.flatMap((way) => YFORMATS.map((y) => ({ w, way, y }))));

	it('every width, way and y format: ticks, labels, overlaps and classes as the lesson draws them', () => {
		const program = states
			.map(({ w, way, y }) => {
				const c = code(w, way, y).replace(/\nplt\.show\(\)$/, '');
				const body = c
					.split('\n')
					.map((l) => `    ${l}`)
					.join('\n');
				return `import warnings\nwith warnings.catch_warnings(record=True) as caught:\n    warnings.simplefilter("always")\n${body}\n${PROBE}`;
			})
			.join('\n');
		const figs = runSnippet(program)
			.trim()
			.split('\n')
			.map((l) => JSON.parse(l));
		expect(figs).toHaveLength(states.length);
		figs.forEach((f, i) => {
			const { w, way, y } = states[i];
			const s = state(w, way, y);
			const at = `${w} in, ${way}, ${y}`;
			expect(f.locator, at).toBe(CLASSES[way].locator);
			expect(f.formatter, at).toBe(CLASSES[way].formatter);
			expect(f.yformatter, at).toBe(Y_CLASSES[y]);
			expect(f.xticks, at).toEqual(s.xticks.map((t) => [t.at, t.label]));
			expect(f.overlaps, at).toBe(s.overlaps);
			// matplotlib writes negative numbers with a real minus; none is in view here.
			expect(f.yticks, at).toEqual(s.yticks.map((t) => [t.at, t.label]));
			// Only set_xticklabels without set_xticks warns.
			expect(f.warned.length > 0, at).toBe(way === 'labels');
		});
	});

	it('label widths at 10 pt: the month names and a digit', () => {
		const out = JSON.parse(
			runSnippet(String.raw`
import json
import matplotlib.pyplot as plt
fig, ax = plt.subplots()
texts = [ax.text(0, 0, s) for s in ${JSON.stringify([...NAMES, '2', '10', '12'])}]
fig.draw_without_rendering()
print(json.dumps([t.get_window_extent().width * 72 / fig.dpi for t in texts]))`)
		);
		NAMES.forEach((n, i) => expect(Math.abs(out[i] - NAME_WIDTH[n]), n).toBeLessThan(0.01));
		// Whole-number labels, a pixel apart at most (extents snap to pixels at 100 dpi).
		[1, 2, 2].forEach((len, i) => expect(Math.abs(out[9 + i] - len * DIGIT)).toBeLessThan(0.15));
	});

	it('objects: AutoLocator and ScalarFormatter on both axes; eleven x ticks for a view of 2.6 to 11.4', () => {
		expect(runSnippet(examples.objects).trim().split('\n')).toEqual([
			'AutoLocator ScalarFormatter',
			'AutoLocator ScalarFormatter',
			'x view: 2.6 to 11.4',
			'x ticks: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]',
			"y labels: ['−200', '0', '200', '400', '600', '800', '1000', '1200', '1400', '1600']"
		]);
	});

	it('shifted: Mar at the hidden 2, Apr at 3 … Nov at 10, nothing at 11', () => {
		expect(runSnippet(examples.shifted).trim().split('\n')).toEqual([
			"2 'Mar'  (outside the view)",
			"3 'Apr'",
			"4 'May'",
			"5 'Jun'",
			"6 'Jul'",
			"7 'Aug'",
			"8 'Sep'",
			"9 'Oct'",
			"10 'Nov'",
			"11 ''",
			"12 ''  (outside the view)"
		]);
	});

	it('TryThis: set_xticks with labels gives each month its name, nine ticks, no warning', () => {
		const fixed = examples.shifted.replace(
			'ax.set_xticklabels(names)',
			'ax.set_xticks(months.index, labels=names)'
		);
		expect(runSnippet(fixed).trim().split('\n')).toEqual(NAMES.map((n, i) => `${i + 3} '${n}'`));
		const warned = runSnippet(
			`import warnings\nwarnings.filterwarnings("error", message="set_ticklabels")\n${fixed}\nprint("no warning")`
		);
		expect(warned.trim().split('\n').at(-1)).toBe('no warning');
	});

	it('TryThis: a format string as the y formatter writes 1,000; MultipleLocator(500) puts ticks every 500', () => {
		const comma = examples.objects.replace(
			'fig.draw_without_rendering()',
			'ax.yaxis.set_major_formatter("{x:,.0f}")\nfig.draw_without_rendering()'
		);
		const out = runSnippet(comma).trim().split('\n');
		expect(out[1]).toBe('AutoLocator StrMethodFormatter');
		expect(out[4]).toBe(
			"y labels: ['−200', '0', '200', '400', '600', '800', '1,000', '1,200', '1,400', '1,600']"
		);
		const every500 = comma
			.replace(
				'import matplotlib.pyplot as plt',
				'import matplotlib.pyplot as plt\nfrom matplotlib.ticker import MultipleLocator'
			)
			.replace(
				'ax.yaxis.set_major_formatter',
				'ax.yaxis.set_major_locator(MultipleLocator(500))\nax.yaxis.set_major_formatter'
			);
		const out2 = runSnippet(every500).trim().split('\n');
		expect(out2[1]).toBe('MultipleLocator StrMethodFormatter');
		expect(out2[4]).toBe("y labels: ['−500', '0', '500', '1,000', '1,500']");
	});
});
