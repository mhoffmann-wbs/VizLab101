// Node-only: runs a Python snippet the way the Python panel does (the dataset files in the working
// directory, matplotlib off-screen, figures collected as in figures.ts), in the project's .venv.
// Never import this from app code.
//
//   describe.skipIf(!hasVenvPython())('python', () => { … runSnippet(code) … })

import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { datasetFiles } from '#lib/data/index.ts';
import { LAB_PY, type CellRun } from './capture.ts';
import { FIGURES_PY, SETUP_PY, type Figure, type SavedFile } from './figures.ts';
import { FIGSPEC_PY, type FigSpec } from './figspec.ts';

const PYTHON = resolve('.venv/bin/python');
const ENV = { ...process.env, MPLBACKEND: 'Agg' };
/** What the worker runs before any snippet (figures.ts, capture.ts). */
const PRELUDE = `${SETUP_PY}\n${FIGURES_PY}\n${FIGSPEC_PY}\n${LAB_PY}\n`;

/** True when .venv exists with the libraries (set up as in CLAUDE.md); tests skip otherwise. */
export function hasVenvPython(): boolean {
	if (!existsSync(PYTHON)) return false;
	try {
		execFileSync(PYTHON, ['-c', 'import pandas, seaborn, plotly, altair'], { env: ENV });
		return true;
	} catch {
		return false;
	}
}

/**
 * Runs `program` with .venv's Python in `cwd`. The program goes in through a file of its own (not
 * `-c`: Linux caps one argument at 128 KiB, and the prelude with the dataset is larger), outside
 * `cwd`, so the snippet sees only the dataset files there.
 */
function python(cwd: string, program: string, opts: { input?: string; maxBuffer: number }): string {
	const dir = mkdtempSync(resolve(tmpdir(), 'vizlab-program-'));
	try {
		const file = join(dir, 'program.py');
		writeFileSync(file, program);
		return execFileSync(PYTHON, [file], {
			cwd,
			env: ENV,
			input: opts.input,
			encoding: 'utf8',
			timeout: 120_000,
			maxBuffer: opts.maxBuffer
		});
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
}

function inDatasetDir<T>(prefix: string, run: (cwd: string) => T): T {
	const cwd = mkdtempSync(resolve(tmpdir(), `vizlab-${prefix}-`));
	try {
		for (const [name, data] of Object.entries(datasetFiles())) writeFileSync(join(cwd, name), data);
		return run(cwd);
	} finally {
		rmSync(cwd, { recursive: true, force: true });
	}
}

/**
 * stdout of `code`, run in a fresh temporary directory that holds the dataset files (as in the
 * browser), so a snippet that writes a file leaves the repo clean.
 */
export function runSnippet(code: string): string {
	return inDatasetDir('snippet', (cwd) =>
		python(cwd, showPatch(code) + code, { maxBuffer: 256 * 1024 * 1024 })
	);
}

/**
 * Outside a notebook, plotly's `show()` opens the figure in the default web browser (its renderer in
 * .venv is "browser") and Altair's needs IPython. A snippet that ends with `fig.show()` must do
 * neither in a test, so `show()` does nothing, as the panel's `_lab_prepare` hands it on instead.
 */
function showPatch(code: string): string {
	let patch = '';
	if (code.includes('plotly'))
		patch +=
			'import plotly.basedatatypes\nplotly.basedatatypes.BaseFigure.show = lambda self, *a, **k: None\n';
	if (code.includes('altair'))
		patch += 'import altair\naltair.TopLevelMixin.show = lambda self, *a, **k: None\n';
	return patch;
}

const FIGURE_DRIVER = String.raw`
import ast, json, sys
code = sys.stdin.read()
_lab_prepare(code)
snapshot = _lab_files_snapshot()
tree = ast.parse(code)
last = tree.body.pop() if tree.body and isinstance(tree.body[-1], ast.Expr) else None
ns = {"__name__": "__main__"}
exec(compile(tree, "<cell>", "exec"), ns)
if last is not None:
    _lab_last_value = eval(compile(ast.Expression(last.value), "<cell>", "eval"), ns)
print("\n" + json.dumps({"figures": json.loads(_lab_figures()), "files": json.loads(_lab_saved_files(snapshot))}))
`;

/**
 * The figures a snippet produces, as the browser panel gets them (figures.ts), the picture files it
 * saved, and its stdout. plotly/Vega-Lite specs come back parsed.
 */
export function runFigures(code: string): {
	stdout: string;
	figures: (
		| Figure
		| {
				kind: 'plotly' | 'vegalite';
				spec: string;
				parsed: Record<string, unknown>;
				figspec?: FigSpec | null;
		  }
	)[];
	files: SavedFile[];
} {
	const out = inDatasetDir('figures', (cwd) =>
		python(cwd, PRELUDE + FIGURE_DRIVER, { input: code, maxBuffer: 64 * 1024 * 1024 })
	);
	const cut = out.lastIndexOf('\n{"figures": ');
	const { figures, files }: { figures: Figure[]; files: SavedFile[] } = JSON.parse(
		out.slice(cut + 1)
	);
	return {
		stdout: out.slice(0, cut),
		files,
		figures: figures.map((f) => (f.kind === 'png' ? f : { ...f, parsed: JSON.parse(f.spec) }))
	};
}

export interface CellJob {
	code: string;
	/** Namespace to run in; jobs with the same scope share variables, as runs in the browser do. */
	scope?: string;
	/** Start the scope empty. */
	fresh?: boolean;
	/** Print the last expression's repr, as the mission and sandbox panels do. */
	display?: boolean;
	/**
	 * Prepare the run and collect its figures afterwards, as the worker does (`_lab_prepare`,
	 * `_lab_figures`): the outcome then carries them, PNGs without their pixels.
	 */
	figures?: boolean;
}

export type CellOutcome =
	| ({ ok: true; stdout: string; figures?: Figure[] } & CellRun)
	| { ok: false; stdout: string; error: string; errorType: string };

const DRIVER = String.raw`
import contextlib, io, json, sys
jobs = json.loads(sys.stdin.read())
outcomes = []
for job in jobs:
    buf = io.StringIO()
    try:
        with contextlib.redirect_stdout(buf):
            if job.get("figures"):
                _lab_prepare(job["code"])
            ns = _lab_namespace(job.get("scope", "default"), job.get("fresh", False))
            result = json.loads(_lab_run(job["code"], ns, job.get("display", False)))
            if job.get("figures") and "error" not in result:
                result["figures"] = [{**f, "data": ""} if f["kind"] == "png" else f for f in json.loads(_lab_figures())]
        outcomes.append({"ok": "error" not in result, "stdout": buf.getvalue(), **result})
    except Exception as e:
        outcomes.append({"ok": False, "stdout": buf.getvalue(), "error": f"{type(e).__name__}: {e}", "errorType": type(e).__name__})
print(json.dumps(outcomes))
`;

/**
 * Runs cells in one `.venv` Python process, the way the browser's mission and sandbox panels do
 * (`_lab_run` from capture.ts, the dataset CSVs in the working directory, a fresh copy per run).
 */
export function runCells(jobs: CellJob[]): CellOutcome[] {
	return inDatasetDir('cells', (cwd) => {
		const files = datasetFiles();
		// Every run starts from the original files, as in the browser.
		const b64 = Object.fromEntries(
			Object.entries(files).map(([name, data]) => [name, Buffer.from(data).toString('base64')])
		);
		const rewrite = `import base64\ndef _lab_rewrite():\n    for name, data in ${JSON.stringify(b64)}.items():\n        open(name, "wb").write(base64.b64decode(data))\n`;
		const code = `${PRELUDE}\n${rewrite}\n${DRIVER.replace('buf = io.StringIO()', 'buf = io.StringIO()\n    _lab_rewrite()')}`;
		const out = python(cwd, code, { input: JSON.stringify(jobs), maxBuffer: 512 * 1024 * 1024 });
		return JSON.parse(out);
	});
}
