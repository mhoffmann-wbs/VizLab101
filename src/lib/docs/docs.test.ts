import { describe, expect, it } from 'vitest';
import { docHref, docLabel, docMembers, libDocs, libs, usedMembers, type DocRef } from './index.ts';

describe('doc links', () => {
	it('build each library’s reference and guide URLs', () => {
		const cases: [DocRef, string][] = [
			[
				{ lib: 'pandas', api: 'DataFrame.plot' },
				'https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.html'
			],
			[
				{ lib: 'matplotlib', api: 'axes.Axes.scatter' },
				'https://matplotlib.org/stable/api/_as_gen/matplotlib.axes.Axes.scatter.html'
			],
			[
				{ lib: 'seaborn', api: 'histplot' },
				'https://seaborn.pydata.org/generated/seaborn.histplot.html'
			],
			[
				{ lib: 'seaborn', guide: 'tutorial/distributions' },
				'https://seaborn.pydata.org/tutorial/distributions.html'
			],
			[
				{ lib: 'plotly', api: 'express.histogram' },
				'https://plotly.com/python-api-reference/generated/plotly.express.histogram.html'
			],
			[
				{ lib: 'plotly', api: 'graph_objects.Figure#update_layout' },
				'https://plotly.com/python-api-reference/generated/plotly.graph_objects.Figure.html#plotly.graph_objects.Figure.update_layout'
			],
			[{ lib: 'plotly', guide: 'plotly-express' }, 'https://plotly.com/python/plotly-express/'],
			[
				{ lib: 'altair', api: 'channels/X' },
				'https://altair-viz.github.io/user_guide/generated/channels/altair.X.html'
			],
			[
				{ lib: 'altair', guide: 'marks/bar' },
				'https://altair-viz.github.io/user_guide/marks/bar.html'
			]
		];
		for (const [ref, url] of cases) expect(docHref(ref)).toBe(url);
	});

	it('label APIs as they are written in code', () => {
		const cases: [DocRef, string][] = [
			[{ lib: 'pandas', api: 'read_csv' }, 'pd.read_csv'],
			[{ lib: 'pandas', api: 'DataFrame.plot' }, 'DataFrame.plot'],
			[{ lib: 'matplotlib', api: 'pyplot.subplots' }, 'plt.subplots'],
			[{ lib: 'matplotlib', api: 'axes.Axes.scatter' }, 'Axes.scatter'],
			[{ lib: 'matplotlib', api: 'figure.Figure.savefig' }, 'Figure.savefig'],
			[{ lib: 'seaborn', api: 'histplot' }, 'sns.histplot'],
			[{ lib: 'seaborn', api: 'objects.Plot' }, 'so.Plot'],
			[{ lib: 'plotly', api: 'express.histogram' }, 'px.histogram'],
			[{ lib: 'plotly', api: 'graph_objects.Figure' }, 'go.Figure'],
			[{ lib: 'plotly', api: 'graph_objects.Figure#update_layout' }, 'Figure.update_layout'],
			[{ lib: 'altair', api: 'toplevel/Chart' }, 'alt.Chart'],
			[{ lib: 'altair', guide: 'marks/bar' }, 'Bar']
		];
		for (const [ref, label] of cases) expect(docLabel(ref)).toBe(label);
	});

	it('list each API and guide once per library', () => {
		for (const lib of libs) {
			const { apis, guides } = libDocs[lib];
			expect(new Set(apis).size, lib).toBe(apis.length);
			expect(Object.keys(guides).length, lib).toBeGreaterThan(0);
		}
	});

	it('count a guide’s `covers` as documenting those names', () => {
		expect(docMembers({ lib: 'altair', guide: 'marks/bar' })).toEqual(['mark_bar']);
		expect(docMembers({ lib: 'plotly', api: 'graph_objects.Figure#update_layout' })).toEqual([
			'update_layout'
		]);
	});

	it('find the calls in a snippet, not names in strings, comments or numpy', () => {
		const code = [
			'import altair as alt, seaborn as sns, numpy as np',
			'fig, ax = plt.subplots()  # ax.bar()',
			'sns.histplot(df, x="a.b(c)", ax=ax)',
			'alt.Chart(df).mark_bar().encode(x=alt.X("wing", bin=True))',
			'xs = np.linspace(0, 1, 5)'
		].join('\n');
		expect(usedMembers(code)).toEqual(['Chart', 'X', 'encode', 'histplot', 'mark_bar', 'subplots']);
	});
});
