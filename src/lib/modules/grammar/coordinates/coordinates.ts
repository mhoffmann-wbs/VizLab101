// The lesson's two choices on the 365 days of 2026's weather, counted by wind direction: the
// coordinate system (Cartesian bars or polar wedges) and the order of the eight directions
// (alphabetical, every library's default, or the compass). coordinates.test.ts crosschecks the four
// charts in .venv and pins the numbers the text gives.
import type { ChartSpec } from '#lib/gg/spec.ts';

export const COORDS = ['cartesian', 'polar'] as const;
export type Coord = (typeof COORDS)[number];
export const ORDERS = ['alphabetical', 'compass'] as const;
export type Order = (typeof ORDERS)[number];

/** The eight wind directions clockwise from north, as the weather table names them. */
export const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
/** The same eight sorted by name: where a nominal axis puts them unless told otherwise. */
export const ALPHABETICAL = [...COMPASS].sort();

/** The lesson starts where every chapter so far did: Cartesian bars in the default order. */
export const START: { coord: Coord; order: Order } = { coord: 'cartesian', order: 'alphabetical' };

export function specOf(coord: Coord, order: Order): ChartSpec {
	return {
		table: 'weather',
		mark: 'bar',
		...(coord === 'polar' ? { coord: 'polar' as const } : {}),
		x: {
			field: 'wind_dir',
			type: 'nominal',
			...(order === 'compass' ? { sort: COMPASS } : {})
		},
		y: { aggregate: 'count', type: 'quantitative' }
	};
}

/** Every chart the lesson draws, by name. */
export const CHARTS: Record<string, ChartSpec> = {
	barsAlphabetical: specOf('cartesian', 'alphabetical'),
	barsCompass: specOf('cartesian', 'compass'),
	roseAlphabetical: specOf('polar', 'alphabetical'),
	roseCompass: specOf('polar', 'compass')
};

/**
 * The pairs of compass neighbours (45° apart in the sky: N–NE, …, NW–N) that sit side by side on the
 * chart. Bars in a row have a first and a last one; round a circle the last one touches the first.
 */
export function neighbours(order: string[], coord: Coord): [string, string][] {
	const pairs: [string, string][] = [];
	const n = order.length;
	const last = coord === 'polar' ? n : n - 1;
	for (let i = 0; i < last; i++) {
		const [a, b] = [order[i], order[(i + 1) % n]];
		const gap = Math.abs(COMPASS.indexOf(a) - COMPASS.indexOf(b));
		if (gap === 1 || gap === COMPASS.length - 1) pairs.push([a, b]);
	}
	return pairs;
}
