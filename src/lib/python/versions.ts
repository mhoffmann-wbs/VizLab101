// The Python the browser runs, in one place. `scripts/requirements.txt` pins the same versions for the
// tests' .venv, so a claim pinned in a test holds in the panel (versions.test.ts checks the file).
// When you bump Pyodide, look up its bundled versions in `${PYODIDE_URL}pyodide-lock.json` and bump
// both together.

export const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v314.0.7/full/';

/** Packages in the Pyodide build; `loadPackagesFromImports` loads them from the imports in the code. */
export const BUNDLED = {
	pandas: '3.0.2',
	numpy: '2.4.6',
	matplotlib: '3.10.8',
	altair: '6.0.0'
} as const;

/**
 * Pure-Python packages that aren't in the Pyodide build: the worker installs them with micropip
 * (from PyPI) when the code imports them. Their dependencies come from the Pyodide build.
 */
export const MICROPIP = {
	seaborn: '0.13.2',
	plotly: '7.3.0'
} as const;

/** plotly.js and Vega-Lite versions the Python libraries above produce figures for (package.json). */
export const JS_RUNTIMES = {
	/** `plotly.offline.get_plotlyjs_version()` of plotly 7.3.0. */
	plotly: '4.4.0',
	/** Altair 6.0.0 writes Vega-Lite v6 specs. */
	vegaLite: '6'
} as const;

/** The micropip packages a snippet imports, pinned (`seaborn==0.13.2`); `import plotly.express as px` counts. */
export function micropipFor(code: string): string[] {
	return Object.entries(MICROPIP)
		.filter(([name]) => new RegExp(String.raw`^\s*(?:import|from)\s+${name}\b`, 'm').test(code))
		.map(([name, version]) => `${name}==${version}`);
}
