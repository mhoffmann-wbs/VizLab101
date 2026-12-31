// The cell runner (capture.ts) in .venv: what it captures, and errors shown like a notebook's.
import { describe, expect, it } from 'vitest';
import { hasVenvPython, runCells } from './testing.ts';

describe.skipIf(!hasVenvPython())('_lab_run', () => {
	const make =
		'import pandas as pd\nbirds = pd.DataFrame({"species": ["robin", "wren", "robin"], "wing_mm": [74.0, 48.5, 76.0]})\n';
	const [plain, error, syntax, display, shared, chart, soPlot, hist] = runCells([
		{ code: `${make}long = birds[birds["wing_mm"] > 70]\nlong.shape`, scope: 'a', fresh: true },
		{ code: `${make}x = 1\nbirds["nope"]`, scope: 'c', fresh: true },
		{ code: 'birds[', scope: 'c' },
		{ code: `${make}birds["wing_mm"].max()`, scope: 'd', fresh: true, display: true },
		{ code: 'long["wing_mm"].min()', scope: 'a' },
		{
			code: `${make}import altair as alt\nalt.Chart(birds).mark_bar().encode(x="species", y="count()")`,
			scope: 'e',
			fresh: true,
			display: true
		},
		{
			code: `${make}import seaborn.objects as so\nso.Plot(birds, x="wing_mm", y="wing_mm").add(so.Dot())`,
			scope: 'f',
			fresh: true,
			display: true
		},
		{
			code: `${make}import matplotlib.pyplot as plt\nplt.hist(birds["wing_mm"])`,
			scope: 'g',
			fresh: true
		}
	]);

	it('captures the last expression and the assigned variables', () => {
		expect(plain.ok).toBe(true);
		if (!plain.ok) return;
		expect(plain.expr).toBe('long.shape');
		// A tuple counts as a one-column array (like a list).
		expect(plain.value).toMatchObject({ kind: 'array', type: 'tuple', rows: 2 });
		expect(Object.keys(plain.vars)).toEqual(['birds', 'long']);
	});

	it('takes a ragged tuple as an object (plt.hist returns counts, edges and patches)', () => {
		expect(hist).toMatchObject({ ok: true });
	});

	it('keeps variables per scope', () => {
		expect(shared).toMatchObject({ ok: true, value: { kind: 'scalar', value: 74 } });
	});

	it('prints the last value with display, as a notebook does', () => {
		// numpy 2's repr, which Jupyter shows too.
		expect(display).toMatchObject({ ok: true, stdout: 'np.float64(76.0)\n' });
	});

	it('draws a chart the cell ends with instead of printing its repr', () => {
		expect(chart).toMatchObject({ ok: true, stdout: '' });
		expect(soPlot).toMatchObject({ ok: true, stdout: '' });
	});

	it("shows only the cell's frames in a traceback, with the source line", () => {
		expect(error.ok).toBe(false);
		if (error.ok) return;
		expect(error.errorType).toBe('KeyError');
		expect(error.error).toMatch(
			/^Traceback \(most recent call last\):\n {2}File "<cell>", line 4, in <module>\n {4}birds\["nope"\]\n/
		);
		expect(error.error).toMatch(/\nKeyError: 'nope'\n$/);
		expect(error.error).not.toMatch(/pandas|_lab_/);
		expect(syntax).toMatchObject({ ok: false, errorType: 'SyntaxError' });
		if (!syntax.ok) expect(syntax.error).toMatch(/^ {2}File "<cell>", line 1\n/);
	});
});
