/// <reference lib="webworker" />
// Runs Python snippets with Pyodide in a Web Worker, so the page stays responsive.
// Pyodide (~10 MB plus pandas and matplotlib) is fetched from the CDN on the first run only;
// seaborn and plotly come from PyPI (micropip) the first time a snippet imports them.

import { datasetFiles } from '#lib/data/index.ts';
import { LAB_PY, type CellResult, type CellRun } from './capture.ts';
import { FIGURES_PY, SETUP_PY, type Figure, type SavedFile } from './figures.ts';
import { FIGSPEC_PY } from './figspec.ts';
import { micropipFor, PYODIDE_URL } from './versions.ts';

/** Where the dataset lives in Pyodide's file system; also the working directory. */
const DATA_DIR = '/home/pyodide/skerryholm';

export interface RunRequest {
	id: number;
	code: string;
	/**
	 * Run as a cell in this namespace (capture.ts): the result then carries the last expression's
	 * value and the assigned variables. Without a scope the code runs in Pyodide's globals.
	 */
	scope?: string;
	/** Empty the scope first. */
	fresh?: boolean;
	/** Print the last expression's repr, as a notebook does. */
	display?: boolean;
}

export type WorkerMessage =
	| { id: number; type: 'status'; status: 'loading' | 'packages' | 'running' }
	| {
			id: number;
			type: 'result';
			stdout: string;
			figures: Figure[];
			/** Picture files the code wrote during the run (`savefig`). */
			files: SavedFile[];
			cell?: CellRun;
	  }
	| { id: number; type: 'error'; message: string; stdout: string };

interface PyProxy {
	destroy(): void;
}

interface Pyodide {
	runPythonAsync(code: string): Promise<unknown>;
	loadPackage(names: string | string[]): Promise<void>;
	loadPackagesFromImports(code: string): Promise<void>;
	globals: { set(name: string, value: unknown): void };
	setStdout(options: { batched: (text: string) => void }): void;
	setStderr(options: { batched: (text: string) => void }): void;
	FS: {
		mkdirTree(path: string): void;
		writeFile(path: string, data: string | Uint8Array): void;
		chdir(path: string): void;
	};
}

let pyodide: Promise<Pyodide> | null = null;

/** (Re)writes the dataset files, so every run starts from the original files. */
function writeDataset(py: Pyodide) {
	for (const [name, data] of Object.entries(datasetFiles()))
		py.FS.writeFile(`${DATA_DIR}/${name}`, data);
}

async function load(): Promise<Pyodide> {
	const { loadPyodide } = await import(/* @vite-ignore */ `${PYODIDE_URL}pyodide.mjs`);
	const py: Pyodide = await loadPyodide({ indexURL: PYODIDE_URL });
	await py.loadPackagesFromImports('import pandas, matplotlib');
	await py.runPythonAsync(SETUP_PY);
	await py.runPythonAsync(FIGURES_PY);
	await py.runPythonAsync(FIGSPEC_PY);
	await py.runPythonAsync(LAB_PY);
	py.FS.mkdirTree(DATA_DIR);
	py.FS.chdir(DATA_DIR);
	return py;
}

const installed = new Set<string>();

async function installFor(py: Pyodide, code: string) {
	const wanted = micropipFor(code).filter((p) => !installed.has(p));
	if (!wanted.length) return;
	await py.loadPackage('micropip');
	py.globals.set('_lab_wanted', wanted);
	await py.runPythonAsync('import micropip\nawait micropip.install(list(_lab_wanted))');
	for (const p of wanted) installed.add(p);
}

/**
 * Packages pandas loads on demand, which `loadPackagesFromImports` can't see in the code: the zone
 * database for time zones.
 */
function implicitImports(code: string): string {
	return /\btz_(?:localize|convert)\b|\btz=|ZoneInfo/.test(code) ? 'import tzdata' : '';
}

const post = (message: WorkerMessage) => self.postMessage(message);

self.onmessage = async (event: MessageEvent<RunRequest>) => {
	const { id, code, scope, fresh = false, display = false } = event.data;
	let stdout = '';
	try {
		if (!pyodide) {
			post({ id, type: 'status', status: 'loading' });
			pyodide = load();
		}
		const py = await pyodide.catch((error) => {
			pyodide = null; // allow a retry after a network failure
			throw error;
		});
		post({ id, type: 'status', status: 'packages' });
		await installFor(py, code);
		await py.loadPackagesFromImports(code);
		const implicit = implicitImports(code);
		if (implicit) await py.loadPackagesFromImports(implicit);
		writeDataset(py);
		py.setStdout({ batched: (text) => (stdout += text + '\n') });
		py.setStderr({ batched: (text) => (stdout += text + '\n') });
		py.globals.set('_lab_code', code);
		await py.runPythonAsync('_lab_prepare(_lab_code)\n_lab_snapshot = _lab_files_snapshot()');
		post({ id, type: 'status', status: 'running' });
		let cell: CellRun | undefined;
		if (scope === undefined) {
			// runPythonAsync returns the value of the code's last expression, as a notebook shows it.
			const last = await py.runPythonAsync(code);
			py.globals.set('_lab_last_value', last);
			(last as PyProxy | undefined)?.destroy?.();
		} else {
			py.globals.set('_lab_scope', scope);
			const json = await py.runPythonAsync(
				`_lab_run(_lab_code, _lab_namespace(_lab_scope, ${fresh ? 'True' : 'False'}), ${display ? 'True' : 'False'})`
			);
			const parsed: CellResult = JSON.parse(json as string);
			if ('error' in parsed) {
				post({ id, type: 'error', message: parsed.error, stdout });
				return;
			}
			cell = parsed;
		}
		const figures: Figure[] = JSON.parse((await py.runPythonAsync('_lab_figures()')) as string);
		const files: SavedFile[] = JSON.parse(
			(await py.runPythonAsync('_lab_saved_files(_lab_snapshot)')) as string
		);
		post({ id, type: 'result', stdout, figures, files, cell });
	} catch (error) {
		post({
			id,
			type: 'error',
			message: error instanceof Error ? error.message : String(error),
			stdout
		});
	}
};
