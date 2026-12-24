// The visual search of the lesson (after Treisman & Gelade, 1980): one redstart among robins, drawn as
// dots. The redstart differs by colour, by shape, or only by the two together (a conjunction: each
// robin shares one of its features). You say in which quarter of the chart it sits; the time per
// answer, by feature and number of dots, shows which differences pop out and which you search for.
import type { Shape } from '#lib/viz/Points.svelte';

export const FEATURES = ['colour', 'shape', 'both'] as const;
export type Feature = (typeof FEATURES)[number];
export const SET_SIZES = [10, 30, 60] as const;
export type SetSize = (typeof SET_SIZES)[number];
export const QUARTERS = ['top-left', 'top-right', 'bottom-left', 'bottom-right'] as const;
export type Quarter = (typeof QUARTERS)[number];

/** Grid the dots sit on, in cells (each quarter 5 × 3 cells, so 60 dots fill it). */
export const COLS = 10;
export const ROWS = 6;

/** Robins are blue (`--series-1`), the redstart orange (`--series-2`). */
export type Hue = 'robin' | 'redstart';

export interface Dot {
	/** Position in grid units, 0–COLS and 0–ROWS (cell centre plus jitter). */
	x: number;
	y: number;
	hue: Hue;
	shape: Shape;
	target: boolean;
}

export interface Display {
	feature: Feature;
	size: SetSize;
	quarter: Quarter;
	dots: Dot[];
}

/** The quarter of a point in grid units. */
export function quarterOf(x: number, y: number): Quarter {
	const top = y < ROWS / 2;
	const left = x < COLS / 2;
	return top ? (left ? 'top-left' : 'top-right') : left ? 'bottom-left' : 'bottom-right';
}

/** What the robins look like: they share no feature (colour, shape) or one each (both). */
function distractor(feature: Feature, i: number): Pick<Dot, 'hue' | 'shape'> {
	if (feature === 'colour') return { hue: 'robin', shape: 'circle' };
	if (feature === 'shape') return { hue: 'robin', shape: 'circle' };
	// Conjunction: half share the redstart's colour, half its shape.
	return i % 2 === 0 ? { hue: 'redstart', shape: 'circle' } : { hue: 'robin', shape: 'triangle' };
}

/** The redstart: orange in the colour trial, a triangle in the shape trial, both in the conjunction. */
function target(feature: Feature): Pick<Dot, 'hue' | 'shape'> {
	if (feature === 'colour') return { hue: 'redstart', shape: 'circle' };
	if (feature === 'shape') return { hue: 'robin', shape: 'triangle' };
	return { hue: 'redstart', shape: 'triangle' };
}

/**
 * A display of `size` dots on distinct cells, the redstart among them; `random` returns [0, 1) (pass a
 * seeded one in tests). Positions are jittered within their cell, never across a quarter's edge.
 */
export function makeDisplay(feature: Feature, size: SetSize, random = Math.random): Display {
	const cells = Array.from({ length: COLS * ROWS }, (_, i) => i);
	for (let i = cells.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[cells[i], cells[j]] = [cells[j], cells[i]];
	}
	const jitter = () => 0.5 + (random() - 0.5) * 0.5;
	const dots: Dot[] = cells.slice(0, size).map((c, i) => {
		const x = (c % COLS) + jitter();
		const y = Math.floor(c / COLS) + jitter();
		return i === 0
			? { x, y, ...target(feature), target: true }
			: { x, y, ...distractor(feature, i), target: false };
	});
	const t = dots[0];
	// Draw the redstart somewhere in the middle of the list, not always first (on the bottom).
	const k = Math.floor(random() * dots.length);
	[dots[0], dots[k]] = [dots[k], dots[0]];
	return { feature, size, quarter: quarterOf(t.x, t.y), dots };
}

export interface Trial {
	feature: Feature;
	size: SetSize;
	ms: number;
	correct: boolean;
}

/** Median of a non-empty list. */
const median = (xs: number[]) => {
	const s = [...xs].sort((a, b) => a - b);
	const m = (s.length - 1) / 2;
	return (s[Math.floor(m)] + s[Math.ceil(m)]) / 2;
};

export interface Cell {
	/** Correct answers (the timed ones). */
	n: number;
	/** Median time of the correct answers, ms; null without any. */
	ms: number | null;
	wrong: number;
}

/** Per feature and number of dots: the median time of the correct answers, and the wrong ones. */
export function summary(trials: Trial[]): Record<Feature, Record<SetSize, Cell>> {
	const out = {} as Record<Feature, Record<SetSize, Cell>>;
	for (const f of FEATURES) {
		out[f] = {} as Record<SetSize, Cell>;
		for (const s of SET_SIZES) {
			const ts = trials.filter((t) => t.feature === f && t.size === s);
			const ok = ts.filter((t) => t.correct).map((t) => t.ms);
			out[f][s] = { n: ok.length, ms: ok.length ? median(ok) : null, wrong: ts.length - ok.length };
		}
	}
	return out;
}

/**
 * How much longer each extra dot makes the search, ms per dot: the slope between the smallest and the
 * largest number of dots you have timed for a feature (null with fewer than two). Near 0 means the
 * difference pops out; a clear slope means you check the dots one by one.
 */
export function perDot(cells: Record<SetSize, Cell>): number | null {
	const timed = SET_SIZES.filter((s) => cells[s].ms !== null);
	if (timed.length < 2) return null;
	const [a, b] = [timed[0], timed.at(-1)!];
	return (cells[b].ms! - cells[a].ms!) / (b - a);
}
