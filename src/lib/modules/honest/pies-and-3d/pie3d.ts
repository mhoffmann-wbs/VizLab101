// Captures per habitat (garden 2,051, scrub 1,060, reed 994, dune 394 of 4,499) as a pie seen from above
// and as a 3D pie: the same disc tilted away from you (elevation e, 90° = straight from above) with a rim
// of thickness d × radius. The wedges run clockwise from `rotation` (a compass angle: 0 = 12 o'clock), in
// value_counts order, as plotly and Altair start.
//
// What the tilt does to what you see, in closed form (the projection is linear, x = sin φ, y = −sin e cos φ):
// - every top face shrinks by the same factor sin e, so the top faces alone keep the shares;
// - the angles don't: the angle a wedge spans on screen grows at the front and the back (φ near 180° and
//   0°) and shrinks at the sides (φ near 90° and 270°);
// - the rim shows only at the front (φ from 90° to 270°), so a wedge in front gets extra ink: its wall,
//   sin p − sin q wide (the front part of its arc, p to q) and d cos e tall.
// pies-and-3d.test.ts pins the counts against pandas and the geometry's properties.
import { column } from '#lib/data/index.ts';

export const HABITATS = ['garden', 'scrub', 'reed', 'dune'] as const;
export type Habitat = (typeof HABITATS)[number];

export const COUNTS: Record<Habitat, number> = (() => {
	const nets = column('nets', 'net_id') as string[];
	const habitat = column('nets', 'habitat') as Habitat[];
	const of = new Map(nets.map((n, i) => [n, habitat[i]]));
	const out = { garden: 0, scrub: 0, reed: 0, dune: 0 };
	for (const n of column('captures', 'net_id') as string[]) out[of.get(n)!] += 1;
	return out;
})();

export const TOTAL = HABITATS.reduce((a, h) => a + COUNTS[h], 0);
export const SHARE = Object.fromEntries(HABITATS.map((h) => [h, COUNTS[h] / TOTAL])) as Record<
	Habitat,
	number
>;

export interface View {
	/** Elevation in degrees: 90 looks straight down (a flat pie), lower tilts the disc away. */
	elevation: number;
	/** Rim height as a fraction of the radius (0 for a flat pie). */
	depth: number;
	/** Compass angle of the first wedge's start, degrees clockwise from 12 o'clock. */
	rotation: number;
}

export const FLAT: View = { elevation: 90, depth: 0, rotation: 0 };
/** A spreadsheet's default 3D pie, roughly: tilted to 30°, a rim a quarter of the radius. */
export const TILTED = { elevation: 30, depth: 0.25 };

const RAD = Math.PI / 180;

export interface Wedge {
	habitat: Habitat;
	/** Compass angles in degrees, start < end (end may pass 360). */
	start: number;
	end: number;
	/** Its part of the total on screen: of the angles as drawn, and of the ink (top face + rim). */
	angleShare: number;
	inkShare: number;
	/** Screen area of its top face and its rim, radius 1. */
	top: number;
	wall: number;
	/** The front part of its arc that shows a rim, as compass intervals. */
	rims: [number, number][];
}

/** Screen angle (radians, from the centre) of the rim point at compass angle φ. */
const screenAngle = (phi: number, e: number) =>
	Math.atan2(-Math.sin(e * RAD) * Math.cos(phi * RAD), Math.sin(phi * RAD));

/** The parts of [a, b] (degrees, any winding) that lie in the front half, 90°–270° mod 360. */
function frontParts(a: number, b: number): [number, number][] {
	const out: [number, number][] = [];
	for (let k = Math.floor((a - 270) / 360); 360 * k + 90 < b; k++) {
		const lo = Math.max(a, 360 * k + 90);
		const hi = Math.min(b, 360 * k + 270);
		if (hi > lo) out.push([lo, hi]);
	}
	return out;
}

export function wedges(view: View): Wedge[] {
	const e = view.elevation;
	const sinE = Math.sin(e * RAD);
	const wallH = view.depth * Math.cos(e * RAD);
	let at = view.rotation;
	const raw = HABITATS.map((habitat) => {
		const start = at;
		const end = at + 360 * SHARE[habitat];
		at = end;
		let span = screenAngle(end, e) - screenAngle(start, e);
		// the projection keeps the direction (clockwise on screen): the span is the positive turn
		while (span < 0) span += 2 * Math.PI;
		if (end - start >= 360 - 1e-9) span = 2 * Math.PI;
		const rims = frontParts(start, end);
		const top = (sinE * (end - start) * RAD) / 2;
		const wall = rims.reduce((a, [p, q]) => a + wallH * (Math.sin(p * RAD) - Math.sin(q * RAD)), 0);
		return { habitat, start, end, span, top, wall, rims };
	});
	const spans = raw.reduce((a, w) => a + w.span, 0);
	const ink = raw.reduce((a, w) => a + w.top + w.wall, 0);
	return raw.map(({ span, ...w }) => ({
		...w,
		angleShare: span / spans,
		inkShare: (w.top + w.wall) / ink
	}));
}

/** Screen point (radius 1, y down) of the rim at compass angle φ, lifted by `dy` (the wall's foot). */
export function rimPoint(phi: number, e: number, dy = 0): [number, number] {
	return [Math.sin(phi * RAD), -Math.sin(e * RAD) * Math.cos(phi * RAD) + dy];
}
