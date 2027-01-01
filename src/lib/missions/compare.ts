// Comparing a figure your code draws with a goal's reference figure, through their figspecs
// (python/figspec.ts), never their pixels. The rules are library-neutral, so a chart from any of the
// four libraries can reach a goal; where libraries disagree by design they compare only what all agree on.
//  1. Facet panels: the same facet values ("age = adult", "age=adult" and "adult" agree), in any order;
//     panels with the same value (untitled subplots) pair up in the order they are drawn.
//     Polar or not: the same coordinates.
//  2. Axes: the same scale on x and on y (band, linear, log, time). A band axis has the same
//     categories; their order counts only for a goal with `order`.
//  3. Marks, per panel: every kind the reference draws is there. Kinds it doesn't draw (seaborn's
//     error bars, a confidence band, labels you add) are allowed, unless the goal sets `only`.
//  4. Numbers, per kind, to 1e-6 relative (Vega sums in floats), unless the goal sets `numbers: false`
//     (then only the kinds, how many points and at least as many lines):
//     - points: as many;
//     - lines: each reference line is one of yours, its points compared as a set (the order a
//       library walks them in doesn't count); extra lines (a reference line you add) are allowed;
//     - bars on categories: the same bars (category, base, top), in any order; zero-height bars
//       don't count (matplotlib draws them, the others leave them out);
//     - histograms (bars on bins): the same number of values counted (or, for densities, the same
//       area), because each library picks its own bins (seaborn 'auto', Altair ten nice steps,
//       plotly.js its own rule in the browser); with `bins` the same bins and heights;
//     - boxes: the same groups and medians (the quartile and whisker rules differ by library);
//     - heatmap cells: the same cells and values; pie wedges: the same shares.
//  5. Legend: where the reference has one, yours has the same entries (any order); a legend the
//     reference lacks is fine. A colour bar where the reference has one. Colours (entry by entry,
//     the colour bar's to 3 units per channel) only for a goal with `colors`.
//  6. Text (title, axis titles, legend title, notes) only where the goal names it: 'same' is the
//     reference's text (case and spacing aside), 'set' any text at all. Notes (annotations on the
//     chart, figspec `notes`): 'set' at least one, 'same' every note of the reference among yours.
// Missing values: seaborn, matplotlib and plotly.js leave them out of a category axis, Vega-Lite
// draws them as a "null" category; a mission that accepts Altair drops them in its setup.
// The first rule that fails is the mismatch (`Mismatch`), so feedback can name it.
import type { FigAxis, FigMark, FigPanel, FigSpec, MarkKind } from '#lib/python/figspec.ts';
import type { Goal } from './types.ts';

export type CompareOptions = Pick<Goal, 'order' | 'bins' | 'only' | 'numbers' | 'colors' | 'text'>;

export type Axis = 'x' | 'y';
export type TextKey = 'title' | 'x' | 'y' | 'legend' | 'notes';

export type Mismatch =
	| { kind: 'panels'; expected: string[]; actual: number }
	| { kind: 'coord'; polar: boolean }
	| { kind: 'scale'; axis: Axis; expected: FigAxis['scale']; actual: FigAxis['scale'] }
	| { kind: 'categories'; axis: Axis; expected: string[] }
	| { kind: 'marks'; missing: MarkKind[] }
	| { kind: 'extra'; extra: MarkKind[] }
	| { kind: 'count'; mark: MarkKind; expected: number; actual: number }
	| { kind: 'values'; mark: MarkKind }
	| { kind: 'legend'; entries: string[] }
	| { kind: 'colorbar' }
	| { kind: 'order'; axis: Axis }
	| { kind: 'colors' }
	| { kind: 'text'; which: TextKey; expected: string | null };

const REL = 1e-6;
const near = (a: number, b: number) =>
	Math.abs(a - b) <= REL * Math.max(1, Math.abs(a), Math.abs(b));
const allNear = (a: number[], b: number[]) =>
	a.length === b.length && a.every((v, i) => near(v, b[i]));

/** "age = adult", "age=adult" or "adult" → "adult". */
export const facetValue = (t: string | undefined) => (t ?? '').split('=').at(-1)!.trim();

const sameSet = (a: string[], b: string[]) =>
	a.length === b.length && [...a].sort().every((v, i) => v === [...b].sort()[i]);

/** Pairs each expected item with an unused actual one that `same` accepts; false if one is left over. */
function matchAll<T>(actual: T[], expected: T[], same: (a: T, e: T) => boolean): boolean {
	const used = new Set<number>();
	return expected.every((e) => {
		const i = actual.findIndex((a, j) => !used.has(j) && same(a, e));
		if (i < 0) return false;
		used.add(i);
		return true;
	});
}

type Bar = NonNullable<FigMark['bars']>[number];
const binned = (bars: Bar[]) => bars.length > 0 && Array.isArray(bars[0][0]);
const height = (b: Bar) => b[2] - b[1];
const width = (b: Bar) => (Array.isArray(b[0]) ? b[0][1] - b[0][0] : 1);

function sameBar(a: Bar, e: Bar): boolean {
	if (Array.isArray(e[0]) !== Array.isArray(a[0])) return false;
	const key = Array.isArray(e[0])
		? allNear(a[0] as [number, number], e[0])
		: String(a[0]) === String(e[0]);
	return key && near(a[1], e[1]) && near(a[2], e[2]);
}

/** A histogram's values counted: its bars' heights, or what a plotly histogram leaves to plotly.js. */
const counted = (m: FigMark) => (m.binned ?? 0) + (m.bars ?? []).reduce((s, b) => s + height(b), 0);
const area = (m: FigMark) => (m.bars ?? []).reduce((s, b) => s + height(b) * width(b), 0);

function sortedPoints(points: [number, number][]): [number, number][] {
	return [...points].sort((p, q) => p[0] - q[0] || p[1] - q[1]);
}
function sameLine(a: [number, number][], e: [number, number][]): boolean {
	if (a.length !== e.length) return false;
	const as = sortedPoints(a);
	return sortedPoints(e).every((p, i) => near(p[0], as[i][0]) && near(p[1], as[i][1]));
}

/** The numbers of one kind of mark, reference `e` against yours `a`. */
function compareMark(a: FigMark, e: FigMark, o: CompareOptions): Mismatch | null {
	const count = (expected: number, actual: number): Mismatch => ({
		kind: 'count',
		mark: e.kind,
		expected,
		actual
	});
	if (o.numbers === false) {
		if (e.kind === 'point' && a.n !== e.n) return count(e.n ?? 0, a.n ?? 0);
		if (e.kind === 'line' && (a.n ?? 0) < (e.n ?? 0)) return count(e.n ?? 0, a.n ?? 0);
		return null;
	}
	const values: Mismatch = { kind: 'values', mark: e.kind };
	switch (e.kind) {
		case 'point':
			return a.n === e.n ? null : count(e.n ?? 0, a.n ?? 0);
		case 'line': {
			const ep = e.points;
			const ap = a.points;
			if ((a.n ?? 0) < (e.n ?? 0)) return count(e.n ?? 0, a.n ?? 0);
			if (!ep || !ap) {
				const ok = matchAll(a.lengths ?? [], e.lengths ?? [], (x, y) => x === y);
				return ok ? null : values;
			}
			return matchAll(ap, ep, sameLine) ? null : values;
		}
		case 'bar': {
			const eb = (e.bars ?? []).filter((b) => height(b) !== 0);
			const ab = (a.bars ?? []).filter((b) => height(b) !== 0);
			const histogram = binned(eb) || (e.binned ?? 0) > 0;
			if (histogram && !o.bins) {
				if (near(counted(a), counted(e))) return null;
				return eb.length && ab.length && near(area(a), area(e)) ? null : values;
			}
			if (ab.length !== eb.length) return count(eb.length, ab.length);
			return matchAll(ab, eb, sameBar) ? null : values;
		}
		case 'box': {
			const eb = e.boxes ?? [];
			const ab = a.boxes ?? [];
			if (ab.length !== eb.length) return count(eb.length, ab.length);
			const ok = matchAll(ab, eb, (x, y) => x[0] === y[0] && near(x[2], y[2]));
			return ok ? null : values;
		}
		case 'rect': {
			const ec = e.cells ?? [];
			const ac = a.cells ?? [];
			if (ac.length !== ec.length) return count(ec.length, ac.length);
			const ok = matchAll(ac, ec, (x, y) => x[0] === y[0] && x[1] === y[1] && near(x[2], y[2]));
			return ok ? null : values;
		}
		case 'arc': {
			const es = [...(e.shares ?? [])].sort((p, q) => p - q);
			const as = [...(a.shares ?? [])].sort((p, q) => p - q);
			if (as.length !== es.length) return count(es.length, as.length);
			return allNear(as, es) ? null : values;
		}
		default:
			return null; // areas and text: being there is enough
	}
}

function comparePanel(a: FigPanel, e: FigPanel, o: CompareOptions): Mismatch | null {
	const ak = new Set(a.marks.map((m) => m.kind));
	const ek = new Set(e.marks.map((m) => m.kind));
	const missing = [...ek].filter((k) => !ak.has(k));
	if (missing.length) return { kind: 'marks', missing };
	if (o.only) {
		const extra = [...ak].filter((k) => !ek.has(k));
		if (extra.length) return { kind: 'extra', extra };
	}
	for (const em of e.marks) {
		// A kind drawn in several calls (two scatter calls) counts as one mark of all of them.
		const am = mergeKind(a.marks, em.kind);
		const m = compareMark(am, mergeKind(e.marks, em.kind), o);
		if (m) return m;
	}
	return null;
}

function mergeKind(marks: FigMark[], kind: MarkKind): FigMark {
	const of = marks.filter((m) => m.kind === kind);
	if (of.length === 1) return of[0];
	const cat = <T>(f: (m: FigMark) => T[] | undefined) => {
		const all = of.flatMap((m) => f(m) ?? []);
		return of.some((m) => f(m)) ? all : undefined;
	};
	const binnedSum = of.reduce((s, m) => s + (m.binned ?? 0), 0);
	return {
		kind,
		n: of.reduce((s, m) => s + (m.n ?? 0), 0),
		bars: cat((m) => m.bars),
		lengths: cat((m) => m.lengths),
		points: cat((m) => m.points),
		boxes: cat((m) => m.boxes),
		cells: cat((m) => m.cells),
		shares: cat((m) => m.shares),
		binned: binnedSum || undefined
	};
}

const norm = (s: string | undefined) => (s ?? '').trim().replace(/\s+/g, ' ').toLowerCase();

function textOf(fs: FigSpec, which: TextKey): string | undefined {
	if (which === 'title') return fs.title;
	if (which === 'legend') return fs.legend?.title;
	if (which === 'notes') return fs.notes?.join('\n');
	return fs[which].label;
}

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const closeColor = (a: string | null | undefined, b: string | null | undefined, tol: number) => {
	if (!a || !b) return a === b;
	const x = channels(a.toLowerCase());
	const y = channels(b.toLowerCase());
	return x.every((v, i) => Math.abs(v - y[i]) <= tol);
};

/** null if `actual` matches the reference `expected`, otherwise the first rule it breaks. */
export function compareFigspec(
	actual: FigSpec,
	expected: FigSpec,
	o: CompareOptions = {}
): Mismatch | null {
	// 1. Panels and coordinates.
	const ev = expected.panels.map((p) => facetValue(p.title));
	const av = actual.panels.map((p) => facetValue(p.title));
	if (!sameSet(av, ev)) return { kind: 'panels', expected: ev, actual: av.length };
	const polar = expected.coord?.kind === 'polar';
	if ((actual.coord?.kind === 'polar') !== polar) return { kind: 'coord', polar };

	// 2. Axes: scales, then categories (their order further down: it's the smaller fault).
	for (const axis of ['x', 'y'] as const) {
		const e = expected[axis];
		const a = actual[axis];
		if (a.scale !== e.scale) return { kind: 'scale', axis, expected: e.scale, actual: a.scale };
		if (e.scale === 'band' && !sameSet(a.categories ?? [], e.categories ?? []))
			return { kind: 'categories', axis, expected: e.categories ?? [] };
	}

	// 3–4. Marks per panel, matched by facet value (panels with the same value, such as untitled
	// subplots, pair up in order).
	const used = new Set<FigPanel>();
	for (const ep of expected.panels) {
		const ap = actual.panels.find(
			(p) => !used.has(p) && facetValue(p.title) === facetValue(ep.title)
		)!;
		used.add(ap);
		const m = comparePanel(ap, ep, o);
		if (m) return m;
	}

	// 5. Legend and colour bar.
	if (expected.legend && !sameSet(actual.legend?.entries ?? [], expected.legend.entries))
		return { kind: 'legend', entries: expected.legend.entries };
	if (expected.colorbar && !actual.colorbar) return { kind: 'colorbar' };

	// The smaller faults: category order, colours, text.
	if (o.order)
		for (const axis of ['x', 'y'] as const) {
			const e = expected[axis].categories;
			const a = actual[axis].categories;
			if (e && a && e.some((c, i) => a[i] !== c)) return { kind: 'order', axis };
		}
	if (o.colors) {
		const el = expected.legend;
		if (el?.colors) {
			const al = actual.legend!;
			const at = (e: string) => al.colors?.[al.entries.indexOf(e)];
			if (!el.entries.every((e, i) => closeColor(at(e), el.colors![i], 0)))
				return { kind: 'colors' };
		}
		const ec = expected.colorbar?.colors;
		if (ec) {
			const ac = actual.colorbar?.colors ?? [];
			if (ac.length !== ec.length || !ec.every((c, i) => closeColor(ac[i], c, 3)))
				return { kind: 'colors' };
		}
	}
	for (const [which, rule] of Object.entries(o.text ?? {}) as [TextKey, 'same' | 'set'][]) {
		if (which === 'notes' && rule === 'same') {
			const mine = (actual.notes ?? []).map((n) => norm(n));
			const missing = (expected.notes ?? []).find((n) => !mine.includes(norm(n)));
			if (missing !== undefined) return { kind: 'text', which, expected: missing };
			continue;
		}
		const a = norm(textOf(actual, which));
		if (rule === 'set' && !a) return { kind: 'text', which, expected: null };
		if (rule === 'same') {
			const e = textOf(expected, which) ?? '';
			if (a !== norm(e)) return { kind: 'text', which, expected: e };
		}
	}
	return null;
}
