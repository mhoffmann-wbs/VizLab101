// Place: the 12 nets on the island (x_km, y_km: km east and north of the island's south-west corner)
// with their captures and captures per 100 net-hours, and the 60 recoveries on a map: lon/lat over
// the coastline of land.geojson (Natural Earth 1:110m, scripts/make_land.mjs), each with the species'
// strategy and the month the bird was ringed (its first capture). Three projections: lon and lat as
// x and y (d3's geoEquirectangular), the same with x squeezed by cos 45° (what `ax.set_aspect(1 /
// np.cos(np.radians(45)))` does in matplotlib), and an azimuthal equidistant projection centred on
// the station, in which every distance from Skerryholm is true. place.test.ts pins the numbers.
import {
	geoAzimuthalEquidistant,
	geoCircle,
	geoEquirectangular,
	geoProjection,
	type GeoProjection
} from 'd3';
import { land, skerryholm } from '#lib/data/index.ts';
import { STATION } from '#lib/data/skerryholm.ts';
import { median } from '#lib/viz/stats.ts';

export { land, median, STATION };

const table = (name: string) => skerryholm.find((t) => t.name === name)!;
const col = (name: string, c: string) => table(name).columns.findIndex((k) => k.name === c);

export const HABITATS = ['dune', 'reed', 'garden', 'scrub'] as const;
export type Habitat = (typeof HABITATS)[number];
export const STRATEGIES = ['resident', 'short-distance', 'long-distance'] as const;
export type Strategy = (typeof STRATEGIES)[number];

export interface Net {
	id: string;
	habitat: Habitat;
	x: number;
	y: number;
	captures: number;
	netHours: number;
	/** Captures per 100 net-hours. */
	per100: number;
}

export const NETS: Net[] = (() => {
	const nets = table('nets');
	const caps = table('captures');
	const eff = table('effort');
	const count = new Map<string, number>();
	for (const r of caps.rows) {
		const id = r[col('captures', 'net_id')] as string;
		count.set(id, (count.get(id) ?? 0) + 1);
	}
	const hours = new Map<string, number>();
	for (const r of eff.rows) {
		const id = r[col('effort', 'net_id')] as string;
		hours.set(id, (hours.get(id) ?? 0) + (r[col('effort', 'net_hours')] as number));
	}
	return nets.rows.map((r) => {
		const id = r[col('nets', 'net_id')] as string;
		const captures = count.get(id)!;
		const netHours = hours.get(id)!;
		return {
			id,
			habitat: r[col('nets', 'habitat')] as Habitat,
			x: r[col('nets', 'x_km')] as number,
			y: r[col('nets', 'y_km')] as number,
			captures,
			netHours,
			per100: (100 * captures) / netHours
		};
	});
})();

export interface Recovery {
	ring: string;
	species: string;
	strategy: Strategy;
	/** Month of the first capture (ringing), 1–12. */
	ringedMonth: number;
	lat: number;
	lon: number;
	km: number;
	days: number;
	how: string;
}

export const RECOVERIES: Recovery[] = (() => {
	const caps = table('captures');
	const first = new Map<string, { species: string; month: number }>();
	// captures.csv is in time order: the first row of a ring is its ringing.
	for (const r of caps.rows) {
		const ring = r[col('captures', 'ring')] as string;
		if (!first.has(ring))
			first.set(ring, {
				species: r[col('captures', 'species')] as string,
				month: Number(String(r[col('captures', 'caught_at')]).slice(5, 7))
			});
	}
	const sp = table('species');
	const strategy = new Map(
		sp.rows.map((r) => [r[col('species', 'code')] as string, r[col('species', 'strategy')]])
	);
	const rec = table('recoveries');
	const c = (n: string) => col('recoveries', n);
	return rec.rows.map((r) => {
		const ring = r[c('ring')] as string;
		const f = first.get(ring)!;
		return {
			ring,
			species: f.species,
			strategy: strategy.get(f.species) as Strategy,
			ringedMonth: f.month,
			lat: r[c('lat')] as number,
			lon: r[c('lon')] as number,
			km: r[c('distance_km')] as number,
			days: r[c('days')] as number,
			how: r[c('how')] as string
		};
	});
})();

export const PROJECTIONS = ['lonlat', 'squeezed', 'distance'] as const;
export type Projection = (typeof PROJECTIONS)[number];

const SQUEEZE = Math.cos((45 * Math.PI) / 180);

/** A fresh d3 projection of the kind (not yet fitted to a size). */
export function projection(kind: Projection): GeoProjection {
	if (kind === 'lonlat') return geoEquirectangular();
	if (kind === 'squeezed')
		return geoProjection((lambda: number, phi: number) => [lambda * SQUEEZE, phi]);
	// The near hemisphere only (90°, about 10,000 km): the far side would wrap round the edge.
	return geoAzimuthalEquidistant().rotate([-STATION.lon, -STATION.lat]).clipAngle(90);
}

/** Mean Earth radius in km, as the generator's haversine distance uses. */
export const EARTH_KM = 6371;
export const RINGS_KM = [1000, 2000, 3000, 4000, 5000, 6000];

/** A circle of `km` around the station on the globe (a polygon for d3's geoPath). */
export function ring(km: number) {
	return geoCircle()
		.center([STATION.lon, STATION.lat])
		.radius(((km / EARTH_KM) * 180) / Math.PI)
		.precision(2)();
}

/** What the map is fitted to: the station and every recovery. */
export const EXTENT = {
	type: 'MultiPoint' as const,
	coordinates: [[STATION.lon, STATION.lat], ...RECOVERIES.map((r) => [r.lon, r.lat])]
};
