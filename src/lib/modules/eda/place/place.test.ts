// Pins every number the lesson and content.{en,de}.md state: the nets and their effort, the
// recoveries by strategy and by the season of ringing, the rings in each projection, the coastline,
// and the notebook page and its TryThis changes in .venv.
import { describe, expect, it } from 'vitest';
import { geoContains, geoPath } from 'd3';
import { hasVenvPython, runFigures, runSnippet } from '#lib/python/testing.ts';
import { skerryholm } from '#lib/data/index.ts';
import examples from './examples.ts';
import {
	NETS,
	PROJECTIONS,
	RECOVERIES,
	STATION,
	land,
	median,
	projection,
	ring,
	type Projection
} from './place.ts';

const r1 = (v: number) => Math.round(v * 10) / 10;

/** Initial great-circle bearing from the station, 0° = north, clockwise. */
function bearing(lat: number, lon: number): number {
	const [f1, f2] = [STATION.lat, lat].map((d) => (d * Math.PI) / 180);
	const dl = ((lon - STATION.lon) * Math.PI) / 180;
	const y = Math.sin(dl) * Math.cos(f2);
	const x = Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl);
	return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

describe('the island', () => {
	it('N01 most captures (851), N08 most per 100 net-hours (61.5 vs 36.8); dune nets 10.6–13.3, the lowest', () => {
		const by = (k: 'captures' | 'per100') => [...NETS].sort((a, b) => b[k] - a[k]);
		expect(by('captures')[0]).toMatchObject({ id: 'N01', habitat: 'garden', captures: 851 });
		expect(by('per100')[0]).toMatchObject({ id: 'N08', habitat: 'reed' });
		expect(r1(by('per100')[0].per100)).toBe(61.5);
		expect(r1(NETS.find((n) => n.id === 'N01')!.per100)).toBe(36.8);
		const dune = NETS.filter((n) => n.habitat === 'dune');
		expect(dune.map((n) => r1(n.per100)).sort()).toEqual([10.6, 11.2, 13.3]);
		expect(
			by('per100')
				.slice(-3)
				.every((n) => n.habitat === 'dune')
		).toBe(true);
		expect(
			by('captures')
				.slice(-3)
				.every((n) => n.habitat === 'dune')
		).toBe(true);
		// The dunes are the west side.
		expect(Math.max(...dune.map((n) => n.x))).toBeLessThan(
			Math.min(...NETS.filter((n) => n.habitat !== 'dune').map((n) => n.x))
		);
	});

	it('N01 is open on every ringing day (240), the reed nets on 165', () => {
		const effort = skerryholm.find((t) => t.name === 'effort')!;
		const days = (id: string) => effort.rows.filter((r) => r[1] === id).length;
		expect(new Set(effort.rows.map((r) => r[0])).size).toBe(240);
		expect(days('N01')).toBe(240);
		for (const id of NETS.filter((n) => n.habitat === 'reed').map((n) => n.id))
			expect(days(id)).toBe(165);
	});
});

describe('the recoveries', () => {
	it('60 finds; residents 10, all within 2 km; medians 2,295 / 618 km, farthest 5,750 / 2,310 km', () => {
		expect(RECOVERIES).toHaveLength(60);
		const of = (st: string) => RECOVERIES.filter((r) => r.strategy === st);
		expect(of('resident')).toHaveLength(10);
		expect(Math.max(...of('resident').map((r) => r.km))).toBeLessThanOrEqual(2);
		expect(new Set(of('resident').map((r) => r.species))).toEqual(
			new Set(['WREN', 'DUNNO', 'GRETI', 'BLUTI'])
		);
		const ld = of('long-distance').map((r) => r.km);
		const sd = of('short-distance').map((r) => r.km);
		expect([ld.length, sd.length]).toEqual([17, 33]);
		expect([median(ld), Math.max(...ld)]).toEqual([2295, 5750]);
		expect([median(sd), Math.max(...sd)]).toEqual([618, 2310]);
		// Three at about 5,750 km, on the Gulf of Guinea (about 5.5° N).
		const guinea = of('long-distance').filter((r) => r.km > 5700);
		expect(guinea).toHaveLength(3);
		for (const r of guinea) expect(r.lat).toBeCloseTo(5.55, 1);
		// The farthest short-distance migrant in southern Spain (about 37° N, 6° W).
		const far = of('short-distance').find((r) => r.km === 2310)!;
		expect([Math.round(far.lat), Math.round(far.lon)]).toEqual([37, -6]);
	});

	it('the long tail: mean 1,177 km, median 559 km', () => {
		const km = RECOVERIES.map((r) => r.km);
		expect(Math.round(km.reduce((a, b) => a + b, 0) / km.length)).toBe(1177);
		expect(Math.round(median(km))).toBe(559);
	});

	it('ringed in spring (March–May, 16): between NNE and ESE; ringed from July on (34): between south and north-west', () => {
		const migrants = RECOVERIES.filter((r) => r.strategy !== 'resident');
		const spring = migrants.filter((r) => r.ringedMonth <= 6);
		const autumn = migrants.filter((r) => r.ringedMonth >= 7);
		expect([spring.length, autumn.length]).toEqual([16, 34]);
		expect(new Set(spring.map((r) => r.ringedMonth))).toEqual(new Set([3, 4, 5]));
		expect(Math.min(...autumn.map((r) => r.ringedMonth))).toBe(7);
		// NNE is 22.5°, ESE 112.5°; south 180°, north-west 315°.
		for (const r of spring) {
			const b = bearing(r.lat, r.lon);
			expect(b).toBeGreaterThan(11.25);
			expect(b).toBeLessThan(123.75);
		}
		for (const r of autumn) {
			const b = bearing(r.lat, r.lon);
			expect(b).toBeGreaterThan(180);
			expect(b).toBeLessThan(315);
		}
	});

	it('one degree of longitude: about 60 km at 57° N, 111 km at 5° N', () => {
		const km = (lat: number) => ((6371 * Math.PI) / 180) * Math.cos((lat * Math.PI) / 180);
		expect(Math.round(km(57))).toBe(61);
		expect(Math.round(km(STATION.lat))).toBe(60);
		expect(Math.round(km(5))).toBe(111);
	});
});

describe('the projections', () => {
	const ratio = (kind: Projection, km: number) => {
		const [[x0, y0], [x1, y1]] = geoPath(projection(kind).scale(100).translate([0, 0])).bounds(
			ring(km)
		);
		return (x1 - x0) / (y1 - y0);
	};

	it('the 1,000 km ring: 1.86 times as wide as tall in lon/lat, 1.32 squeezed by cos 45°, a circle in the azimuthal one', () => {
		expect(ratio('lonlat', 1000)).toBeCloseTo(1.86, 2);
		expect(ratio('squeezed', 1000)).toBeCloseTo(1.32, 2);
		expect(ratio('distance', 1000)).toBeCloseTo(1, 3);
		// About 1 / cos 57°, the station's latitude.
		expect(ratio('lonlat', 1000)).toBeCloseTo(1 / Math.cos((STATION.lat * Math.PI) / 180), 1);
	});

	it('azimuthal equidistant: every ring is a circle of radius proportional to its km', () => {
		const p = projection('distance').scale(100).translate([0, 0]);
		const [cx, cy] = p([STATION.lon, STATION.lat])!;
		for (const km of [1000, 3000, 6000])
			for (const pt of ring(km).coordinates[0].filter((_, i) => i % 7 === 0)) {
				const [x, y] = p(pt as [number, number])!;
				expect(Math.hypot(x - cx, y - cy)).toBeCloseTo((km / 6371) * 100, 1);
			}
		for (const k of PROJECTIONS) expect(projection(k)).toBeTypeOf('function');
		// From 4,000 km on, the rings reach over the North Pole.
		expect(geoContains(ring(3000), [0, 90])).toBe(false);
		expect(geoContains(ring(4000), [0, 90])).toBe(true);
	});
});

describe('the coastline', () => {
	it('land.geojson: Europe and Africa on land, the North Sea and the Atlantic not; every ring oriented as land', () => {
		const on = (lon: number, lat: number) => geoContains(land as never, [lon, lat]);
		expect(on(10, 50)).toBe(true); // Germany
		expect(on(-1, 7)).toBe(true); // Ghana
		expect(on(-4, 40)).toBe(true); // Spain
		expect(on(STATION.lon, STATION.lat)).toBe(false); // Skerryholm is too small for 1:110m
		expect(on(-20, 40)).toBe(false); // the Atlantic
		expect(on(3, 55)).toBe(false); // the North Sea
		// Read in the plane, as matplotlib's fill reads it, too: no ring jumps across the map at the
		// antimeridian (Afro-Eurasia at the Bering Strait), so the open sea stays open.
		const polys = (land as { features: { geometry: { coordinates: number[][][][] } }[] })
			.features[0].geometry.coordinates;
		const inRing = (ring: number[][], [x, y]: number[]) => {
			let inside = false;
			for (let i = 0, j = ring.length - 1; i < ring.length; j = i++)
				if (
					ring[i][1] > y !== ring[j][1] > y &&
					x <
						((ring[j][0] - ring[i][0]) * (y - ring[i][1])) / (ring[j][1] - ring[i][1]) + ring[i][0]
				)
					inside = !inside;
			return inside;
		};
		const flat = (pt: number[]) => polys.some((p) => inRing(p[0], pt));
		for (const sea of [
			[0, 66],
			[-5, 66.5],
			[-20, 40],
			[3, 55]
		])
			expect(flat(sea)).toBe(false);
		for (const ground of [
			[10, 50],
			[-1, 7],
			[-4, 40],
			[25, 64],
			[-40, 72]
		])
			expect(flat(ground)).toBe(true);
		for (const p of polys)
			for (let i = 1; i < p[0].length; i++)
				expect(Math.abs(p[0][i][0] - p[0][i - 1][0])).toBeLessThan(180);
		// Most finds off Skerryholm are on land; the rest lie within a few km of the coarse coast.
		const away = RECOVERIES.filter((r) => r.km > 5);
		expect(away.filter((r) => on(r.lon, r.lat)).length).toBeGreaterThan(away.length / 2);
	});
});

describe.skipIf(!hasVenvPython())('against pandas and seaborn in .venv', () => {
	it('the notebook page: the nets and the distances it prints; two figures; the map’s aspect', () => {
		const { stdout, figures } = runFigures(examples.maps);
		expect(stdout).toMatch(/N08\s+reed\s+468\s+61\.5/);
		expect(stdout).toMatch(/N01\s+garden\s+851\s+36\.8/);
		expect(stdout).toMatch(/long-distance\s+17\s+2295\.0\s+5750/);
		expect(stdout).toMatch(/resident\s+10\s+1\.0\s+2/);
		expect(stdout).toMatch(/short-distance\s+33\s+618\.0\s+2310/);
		expect(figures).toHaveLength(2);
		const [island, flyway] = figures.map((f) => f.figspec!.panels[0]);
		const [islandTitle, flywayTitle] = figures.map(
			(f) => f.figspec!.title ?? f.figspec!.panels[0].title
		);
		expect(islandTitle).toBe('The nets, sized by captures per 100 net-hours');
		expect(island.marks.find((m) => m.kind === 'point')!.n).toBe(12);
		expect(flywayTitle).toBe("Where Skerryholm's birds were found");
		// 60 finds and the station's star.
		expect(flyway.marks.find((m) => m.kind === 'point')!.n).toBe(61);
		const aspect = runSnippet(
			`${examples.maps}\nprint(island.get_aspect(), round(flyway.get_aspect(), 4))`
		)
			.trim()
			.split('\n')
			.at(-1);
		expect(aspect).toBe(`1.0 ${Math.round((1 / Math.cos(Math.PI / 4)) * 1e4) / 1e4}`);
	});

	it('the TryThis changes: no set_aspect → auto; cos 57°; size by captures', () => {
		const last = (code: string) => runSnippet(code).trim().split('\n').at(-1);
		const noAspect = examples.maps.replace(/\nflyway\.set_aspect\([^\n]*/, '');
		expect(noAspect).not.toContain('flyway.set_aspect');
		expect(last(`${noAspect}\nprint(flyway.get_aspect())`)).toBe('auto');
		expect(
			last(
				`${examples.maps.replace('np.radians(45)', 'np.radians(57)')}\nprint(round(flyway.get_aspect(), 3))`
			)
		).toBe(String(Math.round((1 / Math.cos((57 * Math.PI) / 180)) * 1000) / 1000));
		// Sized by captures, N08's marker is no larger than those of its neighbours N07 and N09 combined …
		const sizes = (code: string) =>
			JSON.parse(
				last(
					`${code}\nimport json\nprint(json.dumps(dict(zip(nets["net_id"], island.collections[0].get_sizes().tolist()))))`
				)!
			) as Record<string, number>;
		const per100 = sizes(examples.maps);
		const caps = sizes(examples.maps.replace('size="per_100h"', 'size="captures"'));
		expect(per100.N08).toBe(Math.max(...Object.values(per100)));
		expect(caps.N01).toBe(Math.max(...Object.values(caps)));
		// … and the garden nets grow.
		for (const id of ['N01', 'N02', 'N03']) expect(caps[id]).toBeGreaterThan(per100[id]);
		expect(caps.N08).toBeLessThan(per100.N08);
	});
});
