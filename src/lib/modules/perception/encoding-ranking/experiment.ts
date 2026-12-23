// The estimation experiment of the lesson (after Cleveland & McGill, 1984): two nets A and B, B the
// smaller; you guess B as a percentage of A in one encoding at a time, and the error is the distance
// in percentage points. The counts come from the grammar engine, from the same spec the Python panels
// draw.
import type { ChartSpec } from '#lib/gg/spec.ts';
import { render } from '#lib/gg/render.ts';

export const ENCODINGS = ['position', 'length', 'angle', 'area', 'colour'] as const;
export type Encoding = (typeof ENCODINGS)[number];

/** Captures per net: the chart every encoding shows (and the Python panels draw). */
export const spec: ChartSpec = {
	table: 'captures',
	mark: 'bar',
	x: { field: 'net_id', type: 'nominal' },
	y: { aggregate: 'count', type: 'quantitative' },
	title: 'Captures per net'
};

export interface NetCount {
	net: string;
	n: number;
}

export const counts: NetCount[] = render(spec).panels[0].bars.map((b) => ({
	net: b.x as string,
	n: b.y1
}));

export type Pair = [a: number, b: number];

/** B as a percentage of A, rounded to one decimal. */
export function share([a, b]: Pair): number {
	return Math.round((counts[b].n / counts[a].n) * 1000) / 10;
}

/**
 * Pairs worth asking about: B smaller than A, and B between 15 % and 90 % of A (equal-looking or
 * tiny shares make the comparison a coin toss in every encoding).
 */
export const PAIRS: Pair[] = counts.flatMap((ca, a) =>
	counts.flatMap((cb, b) => {
		const s = cb.n / ca.n;
		return s >= 0.15 && s <= 0.9 ? [[a, b] as Pair] : [];
	})
);

/** The first pair, before any random one: N01 and N08 (B is 55 % of A). */
export const FIRST: Pair = [
	counts.findIndex((c) => c.net === 'N01'),
	counts.findIndex((c) => c.net === 'N08')
];

export interface Trial {
	encoding: Encoding;
	error: number;
}

/** Mean absolute error per encoding (percentage points), best first; encodings without a trial left out. */
export function ranking(trials: Trial[]): { encoding: Encoding; tries: number; error: number }[] {
	return ENCODINGS.flatMap((encoding) => {
		const errs = trials.filter((t) => t.encoding === encoding).map((t) => t.error);
		return errs.length
			? [{ encoding, tries: errs.length, error: errs.reduce((s, e) => s + e, 0) / errs.length }]
			: [];
	}).sort((p, q) => p.error - q.error);
}
