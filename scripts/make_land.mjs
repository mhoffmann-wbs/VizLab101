// Writes src/lib/data/land.json: the land of Natural Earth's 1:110m map (public domain, via the
// world-atlas package's land-110m.json, a TopoJSON file), clipped to a box around the recovery map
// (Europe to the Gulf of Guinea, with room so its edges stay off every projection the lesson draws) and rounded to 0.01° (about 1 km), as one GeoJSON FeatureCollection.
// Run it again only if the box changes:  node scripts/make_land.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { geoArea } from 'd3';
import { feature } from 'topojson-client';

/** [west, south, east, north] in degrees. */
const BOX = [-75, -35, 90, 85];

const topo = JSON.parse(readFileSync('node_modules/world-atlas/land-110m.json', 'utf8'));
const land = feature(topo, topo.objects.land);

/**
 * A ring that crosses the antimeridian jumps from 180° to −180° (Afro-Eurasia at the Bering Strait). In
 * plain lon/lat that jump is a line across the whole map, so shift longitudes by 360° until no step is
 * longer than 180°: the far end then lies outside the box and the clip cuts it off.
 */
function unwrap(ring) {
	const out = [ring[0]];
	for (let i = 1; i < ring.length; i++) {
		let lon = ring[i][0];
		while (lon - out[i - 1][0] > 180) lon -= 360;
		while (lon - out[i - 1][0] < -180) lon += 360;
		out.push([lon, ring[i][1]]);
	}
	// Then move the whole ring by whole turns so that most of it lies in −180°…180° again.
	const lons = out.map((p) => p[0]).sort((a, b) => a - b);
	const turns = Math.round(lons[lons.length >> 1] / 360);
	return out.map(([lon, lat]) => [lon - 360 * turns, lat]);
}

/** Sutherland–Hodgman: a ring clipped to the box, in plain lon/lat (fine for a box this size). */
function clip(ring) {
	const edges = [
		[(p) => p[0] >= BOX[0], (a, b) => cut(a, b, 0, BOX[0])],
		[(p) => p[0] <= BOX[2], (a, b) => cut(a, b, 0, BOX[2])],
		[(p) => p[1] >= BOX[1], (a, b) => cut(a, b, 1, BOX[1])],
		[(p) => p[1] <= BOX[3], (a, b) => cut(a, b, 1, BOX[3])]
	];
	let out = ring.slice(0, -1);
	for (const [inside, at] of edges) {
		const input = out;
		out = [];
		for (let i = 0; i < input.length; i++) {
			const [p, q] = [input[i], input[(i + 1) % input.length]];
			if (inside(q)) {
				if (!inside(p)) out.push(at(p, q));
				out.push(q);
			} else if (inside(p)) out.push(at(p, q));
		}
		if (out.length === 0) return null;
	}
	return out;
}
function cut(a, b, axis, v) {
	const t = (v - a[axis]) / (b[axis] - a[axis]);
	return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
}

const round = (p) => [Math.round(p[0] * 100) / 100, Math.round(p[1] * 100) / 100];
const polygons = [];
for (const f of land.features)
	for (const poly of f.geometry.type === 'Polygon'
		? [f.geometry.coordinates]
		: f.geometry.coordinates) {
		const rings = poly
			.map((r) => clip(unwrap(r)))
			.map(
				(r) =>
					r &&
					r.map(round).filter((p, i, a) => i === 0 || p[0] !== a[i - 1][0] || p[1] !== a[i - 1][1])
			)
			.map((r) => (r && r.length >= 3 ? [...r, r[0]] : null));
		// The outer ring first; a hole (a lake or an inland sea) only with its outer ring.
		if (!rings[0]) continue;
		// d3-geo reads a ring's winding: clockwise is the land inside it. Clipping can leave a small piece
		// the other way round, which d3 would read as the whole globe outside it: turn such a ring back.
		if (geoArea({ type: 'Polygon', coordinates: [rings[0]] }) > 2 * Math.PI) rings[0].reverse();
		polygons.push(rings.filter(Boolean));
	}

const out = {
	type: 'FeatureCollection',
	features: [
		{
			type: 'Feature',
			properties: {
				source: 'Natural Earth 1:110m land (public domain), via world-atlas 2.0.2',
				box: BOX
			},
			geometry: { type: 'MultiPolygon', coordinates: polygons }
		}
	]
};
writeFileSync('src/lib/data/land.json', JSON.stringify(out) + '\n');
console.log(`${polygons.length} polygons, ${polygons.flat(2).length} points`);
