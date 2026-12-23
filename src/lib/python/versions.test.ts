// The tests' Python must be the browser's Python: same library versions (versions.ts).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import pkg from '../../../package.json' with { type: 'json' };
import { hasVenvPython, runSnippet } from './testing.ts';
import { BUNDLED, JS_RUNTIMES, MICROPIP, micropipFor } from './versions.ts';

const pins = Object.fromEntries(
	readFileSync('scripts/requirements.txt', 'utf8')
		.split('\n')
		.filter((l) => /^\w/.test(l))
		.map((l) => l.split('=='))
);
const expected = { ...BUNDLED, ...MICROPIP };

describe('library versions', () => {
	it('pin in requirements.txt exactly what the browser loads', () => {
		expect(pins).toEqual(expected);
	});

	it('use the plotly.js and Vega-Lite majors the Python libraries write for', () => {
		const deps = pkg.dependencies as Record<string, string>;
		expect(deps['plotly.js-dist-min']).toBe(JS_RUNTIMES.plotly);
		expect(deps['vega-lite']).toMatch(new RegExp(`^\\^${JS_RUNTIMES.vegaLite}\\.`));
	});

	it('install seaborn and plotly only for code that imports them', () => {
		expect(micropipFor('import seaborn as sns\nimport plotly.express as px')).toEqual([
			'seaborn==0.13.2',
			'plotly==7.3.0'
		]);
		expect(micropipFor('from plotly import graph_objects as go')).toEqual(['plotly==7.3.0']);
		expect(micropipFor('import matplotlib.pyplot as plt  # not seaborn')).toEqual([]);
	});

	it.skipIf(!hasVenvPython())('match the installed .venv', () => {
		const out = runSnippet(
			'import importlib.metadata as m\nfor n in ' +
				JSON.stringify(Object.keys(expected)) +
				':\n    print(n, m.version(n))'
		);
		const installed = Object.fromEntries(
			out
				.trim()
				.split('\n')
				.map((l) => l.split(' '))
		);
		expect(installed).toEqual(expected);
	});

	it.skipIf(!hasVenvPython())('plotly writes figures for the plotly.js in package.json', () => {
		expect(
			runSnippet(
				'from plotly.offline import get_plotlyjs_version\nprint(get_plotlyjs_version())'
			).trim()
		).toBe(JS_RUNTIMES.plotly);
	});
});
