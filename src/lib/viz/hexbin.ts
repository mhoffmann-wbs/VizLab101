// Hexagonal binning as matplotlib's `Axes.hexbin` does it (count per hexagon, linear scales, no
// extent): `gridsize` hexagons across x, int(gridsize / √3) up y, on two interleaved lattices; each
// point goes to the nearer lattice centre (distance with y scaled by √3), ties to the second lattice.
// NumPy's `round` rounds halves to even, and so does `roundHalfEven`. Hexagons are regular in data
// units only when the axes are scaled to match, as in matplotlib. Pinned against matplotlib's
// `get_offsets()` / `get_array()` in perception/overplotting's test.

export interface Hex {
	/** Centre, in data units. */
	x: number;
	y: number;
	count: number;
}

export interface HexGrid {
	hexes: Hex[];
	/** Width of one hexagon (x units) and the lattice step up y (y units). */
	sx: number;
	sy: number;
	/** The six vertices of a hexagon around its centre, in data units (matplotlib's polygon). */
	polygon: [number, number][];
}

/** NumPy's round: halves to the even neighbour. */
export function roundHalfEven(v: number): number {
	const f = Math.floor(v);
	const d = v - f;
	if (d < 0.5) return f;
	if (d > 0.5) return f + 1;
	return f % 2 === 0 ? f : f + 1;
}

/** matplotlib's `nonsingular(lo, hi, expander=0.1)` for a range of zero width. */
function nonsingular(lo: number, hi: number): [number, number] {
	if (hi - lo > 1e-15 * Math.max(Math.abs(lo), Math.abs(hi), 1)) return [lo, hi];
	if (lo === 0 && hi === 0) return [-0.1, 0.1];
	return [lo - 0.1 * Math.abs(lo), hi + 0.1 * Math.abs(hi)];
}

/**
 * Counts per hexagon. `mincnt` as in matplotlib: without it every hexagon of the grid is returned,
 * empty ones with count 0 (matplotlib draws them in the colormap's lowest colour); with `mincnt: 1`
 * only those holding a point.
 */
export function hexbin(
	points: { x: number; y: number }[],
	gridsize = 100,
	opts: { mincnt?: number } = {}
): HexGrid {
	const nx = gridsize;
	const ny = Math.trunc(nx / Math.sqrt(3));
	const xs = points.map((p) => p.x);
	const ys = points.map((p) => p.y);
	let [xmin, xmax] = points.length
		? nonsingular(Math.min(...xs), Math.max(...xs))
		: ([0, 1] as [number, number]);
	const [ymin, ymax] = points.length
		? nonsingular(Math.min(...ys), Math.max(...ys))
		: ([0, 1] as [number, number]);
	const nx1 = nx + 1;
	const ny1 = ny + 1;
	const padding = 1e-9 * (xmax - xmin);
	xmin -= padding;
	xmax += padding;
	const sx = (xmax - xmin) / nx;
	const sy = (ymax - ymin) / ny;

	const counts1 = new Array<number>(nx1 * ny1).fill(0);
	const counts2 = new Array<number>(nx * ny).fill(0);
	for (const p of points) {
		const ix = (p.x - xmin) / sx;
		const iy = (p.y - ymin) / sy;
		const ix1 = roundHalfEven(ix);
		const iy1 = roundHalfEven(iy);
		const ix2 = Math.floor(ix);
		const iy2 = Math.floor(iy);
		const d1 = (ix - ix1) ** 2 + 3 * (iy - iy1) ** 2;
		const d2 = (ix - ix2 - 0.5) ** 2 + 3 * (iy - iy2 - 0.5) ** 2;
		if (d1 < d2) {
			if (ix1 >= 0 && ix1 < nx1 && iy1 >= 0 && iy1 < ny1) counts1[ix1 * ny1 + iy1]++;
		} else if (ix2 >= 0 && ix2 < nx && iy2 >= 0 && iy2 < ny) counts2[ix2 * ny + iy2]++;
	}

	const hexes: Hex[] = [];
	const keep = (c: number) => opts.mincnt === undefined || c >= opts.mincnt;
	for (let i = 0; i < nx1; i++)
		for (let j = 0; j < ny1; j++) {
			const count = counts1[i * ny1 + j];
			if (keep(count)) hexes.push({ x: xmin + i * sx, y: ymin + j * sy, count });
		}
	for (let i = 0; i < nx; i++)
		for (let j = 0; j < ny; j++) {
			const count = counts2[i * ny + j];
			if (keep(count)) hexes.push({ x: xmin + (i + 0.5) * sx, y: ymin + (j + 0.5) * sy, count });
		}
	const polygon = (
		[
			[0.5, -0.5],
			[0.5, 0.5],
			[0, 1],
			[-0.5, 0.5],
			[-0.5, -0.5],
			[0, -1]
		] as const
	).map(([a, b]) => [a * sx, (b * sy) / 3] as [number, number]);
	return { hexes, sx, sy, polygon };
}
