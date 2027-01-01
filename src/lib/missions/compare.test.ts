// The comparison rules (compare.ts), pinned on figures that the real libraries draw in .venv: the same
// chart from each library matches, and each rule names the fault it finds.
import { beforeAll, describe, expect, it } from 'vitest';
import type { FigSpec } from '#lib/python/figspec.ts';
import { hasVenvPython, runCells } from '#lib/python/testing.ts';
import { feedback, reachedGoals } from './check.ts';
import { compareFigspec, facetValue } from './compare.ts';
import { figspecsOf } from './figures.ts';
import type { Goal } from './types.ts';

const SETUP = `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import plotly.express as px
import altair as alt
captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
sexed = captures.dropna(subset=["sex"])
monthly = captures.groupby(captures["caught_at"].dt.month).size().rename("n").reset_index()
daily = captures.groupby(captures["caught_at"].dt.normalize()).size().rename("n").reset_index()
`;

// Each entry draws one figure, run after SETUP.
const CODE = {
	// A bar per age class, as tall as its count.
	snsCount: `sns.countplot(data=captures, x="age")`,
	mplCount: `c = captures["age"].value_counts()\nplt.bar(c.index, c.values)`,
	pdCount: `captures["age"].value_counts().plot.bar()`,
	pxCount: `px.histogram(captures, x="age")`,
	pxBar: `px.bar(captures["age"].value_counts().reset_index(), x="age", y="count")`,
	altCount: `alt.Chart(captures).mark_bar().encode(x="age:N", y="count()")`,
	snsCountH: `sns.countplot(data=captures, y="age")`,
	snsCountSex: `sns.countplot(data=captures, x="sex")`,
	snsCountAdults: `sns.countplot(data=captures[captures["fat"] > 0], x="age")`,
	// Histograms of wing_mm: each library its own bins.
	snsHist: `sns.histplot(data=captures, x="wing_mm")`,
	pxHist: `px.histogram(captures, x="wing_mm")`,
	altHist: `alt.Chart(captures).mark_bar().encode(x=alt.X("wing_mm", bin=True), y="count()")`,
	snsHistAdults: `sns.histplot(data=captures[captures["age"] == "adult"], x="wing_mm")`,
	snsDensity: `sns.histplot(data=captures, x="wing_mm", stat="density")`,
	snsDensity20: `sns.histplot(data=captures, x="wing_mm", stat="density", bins=20)`,
	// Mass against wing, coloured by age.
	snsScatter: `sns.scatterplot(data=captures, x="wing_mm", y="mass_g", hue="age")`,
	pxScatter: `px.scatter(captures, x="wing_mm", y="mass_g", color="age")`,
	altScatter: `alt.Chart(captures).mark_point().encode(x="wing_mm", y="mass_g", color="age")`,
	snsScatterPlain: `sns.scatterplot(data=captures, x="wing_mm", y="mass_g")`,
	snsScatterLog: `sns.scatterplot(data=captures, x="wing_mm", y="mass_g", hue="age")\nplt.yscale("log")`,
	// Birds per month.
	snsLine: `sns.lineplot(data=monthly, x="caught_at", y="n")`,
	pxLine: `px.line(monthly, x="caught_at", y="n")`,
	altLine: `alt.Chart(monthly).mark_line().encode(x="caught_at", y="n")`,
	snsLineRule: `sns.lineplot(data=monthly, x="caught_at", y="n")\nplt.axhline(500, color="grey")`,
	snsLineHalf: `sns.lineplot(data=monthly.assign(n=monthly["n"] / 2), x="caught_at", y="n")`,
	snsLineTitled: `sns.lineplot(data=monthly, x="caught_at", y="n").set_title("October is the busiest month")`,
	pxLineTitled: `px.line(monthly, x="caught_at", y="n", title="october is the  busiest month")`,
	// Birds per day, on a time axis: seaborn gives matplotlib date numbers, plt.plot datetimes.
	mplDays: `plt.plot(daily["caught_at"], daily["n"])`,
	snsDays: `sns.lineplot(data=daily, x="caught_at", y="n")`,
	pxDays: `px.line(daily, x="caught_at", y="n")`,
	altDays: `alt.Chart(daily).mark_line().encode(x="caught_at:T", y="n:Q")`,
	// Wing by age.
	snsBox: `sns.boxplot(data=captures, x="age", y="wing_mm")`,
	pxBox: `px.box(captures, x="age", y="wing_mm")`,
	altBox: `alt.Chart(captures).mark_boxplot().encode(x="age:N", y="wing_mm:Q")`,
	snsBoxMass: `sns.boxplot(data=captures, x="age", y="mass_g")`,
	// Mean mass per age: seaborn adds error bars unless told not to.
	snsMean: `sns.barplot(data=captures, x="age", y="mass_g", errorbar=None)`,
	snsMeanBars: `sns.barplot(data=captures, x="age", y="mass_g")`,
	// Facets: the sexes, one panel per age class.
	snsFacets: `sns.catplot(data=sexed, x="sex", col="age", kind="count")`,
	pxFacets: `px.histogram(sexed, x="sex", facet_col="age")`,
	altFacets: `alt.Chart(sexed).mark_bar().encode(x="sex:N", y="count()", column="age:N")`,
	// The facet operator, the only way to facet a layered chart.
	altFacetOp: `alt.Chart(sexed).mark_bar().encode(x="sex:N", y="count()").facet(column="age:N")`,
	// A heat map of captures per age and sex: px.imshow sets only the colorscale, yet plotly.js draws a bar.
	snsHeat: `sns.heatmap(pd.crosstab(sexed["sex"], sexed["age"]), cmap="viridis")`,
	pxHeat: `px.imshow(pd.crosstab(sexed["sex"], sexed["age"]), color_continuous_scale="viridis")`,
	// Birds without a sex: seaborn and plotly.js leave them out, Vega-Lite draws a "null" bar.
	pxCountSex: `px.histogram(captures, x="sex")`,
	altCountSex: `alt.Chart(captures).mark_bar().encode(x="sex:N", y="count()")`
} as const;

type Key = keyof typeof CODE;

describe.skipIf(!hasVenvPython())('compareFigspec on real figures', () => {
	process.env.TZ = 'UTC';
	const f = {} as Record<Key, FigSpec>;
	beforeAll(async () => {
		const keys = Object.keys(CODE) as Key[];
		const out = runCells(
			keys.map((k) => ({ code: SETUP + CODE[k], scope: k, fresh: true, figures: true }))
		);
		for (const [i, k] of keys.entries()) {
			const o = out[i];
			if (!o.ok) throw new Error(`${k}: ${o.error}`);
			const specs = await figspecsOf(o.figures ?? []);
			if (specs.length !== 1 || !specs[0]) throw new Error(`${k}: ${specs.length} figures`);
			f[k] = specs[0];
		}
	}, 120_000);

	const same = (keys: Key[], ref: Key, o = {}) =>
		keys.forEach((k) => expect(compareFigspec(f[k], f[ref], o), `${k} vs ${ref}`).toBeNull());

	it('matches the same bar chart from every library (counted by the library or by pandas)', () => {
		same(['mplCount', 'pdCount', 'pxCount', 'pxBar', 'altCount'], 'snsCount');
		same(['snsCount', 'pxCount'], 'altCount');
	});

	it('names a swapped axis, other categories and other heights', () => {
		expect(compareFigspec(f.snsCountH, f.snsCount)).toEqual({
			kind: 'scale',
			axis: 'x',
			expected: 'band',
			actual: 'linear'
		});
		expect(compareFigspec(f.snsCountSex, f.snsCount)).toEqual({
			kind: 'categories',
			axis: 'x',
			expected: ['first-year', 'adult']
		});
		expect(compareFigspec(f.snsCountAdults, f.snsCount)).toEqual({ kind: 'values', mark: 'bar' });
	});

	it('counts the category order only with `order` (Altair sorts by name, value_counts by count)', () => {
		expect(f.altCount.x.categories).toEqual(['adult', 'first-year']);
		expect(compareFigspec(f.altCount, f.snsCount, { order: true })).toEqual({
			kind: 'order',
			axis: 'x'
		});
		same(['mplCount', 'pxCount'], 'snsCount', { order: true });
	});

	it('takes any bins for a histogram (the values counted), the same bins only with `bins`', () => {
		expect(f.pxHist.panels[0].marks[0]).toMatchObject({ kind: 'bar', n: 0, binned: 4499 });
		same(['pxHist', 'altHist'], 'snsHist');
		same(['snsHist', 'pxHist'], 'altHist');
		expect(compareFigspec(f.snsHistAdults, f.snsHist)).toEqual({ kind: 'values', mark: 'bar' });
		expect(compareFigspec(f.altHist, f.snsHist, { bins: true })).toEqual({
			kind: 'count',
			mark: 'bar',
			expected: 46,
			actual: 7
		});
		// Densities: other bins, the same area.
		same(['snsDensity20'], 'snsDensity');
		expect(compareFigspec(f.snsDensity, f.snsHist)).toEqual({ kind: 'values', mark: 'bar' });
	});

	it('matches points by count, and needs the reference’s legend but allows one more', () => {
		same(['pxScatter', 'altScatter'], 'snsScatter');
		expect(compareFigspec(f.snsScatterPlain, f.snsScatter)).toEqual({
			kind: 'legend',
			entries: ['first-year', 'adult']
		});
		same(['snsScatter'], 'snsScatterPlain');
		expect(compareFigspec(f.snsScatterLog, f.snsScatter)).toEqual({
			kind: 'scale',
			axis: 'y',
			expected: 'linear',
			actual: 'log'
		});
	});

	it('compares legend colours only with `colors` (each library its own default palette)', () => {
		expect(f.snsScatter.legend?.colors).toEqual(['#1f77b4', '#ff7f0e']);
		expect(f.pxScatter.legend?.colors).toEqual(['#636efa', '#ef553b']);
		expect(compareFigspec(f.pxScatter, f.snsScatter, { colors: true })).toEqual({
			kind: 'colors'
		});
		same(['snsScatter'], 'snsScatter', { colors: true });
	});

	it('matches a line by its points, allows a reference line added, and names other numbers', () => {
		same(['pxLine', 'altLine', 'snsLineRule'], 'snsLine');
		expect(compareFigspec(f.snsLine, f.snsLineRule)).toEqual({
			kind: 'count',
			mark: 'line',
			expected: 2,
			actual: 1
		});
		expect(compareFigspec(f.snsLineHalf, f.snsLine)).toEqual({ kind: 'values', mark: 'line' });
		same(['snsLineHalf'], 'snsLine', { numbers: false });
	});

	it('reads a line on a time axis in ms, from datetimes (plt.plot) or date numbers (seaborn)', () => {
		expect(f.snsDays.x.scale).toBe('time');
		expect(f.snsDays.panels[0].marks[0].points?.[0][0]).toEqual([Date.UTC(2026, 2, 15), 1]);
		same(['snsDays', 'pxDays', 'altDays'], 'mplDays');
	});

	it('matches boxes by group and median (plotly’s quartile rule is its own)', () => {
		same(['pxBox', 'altBox'], 'snsBox');
		expect(compareFigspec(f.snsBoxMass, f.snsBox)).toEqual({ kind: 'values', mark: 'box' });
	});

	it('allows marks the reference doesn’t draw (error bars), unless the goal sets `only`', () => {
		same(['snsMeanBars'], 'snsMean');
		expect(compareFigspec(f.snsMeanBars, f.snsMean, { only: true })).toEqual({
			kind: 'extra',
			extra: ['line']
		});
	});

	it('compares texts only where the goal names them: the same (case and spacing aside), or any', () => {
		same(['snsLine'], 'snsLineTitled');
		same(['pxLineTitled'], 'snsLineTitled', { text: { title: 'same' } });
		expect(compareFigspec(f.snsLine, f.snsLineTitled, { text: { title: 'set' } })).toEqual({
			kind: 'text',
			which: 'title',
			expected: null
		});
		expect(compareFigspec(f.snsLineTitled, f.pxLine, { text: { y: 'same' } })).toBeNull();
		expect(compareFigspec(f.mplCount, f.pxCount, { text: { y: 'same' } })).toEqual({
			kind: 'text',
			which: 'y',
			expected: 'count'
		});
	});

	it('leaves missing values out in seaborn and plotly; Altair draws them as a "null" category', () => {
		same(['pxCountSex'], 'snsCountSex');
		expect(f.altCountSex.x.categories).toEqual(['null', 'F', 'M']);
		expect(compareFigspec(f.altCountSex, f.snsCountSex)).toEqual({
			kind: 'categories',
			axis: 'x',
			expected: ['M', 'F']
		});
	});

	it('matches facet panels by their value, whatever each library writes in the title', () => {
		expect(f.snsFacets.panels.map((p) => p.title).sort()).toEqual([
			'age = adult',
			'age = first-year'
		]);
		expect(f.pxFacets.panels.map((p) => p.title).sort()).toEqual(['age=adult', 'age=first-year']);
		expect(f.altFacets.panels.map((p) => facetValue(p.title)).sort()).toEqual([
			'adult',
			'first-year'
		]);
		same(['pxFacets', 'altFacets', 'altFacetOp'], 'snsFacets');
		expect(compareFigspec(f.snsCountSex, f.snsFacets)).toEqual({
			kind: 'panels',
			expected: f.snsFacets.panels.map((p) => facetValue(p.title)),
			actual: 1
		});
	});

	it('reads the colour bar plotly.js draws for px.imshow (viridis within 3 units of matplotlib’s)', () => {
		expect(f.pxHeat.colorbar?.colors).toHaveLength(5);
		same(['pxHeat'], 'snsHeat', { colors: true });
	});

	it('check: a goal accepts only its libraries; feedback names the closest goal’s first fault', () => {
		const goal = (id: string, solutions: Goal['solutions']): Goal => ({
			id,
			label: { en: id, de: id },
			solutions
		});
		const ages = goal('ages', { altair: '…' });
		const wings = goal('wings', { seaborn: '…', plotly: '…' });
		const expected = { ages: f.snsCount, wings: f.snsBox };
		expect(reachedGoals([ages, wings], [f.snsCount, f.pxBox], expected)).toEqual(['wings']);
		expect(reachedGoals([ages, wings], [f.altCount], expected)).toEqual(['ages']);
		expect(feedback([ages], [f.snsCount], expected)).toMatchObject({
			kind: 'library',
			accepted: ['altair']
		});
		expect(feedback([ages, wings], [f.snsBoxMass], expected)).toMatchObject({
			goal: wings,
			kind: 'values',
			mark: 'box'
		});
		expect(feedback([ages, wings], [], expected)).toEqual({ kind: 'noFigure' });
	});
});

describe('rules on small figspecs', () => {
	const line = (pts: [number, number][]): FigSpec['panels'][number] => ({
		marks: [{ kind: 'line', n: 1, lengths: [pts.length], points: [pts] }]
	});
	const fig = (panels: FigSpec['panels'], notes?: string[]): FigSpec => ({
		library: 'matplotlib',
		x: { label: '', scale: 'linear' },
		y: { label: '', scale: 'linear' },
		panels,
		...(notes && { notes })
	});
	const A = line([
		[1, 1],
		[2, 3]
	]);
	const B = line([
		[1, 30],
		[2, 10]
	]);

	it('notes: "set" wants at least one, "same" every note of the reference (case and spacing aside)', () => {
		expect(compareFigspec(fig([A]), fig([A], ['x']), { text: { notes: 'set' } })).toEqual({
			kind: 'text',
			which: 'notes',
			expected: null
		});
		expect(compareFigspec(fig([A], ['mine']), fig([A]), { text: { notes: 'set' } })).toBeNull();
		const ref = fig([A], ['14 October: 286 birds']);
		expect(
			compareFigspec(fig([A], ['14  october: 286 BIRDS', 'more']), ref, { text: { notes: 'same' } })
		).toBeNull();
		expect(compareFigspec(fig([A], ['other']), ref, { text: { notes: 'same' } })).toEqual({
			kind: 'text',
			which: 'notes',
			expected: '14 October: 286 birds'
		});
	});

	it('untitled panels (subplots) pair up in the order they are drawn', () => {
		expect(compareFigspec(fig([A, B]), fig([A, B]))).toBeNull();
		expect(compareFigspec(fig([B, A]), fig([A, B]))).toMatchObject({ kind: 'values' });
	});
});
