// Pins every number content.{en,de}.md and the lesson state: the rcParams the lesson shows against
// matplotlib's defaults and `mpl.style.library`, every state of the lesson (4 styles × your rcParams
// or not × before or after plt.subplots) against the figure matplotlib draws from the lesson's own
// code, the snippets' printouts and what each TryThis edit gives, that every run starts from the
// defaults, and that meta.docs covers every call.
import { describe, expect, it } from 'vitest';
import { docMembers, usedMembers } from '#lib/docs/index.ts';
import { FIGURES_PY, SETUP_PY } from '#lib/python/figures.ts';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import examples from './examples.ts';
import meta from './meta.ts';
import {
	DEFAULTS,
	KEYS,
	LEGEND_EDGE,
	MINE,
	ROWS,
	STATES,
	STYLES,
	STYLE_RC,
	code,
	rcFor,
	resolve,
	type Key
} from './styles.ts';

const round = (v: number, d = 0) => Math.round(v * 10 ** d) / 10 ** d;

describe('the model', () => {
	it('16 states; set after plt.subplots, only the line width, the title and the legend take a style', () => {
		expect(STATES).toHaveLength(16);
		const late = resolve('fivethirtyeight', false, 'after');
		expect(late.figure.facecolor2).toBe('#ffffff');
		expect(late.figure.grid).toBe(false);
		expect(late.figure.colors).toEqual(DEFAULTS['axes.prop_cycle']);
		expect(late.figure.lineWidth).toBe(4);
		expect(round(late.figure.title.size, 2)).toBe(20.16);
		expect(late.figure.tick.size).toBe(10);
		const lateRows = ROWS.filter((r) => late.sources[r.id] === 'late').map((r) => r.id);
		expect(lateRows).toEqual([
			'figure',
			'position',
			'background',
			'edges',
			'grid',
			'cycle',
			'ticks',
			'labels'
		]);
		expect(ROWS.filter((r) => late.sources[r.id] === 'style').map((r) => r.id)).toEqual([
			'width',
			'title',
			'legend'
		]);
	});

	it('your rcParams come after the style and win: 11 pt instead of 14, 2.5 instead of 4', () => {
		const rc = rcFor('fivethirtyeight', true);
		expect(rc['font.size']).toBe(11);
		expect(rc['lines.linewidth']).toBe(2.5);
		const s = resolve('fivethirtyeight', true, 'before');
		expect(s.sources.width).toBe('mine');
		expect(s.sources.background).toBe('style');
		expect(s.figure.title.loc).toBe('left');
		expect(round(s.figure.title.size, 2)).toBe(15.84);
	});

	it('fivethirtyeight: the Axes from 8 % to 95 % of the width; 14 pt text on the narrower default Axes thins the ticks', () => {
		const d = resolve('default', false, 'before').figure;
		const f = resolve('fivethirtyeight', false, 'before').figure;
		const late = resolve('fivethirtyeight', false, 'after').figure;
		expect(d.xticks).toEqual([3, 4, 5, 6, 7, 8, 9, 10, 11]);
		expect(f.xticks).toEqual(d.xticks);
		expect(late.xticks).toEqual([4, 6, 8, 10]);
		expect(round(f.axes.x / (6.4 * 72), 2)).toBe(0.08);
		expect(round((f.axes.x + f.axes.width) / (6.4 * 72), 2)).toBe(0.95);
	});

	it('the default style changes nothing: before and after draw the same figure', () => {
		expect(resolve('default', false, 'after').figure).toEqual(
			resolve('default', false, 'before').figure
		);
		expect(ROWS.every((r) => resolve('default', false, 'after').sources[r.id] === 'default')).toBe(
			true
		);
	});

	it('every row names keys the lesson knows; your rcParams set five keys', () => {
		for (const r of ROWS) for (const k of r.keys) expect(KEYS).toContain(k);
		expect(Object.keys(MINE)).toHaveLength(5);
	});
});

describe('the code', () => {
	it('meta.docs covers every call in the snippets, the lesson code and the TryThis edits', () => {
		const documented = new Set(meta.docs.flatMap(docMembers));
		const all = [
			examples.library,
			examples.late,
			...STATES.map((s) => code(s.style, s.mine, s.when)),
			'plt.style.use(["fivethirtyeight", "tableau-colorblind10"])',
			'with mpl.rc_context({"lines.linewidth": 2.5}):\n    pass'
		];
		const missing = new Set(all.flatMap(usedMembers).filter((m) => !documented.has(m)));
		expect([...missing]).toEqual([]);
	});

	it('the lesson code sets the style before or after plt.subplots', () => {
		const before = code('ggplot', true, 'before');
		const after = code('ggplot', true, 'after');
		expect(before.indexOf('plt.style.use')).toBeLessThan(before.indexOf('plt.subplots('));
		expect(after.indexOf('plt.style.use')).toBeGreaterThan(after.indexOf('plt.subplots('));
		expect(before).toContain('"axes.spines.top": False,');
		expect(before).toContain('"axes.titlelocation": "left",');
	});
});

/** The TryThis edits on the `late` snippet. */
const make = 'fig, ax = plt.subplots(figsize=(6.4, 4.8))';
const style = 'plt.style.use("fivethirtyeight")';
const moved = examples.late.replace(`${make}\n${style}`, `${style}\n${make}`);
const keyword = moved.replace('label=strategy)', 'label=strategy, linewidth=1.5)');
const combined = moved.replace(style, 'plt.style.use(["fivethirtyeight", "tableau-colorblind10"])');

const NORMALIZE = String.raw`
import json
import matplotlib as mpl
import matplotlib.style
from matplotlib.colors import to_hex
KEYS = __KEYS__
def norm(k, v):
    if k == "axes.prop_cycle":
        return [to_hex(c) for c in v.by_key()["color"][:3]]
    if "color" in k:
        return to_hex(v)
    return v
out = {"default": {k: norm(k, mpl.rcParamsDefault[k]) for k in KEYS}}
for name in __STYLES__:
    lib = mpl.style.library[name] if name != "default" else {}
    out[name] = {k: norm(k, lib.get(k, mpl.rcParamsDefault[k])) for k in KEYS}
    out[name]["ytick"] = [norm(k, lib.get(k, mpl.rcParamsDefault[k])) for k in ("ytick.major.size", "ytick.color")]
    out[name]["changed"] = sorted(k for k in lib if k in KEYS)
    out[name]["legendEdge"] = to_hex(lib.get("legend.edgecolor", mpl.rcParamsDefault["legend.edgecolor"]))
print(json.dumps(out))
`;

/** Appended to the lesson's code (without plt.show) for each state: what the figure ended up with. */
const PROBE = String.raw`
from matplotlib.colors import to_hex
fig.draw_without_rendering()
tick = ax.xaxis.get_major_ticks()[0]
title = ax._left_title if ax._left_title.get_text() else ax.title
leg = ax.get_legend()
x0, x1 = ax.get_xlim()
y0, y1 = ax.get_ylim()
grid = ax.xaxis.get_gridlines()[0]
print(json.dumps({
    "facecolor": to_hex(fig.get_facecolor()),
    "position": list(ax.get_position().bounds),
    "facecolor2": to_hex(ax.get_facecolor()),
    "edgecolor": to_hex(ax.spines["left"].get_edgecolor()),
    "spineWidth": ax.spines["left"].get_linewidth(),
    "spines": {"top": ax.spines["top"].get_visible(), "right": ax.spines["right"].get_visible()},
    "grid": {"color": to_hex(grid.get_color()), "width": grid.get_linewidth()} if grid.get_visible() else False,
    "colors": [to_hex(l.get_color()) for l in ax.lines],
    "lineWidth": ax.lines[0].get_linewidth(),
    "tick": {"size": tick.label1.get_fontsize(), "length": tick.tick1line.get_markersize(), "color": to_hex(tick.label1.get_color())},
    "label": {"size": ax.xaxis.label.get_fontsize(), "color": to_hex(ax.xaxis.label.get_color())},
    "title": {"size": title.get_fontsize(), "loc": "left" if title is ax._left_title else "center", "color": to_hex(title.get_color())},
    "legend": {"frameon": leg.get_frame_on(), "size": leg.get_texts()[0].get_fontsize()},
    "xticks": [t for t in ax.get_xticks() if x0 <= t <= x1],
    "yticks": [t for t in ax.get_yticks() if y0 <= t <= y1],
}))
plt.close("all")
`;

describe.skipIf(!hasVenvPython())('matplotlib in .venv', () => {
	const lib = JSON.parse(
		runSnippet(
			NORMALIZE.replace('__KEYS__', JSON.stringify(KEYS)).replace(
				'__STYLES__',
				JSON.stringify(STYLES)
			)
		)
	);

	it('the defaults, as matplotlib has them', () => {
		expect(lib.default).toMatchObject(DEFAULTS);
	});

	it('each style sheet: what it changes among the lesson’s keys, and the values', () => {
		for (const name of STYLES) {
			const { changed, ytick, legendEdge, ...values } = lib[name];
			expect(legendEdge, name).toBe(LEGEND_EDGE);
			expect(values, name).toEqual(rcFor(name, false));
			// Keys the style lists with matplotlib's default value count as unchanged.
			const differ = (changed as Key[]).filter(
				(k) => JSON.stringify(values[k]) !== JSON.stringify(DEFAULTS[k])
			);
			expect(differ.sort(), name).toEqual(Object.keys(STYLE_RC[name]).sort());
			// The lesson names the x ticks; every style sets y alike.
			expect(ytick, name).toEqual([values['xtick.major.size'], values['xtick.color']]);
		}
	});

	it('every state: the figure matplotlib draws from the lesson’s code is the one the lesson describes', () => {
		const program = STATES.map(
			(s) =>
				`import json\nmpl_reset = __import__("matplotlib").rcdefaults()\n${code(s.style, s.mine, s.when).replace(/\nplt\.show\(\)$/, '')}\n${PROBE}`
		).join('\n');
		const figs = runSnippet(program)
			.trim()
			.split('\n')
			.map((l) => JSON.parse(l));
		expect(figs).toHaveLength(STATES.length);
		figs.forEach((f, i) => {
			const s = STATES[i];
			const at = `${s.style}, mine ${s.mine}, ${s.when}`;
			const { axes, ...rest } = s.figure;
			const W = 6.4 * 72;
			const H = 4.8 * 72;
			expect(
				f.position.map((v: number) => round(v, 6)),
				at
			).toEqual([axes.x / W, axes.y / H, axes.width / W, axes.height / H].map((v) => round(v, 6)));
			const got = { ...f };
			delete got.position;
			expect({ ...got, title: { ...got.title, size: round(got.title.size, 4) } }, at).toEqual({
				...rest,
				title: { ...rest.title, size: round(rest.title.size, 4) }
			});
		});
	});

	it('the library snippet: 22 of 322 rcParams, the with block sets them and takes them back', () => {
		expect(runSnippet(examples.library).trim().split('\n')).toEqual([
			'ggplot sets 22 of 322 rcParams',
			"axes.facecolor: 'white' -> '#E5E5E5'",
			'axes.grid: False -> True',
			"grid.color: '#b0b0b0' -> 'white'",
			"axes.titlesize: 'large' -> 'x-large'",
			'inside the with block: #E5E5E5',
			'after it: white'
		]);
		expect(runFigures(examples.library).figures).toHaveLength(1);
	});

	it('the late snippet: a white Axes without grid in the default blue, but 4 pt lines and a 20.16 pt title', () => {
		expect(runSnippet(examples.late).trim().split('\n')).toEqual([
			'Axes background: #ffffff',
			'grid: False',
			'first line: #1f77b4 width 4.0',
			'tick labels: 10.0 pt',
			'title: 20.16 pt'
		]);
	});

	it('TryThis: the style before plt.subplots reaches the Axes too', () => {
		expect(runSnippet(moved).trim().split('\n')).toEqual([
			'Axes background: #f0f0f0',
			'grid: True',
			'first line: #008fd5 width 4.0',
			'tick labels: 14.0 pt',
			'title: 20.16 pt'
		]);
	});

	it('TryThis: a keyword beats the rcParam', () => {
		expect(runSnippet(keyword).trim().split('\n')[2]).toBe('first line: #008fd5 width 1.5');
	});

	it('TryThis: two styles, the later one’s colours win, the grey background stays', () => {
		const out = runSnippet(combined).trim().split('\n');
		expect(out[0]).toBe('Axes background: #f0f0f0');
		expect(out[2]).toBe('first line: #006ba4 width 4.0');
	});

	it('mpl.rc_context sets rcParams for one block, as plt.style.context does for a style', () => {
		const out = runSnippet(
			'import matplotlib as mpl\nwith mpl.rc_context({"lines.linewidth": 2.5}):\n    print(mpl.rcParams["lines.linewidth"])\nprint(mpl.rcParams["lines.linewidth"])'
		);
		expect(out.trim().split('\n')).toEqual(['2.5', '1.5']);
	});

	it('every run starts from matplotlib’s defaults: a style set in one panel doesn’t reach the next', () => {
		// As the worker does: _lab_prepare before each run, in one interpreter.
		const run = (c: string) => `_lab_prepare(${JSON.stringify(c)})\nexec(${JSON.stringify(c)}, {})`;
		const out = runSnippet(
			[
				SETUP_PY,
				FIGURES_PY,
				run(
					'import matplotlib.pyplot as plt\nplt.style.use("ggplot")\nprint(plt.rcParams["axes.facecolor"])'
				),
				run('import matplotlib.pyplot as plt\nprint(plt.rcParams["axes.facecolor"])')
			].join('\n')
		);
		expect(out.trim().split('\n')).toEqual(['#E5E5E5', 'white']);
	});
});
