// Every capture of the year as a dot, wing against mass: 4,499 birds in two clouds. The small birds
// (warblers, chats, finches, tits: wing under 105 mm, under 40 g) are 82 % of them, packed into a
// narrow band; the 790 thrushes spread over a larger area. Opaque dots show area, not count, so the
// thrushes get as much ink as birds 4.7 times as many. Five dots are typing errors (first-look): three
// decimal slips, a 63 g yellow-browed warbler and the swapped willow warbler. The points come from
// the grammar engine (the four-library panel's spec); overplotting.test.ts pins every number here
// against pandas and matplotlib.
import type { ChartSpec } from '#lib/gg/spec.ts';
import { render } from '#lib/gg/render.ts';
import { hexbin } from '#lib/viz/hexbin.ts';

/** The four-library panel: every capture, each dot 10 % ink. */
export const spec: ChartSpec = {
	table: 'captures',
	mark: 'point',
	x: { field: 'wing_mm', type: 'quantitative' },
	y: { field: 'mass_g', type: 'quantitative' },
	opacity: 0.1,
	title: 'Every capture of 2026'
};

export const POINTS: { x: number; y: number }[] = render(spec).panels[0].points.map((p) => ({
	x: p.x as number,
	y: p.y as number
}));

export const isSmall = (p: { x: number; y: number }) => p.x < 105 && p.y < 40;
export const isThrush = (p: { x: number; y: number }) => p.x >= 105;

export const SMALL = POINTS.filter(isSmall);
export const THRUSHES = POINTS.filter(isThrush);
/** The rest: the five typing errors, off both clouds. */
export const ERRORS = POINTS.filter((p) => !isSmall(p) && !isThrush(p));

export const SHARE = SMALL.length / POINTS.length;

/** The box each cloud spans: [wing range, mass range]. */
export function extent(ps: { x: number; y: number }[]) {
	const xs = ps.map((p) => p.x);
	const ys = ps.map((p) => p.y);
	return {
		x: [Math.min(...xs), Math.max(...xs)] as [number, number],
		y: [Math.min(...ys), Math.max(...ys)] as [number, number]
	};
}

/** How many dots of this opacity, stacked, it takes to reach `ink` (95 % by default). */
export const toSaturate = (opacity: number, ink = 0.95) =>
	opacity >= 1 ? 1 : Math.ceil(Math.log(1 - ink) / Math.log(1 - opacity));

/** Hexagons as matplotlib's `hexbin(..., gridsize=g, mincnt=1)` counts them. */
export const hexes = (gridsize: number) => hexbin(POINTS, gridsize, { mincnt: 1 });

/** The lesson's first view: opaque dots; the hexagon grid starts at 30 across, as in the panel. */
export const FIRST_OPACITY = 1;
export const FIRST_GRID = 30;
export const GRIDS = [10, 50] as const;
