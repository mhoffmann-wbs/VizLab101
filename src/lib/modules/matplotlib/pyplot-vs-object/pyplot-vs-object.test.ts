// Pins every number and claim in content.{en,de}.md and the lesson state: the two scripts are the
// lesson's steps; after every prefix of each, matplotlib's figure (which Axes exist, which one is
// current, each one's lines, title and y label) is the one `run` gives; what the snippets print; that
// each pyplot function in the table acts on the current Axes; what each TryThis edit gives; and that
// meta.docs covers every call.
import { describe, expect, it } from 'vitest';
import { docMembers, usedMembers } from '#lib/docs/index.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import meta from './meta.ts';
import { LD, MODES, PAIRS, SD, STEPS, run, target, type FigureState, type Side } from './steps.ts';

/** The lines of a script between the preamble and the printout. */
const body = (code: string) =>
	code.slice(examples.preamble.length).trim().split('\n\n')[0].split('\n');

describe('the steps, as the lesson replays them', () => {
	it('each script is the preamble, then the lesson’s lines', () => {
		for (const mode of MODES) {
			expect(examples[mode].startsWith(examples.preamble)).toBe(true);
			expect(body(examples[mode])).toEqual(STEPS[mode].map((s) => s.code));
		}
	});

	it('pyplot: both titles and the y label land on the right; object: each where it is named', () => {
		expect(run('pyplot', STEPS.pyplot.length)).toEqual({
			figure: true,
			current: 'right',
			axes: {
				left: { lines: ['long-distance'], title: '', ylabel: '' },
				right: { lines: ['short-distance'], title: SD, ylabel: 'captures' }
			}
		});
		expect(run('object', STEPS.object.length)).toEqual({
			figure: true,
			current: 'right',
			axes: {
				left: { lines: ['long-distance'], title: LD, ylabel: 'captures' },
				right: { lines: ['short-distance'], title: SD, ylabel: '' }
			}
		});
		// the pyplot title lines act on the right Axes, the current one by then
		expect([5, 6, 7].map((k) => target('pyplot', k))).toEqual(['right', 'right', 'right']);
		expect(target('pyplot', 2)).toBe('left');
	});

	it('the table pairs plt functions with Axes methods: set_ dropped, except plot and legend', () => {
		for (const [f, m] of PAIRS) {
			const name = f.slice(4);
			expect(m === `ax.${name}` || m === `ax.set_${name}`).toBe(true);
		}
	});
});

describe('the code', () => {
	it('meta.docs covers every call in the snippets and the TryThis edits', () => {
		const documented = new Set(meta.docs.flatMap(docMembers));
		const codes = [examples.pyplot, examples.object, examples.wrappers, 'plt.title("x")'];
		const missing = new Set(codes.flatMap(usedMembers).filter((m) => !documented.has(m)));
		expect([...missing]).toEqual([]);
	});
});

/** The TryThis edits. */
const titleEarly = examples.pyplot
	.replace(`\nplt.title("${LD}")`, '')
	.replace(
		'plt.plot(months.index, months["long-distance"])',
		`plt.plot(months.index, months["long-distance"])\nplt.title("${LD}")`
	);
const backToLeft = titleEarly.replace(
	'plt.ylabel("captures")',
	'plt.subplot(1, 2, 1)\nplt.ylabel("captures")'
);
const mixed = examples.object.replace(`left.set_title("${LD}")`, `plt.title("${LD}")`);

/**
 * Every prefix of both scripts, each run in a fresh namespace after closing all figures, and the
 * figure after it as JSON in the shape of FigureState. One run of Python for all of them.
 */
const probe = (prefixes: string[]) => String.raw`${examples.preamble}
import json

def state():
    nums = plt.get_fignums()
    out = {"figure": bool(nums), "axes": {}, "current": None}
    if nums:
        fig = plt.figure(nums[-1])
        sides = ["left", "right"]
        for ax in fig.axes:
            side = sides[ax.get_subplotspec().colspan.start]
            out["axes"][side] = {"lines": [l.get_label() for l in ax.lines], "title": ax.get_title(), "ylabel": ax.get_ylabel()}
        current = fig._axstack.current()  # what plt.gca() returns, without making one
        if current is not None:
            out["current"] = sides[current.get_subplotspec().colspan.start]
    return out

for code in json.loads(${JSON.stringify(JSON.stringify(prefixes))}):
    plt.close("all")
    exec(code, {"plt": plt, "months": months})
    print(json.dumps(state()))
`;

describe.skipIf(!hasVenvPython())('matplotlib in .venv', () => {
	it('after every line of both scripts, the figure is the one the lesson shows', () => {
		const cases = MODES.flatMap((mode) =>
			Array.from({ length: STEPS[mode].length + 1 }, (_, k) => ({ mode, k }))
		);
		// a plot's label is its column only if given: label each line by its strategy to compare
		const prefixes = cases.map(({ mode, k }) =>
			STEPS[mode]
				.slice(0, k)
				.map((s) => s.code)
				.join('\n')
				.replace(
					/\.plot\(months\.index, months\["([\w-]+)"\]\)/g,
					'.plot(months.index, months["$1"], label="$1")'
				)
		);
		const got = runSnippet(probe(prefixes))
			.trim()
			.split('\n')
			.map((l) => JSON.parse(l) as FigureState);
		expect(got).toHaveLength(cases.length);
		cases.forEach(({ mode, k }, i) => {
			const want = run(mode, k);
			expect(got[i], `${mode}, ${k} lines`).toEqual({
				...want,
				axes: Object.fromEntries(
					(['left', 'right'] as Side[]).filter((s) => want.axes[s]).map((s) => [s, want.axes[s]])
				)
			});
		});
	});

	it('the pyplot script prints an empty left Axes and a right one with both', () => {
		expect(runSnippet(examples.pyplot).trim().split('\n')).toEqual([
			"title '', y label '', lines 1",
			"title 'Short-distance migrants', y label 'captures', lines 1",
			'current Axes is the right one: True'
		]);
		expect(runFigures(examples.pyplot).figures).toHaveLength(1);
	});

	it('the object script prints each title and the y label where they belong', () => {
		expect(runSnippet(examples.object).trim().split('\n')).toEqual([
			"title 'Long-distance migrants', y label 'captures', lines 1",
			"title 'Short-distance migrants', y label '', lines 1"
		]);
	});

	it('plt.title returns ax.title; xlim and xticks set the current Axes; gca and gcf', () => {
		expect(runSnippet(examples.wrappers).trim().split('\n')).toEqual([
			'True Skerryholm',
			'3.0 11.0',
			'[3, 7, 11]',
			'True True'
		]);
	});

	it('every pyplot function in the table acts on the current Axes', () => {
		const code = String.raw`import matplotlib.pyplot as plt
fig, (a, b) = plt.subplots(1, 2)
plt.plot([1, 2], [3, 4])
plt.title("t")
plt.xlabel("x")
plt.ylabel("y")
plt.xlim(0, 5)
plt.xticks([0, 5])
plt.legend(["l"])
print(len(a.lines), len(b.lines), a.get_title(), b.get_title(), b.get_xlabel(), b.get_ylabel(), b.get_xlim(), list(map(int, b.get_xticks())), a.get_legend() is None, b.get_legend() is not None)`;
		expect(PAIRS.map(([f]) => f)).toEqual([
			'plt.plot',
			'plt.title',
			'plt.xlabel',
			'plt.ylabel',
			'plt.xlim',
			'plt.xticks',
			'plt.legend'
		]);
		expect(runSnippet(code).trim()).toBe(
			'0 1  t x y (np.float64(0.0), np.float64(5.0)) [0, 5] True True'
		);
	});

	it('TryThis: the first title right after the first plot lands on the left; the y label stays right', () => {
		expect(runSnippet(titleEarly).trim().split('\n').slice(0, 2)).toEqual([
			"title 'Long-distance migrants', y label '', lines 1",
			"title 'Short-distance migrants', y label 'captures', lines 1"
		]);
	});

	it('TryThis: plt.subplot(1, 2, 1) again makes the left Axes current, without a new one', () => {
		expect(runSnippet(backToLeft).trim().split('\n')).toEqual([
			"title 'Long-distance migrants', y label 'captures', lines 1",
			"title 'Short-distance migrants', y label '', lines 1",
			'current Axes is the right one: False'
		]);
	});

	it('TryThis: plt.title in the object script goes to the right Axes, current after subplots', () => {
		expect(runSnippet(mixed).trim().split('\n')).toEqual([
			"title '', y label 'captures', lines 1",
			"title 'Short-distance migrants', y label '', lines 1"
		]);
	});
});
