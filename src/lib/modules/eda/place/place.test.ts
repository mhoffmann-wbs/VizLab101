// Pins every number the lesson and content.{en,de}.md state: the nets and their effort, the
// recoveries by strategy and by the season of ringing, the rings in each projection, the coastline,
// and the notebook page and its TryThis changes in .venv. The second example, how fast the finds
// came (speed.ts, the four-library map of examples.speed), is pinned in the last two blocks.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { geoContains, geoPath } from 'd3';
import * as vega from 'vega';
import { compile, type TopLevelSpec } from 'vega-lite';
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
import {
	AWAY,
	CHIFFCHAFFS,
	FASTEST,
	MEDIAN_SPEED,
	QUICK_CHIFFCHAFF,
	picked,
	rank
} from './speed.ts';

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

describe('how fast: km per day', () => {
	it('50 finds away from the island; the 10 residents are left out', () => {
		expect(AWAY).toHaveLength(50);
		expect(AWAY.some((f) => f.strategy === 'resident')).toBe(false);
		expect(RECOVERIES.filter((r) => r.km <= 5)).toHaveLength(10);
	});

	it('the chiffchaff: SK03331, 382 km in 5 days = 76.4 km per day, the 8th fastest of 50', () => {
		expect(QUICK_CHIFFCHAFF).toMatchObject({ ring: 'SK03331', species: 'CHIFF', km: 382, days: 5 });
		expect(r1(QUICK_CHIFFCHAFF.kmPerDay)).toBe(76.4);
		expect(rank(QUICK_CHIFFCHAFF)).toBe(8);
	});

	it('six chiffchaffs: its five fellows 10 to 89 days and 8.4 to 45.1 km per day; nine times the slowest; all within 89 days', () => {
		expect(CHIFFCHAFFS).toHaveLength(6);
		const fellows = CHIFFCHAFFS.filter((f) => f !== QUICK_CHIFFCHAFF);
		const days = fellows.map((f) => f.days);
		expect([Math.min(...days), Math.max(...days)]).toEqual([10, 89]);
		expect(fellows.map((f) => r1(f.kmPerDay))).toEqual([8.4, 9.2, 9.9, 20.6, 45.1]);
		const ratio = QUICK_CHIFFCHAFF.kmPerDay / CHIFFCHAFFS[0].kmPerDay;
		expect(ratio).toBeGreaterThan(9);
		expect(ratio).toBeLessThan(9.2);
		expect(Math.max(...CHIFFCHAFFS.map((f) => f.days))).toBe(89);
		// 89 of the 400 days the linear axis shows is less than a quarter.
		expect(89 / 400).toBeLessThan(0.25);
	});

	it('the fastest: a fieldfare 842 km in 3 days (280.7), a brambling (193.9), a spotted flycatcher (162.7)', () => {
		const top = FASTEST.slice(0, 3);
		expect(top.map((f) => [f.species, f.km, f.days, r1(f.kmPerDay)])).toEqual([
			['FIELD', 842, 3, 280.7],
			['BRAMB', 1939, 10, 193.9],
			['SPOFL', 2441, 15, 162.7]
		]);
		expect(picked('fastest')).toEqual(top);
		expect(picked('none')).toEqual([]);
		expect(AWAY.filter((f) => f.kmPerDay >= 100)).toHaveLength(6);
		expect(AWAY.filter((f) => f.kmPerDay < 10)).toHaveLength(15);
	});

	it('38 of 50 within 100 days; five took more than 300 days (225 to 513 km, ringed in March and April)', () => {
		expect(AWAY.filter((f) => f.days <= 100)).toHaveLength(38);
		const slow = AWAY.filter((f) => f.days > 300);
		expect(slow).toHaveLength(5);
		const km = slow.map((f) => f.km);
		expect([Math.min(...km), Math.max(...km)]).toEqual([225, 513]);
		expect(new Set(slow.map((f) => f.ringedMonth))).toEqual(new Set([3, 4]));
		// The lesson's axes: days 0 to 400 (log: 1 to 500), km 0 to 6,000 (log: 100 to 10,000).
		expect(Math.max(...AWAY.map((f) => f.days))).toBeLessThanOrEqual(400);
		expect(Math.min(...AWAY.map((f) => f.days))).toBeGreaterThanOrEqual(1);
		expect(Math.max(...AWAY.map((f) => f.km))).toBeLessThanOrEqual(6000);
		expect(Math.min(...AWAY.map((f) => f.km))).toBeGreaterThanOrEqual(100);
	});

	it('medians 42.8 (long-distance) and 18.8 (short-distance) km per day; the three finds at about 5,750 km took 72, 169 and 173 days', () => {
		expect(r1(MEDIAN_SPEED['long-distance'])).toBe(42.8);
		expect(r1(MEDIAN_SPEED['short-distance'])).toBe(18.8);
		const far = AWAY.filter((f) => f.km >= 5700).sort((a, b) => a.days - b.days);
		expect(far.map((f) => [f.km, f.days])).toEqual([
			[5744, 72],
			[5750, 169],
			[5749, 173]
		]);
	});

	it('the robins of the TryThis: 16.0 to 32.3 km per day', () => {
		const robins = AWAY.filter((f) => f.species === 'ROBIN').map((f) => r1(f.kmPerDay));
		expect(robins.sort((a, b) => a - b)).toEqual([16, 19.4, 23.3, 32.3]);
	});
});

describe.skipIf(!hasVenvPython())('the map by speed in each library, in .venv', () => {
	const PRINTS = [
		/long-distance\s+42\.8/,
		/short-distance\s+18\.8/,
		/SK03035\s+FIELD\s+842\s+3\s+280\.7/,
		/SK03400\s+BRAMB\s+1939\s+10\s+193\.9/,
		/SK02208\s+SPOFL\s+2441\s+15\s+162\.7/,
		/SK03331\s+382\s+5\s+76\.4/
	];
	const LIBS = ['matplotlib', 'seaborn', 'plotly', 'altair'] as const;
	/** The speed column of the chiffchaff (or robin) table: rows of ring, km, days and km per day. */
	const speeds = (stdout: string) =>
		stdout.match(/SK\d+ +\d+ +\d+ +[\d.]+/g)!.map((l) => l.split(/ +/).at(-1));

	it('every panel prints the medians, the three fastest and the six chiffchaffs, and draws one figure', () => {
		for (const lib of LIBS) {
			const { stdout, figures } = runFigures(examples.speed[lib]);
			for (const re of PRINTS) expect(stdout, lib).toMatch(re);
			expect(speeds(stdout), lib).toEqual(['8.4', '9.2', '9.9', '20.6', '45.1', '76.4']);
			expect(figures, lib).toHaveLength(1);
		}
	});

	it('matplotlib and seaborn: 50 finds and the station, the aspect 1 / cos 45°, 28 land polygons', () => {
		for (const lib of ['matplotlib', 'seaborn'] as const) {
			const { figures } = runFigures(examples.speed[lib]);
			const panel = figures[0].figspec!.panels[0];
			expect(panel.marks.find((m) => m.kind === 'point')!.n, lib).toBe(51);
			expect(figures[0].figspec!.title, lib).toBe(
				'Where the birds were found, sized by km per day'
			);
			const out = runSnippet(
				`${examples.speed[lib]}\nprint(round(ax.get_aspect(), 4), len(ax.patches))`
			)
				.trim()
				.split('\n')
				.at(-1);
			expect(out, lib).toBe(`${Math.round((1 / Math.cos(Math.PI / 4)) * 1e4) / 1e4} 28`);
		}
	});

	it('plotly: the 28 polygons are filled lines, the finds two marker traces and the star; no geo subplot, so nothing to download', () => {
		const { figures } = runFigures(examples.speed.plotly);
		const fig = JSON.parse((figures[0] as { spec: string }).spec) as {
			data: { type: string; mode: string; fill?: string; name?: string; x: number[] }[];
			layout: Record<string, unknown> & { yaxis: { scaleanchor: string; scaleratio: number } };
		};
		const lines = fig.data.filter((t) => t.mode === 'lines');
		expect(lines).toHaveLength(28);
		expect(lines.every((t) => t.fill === 'toself')).toBe(true);
		// (plotly 7 writes arrays as binary, so count the points in Python.)
		const counts = runSnippet(
			`${examples.speed.plotly}\nprint(json.dumps([[t.name, int(len(t.x))] for t in fig.data if t.mode == "markers"]))`
		)
			.trim()
			.split('\n')
			.at(-1);
		expect(JSON.parse(counts!)).toEqual([
			['long-distance', AWAY.filter((f) => f.strategy === 'long-distance').length],
			['short-distance', AWAY.filter((f) => f.strategy === 'short-distance').length],
			['Skerryholm', 1]
		]);
		expect(fig.data.every((t) => t.type === 'scatter')).toBe(true);
		expect(Object.keys(fig.layout).some((k) => k.startsWith('geo'))).toBe(false);
		expect(fig.layout.yaxis.scaleanchor).toBe('x');
		expect(fig.layout.yaxis.scaleratio).toBeCloseTo(1 / Math.cos(Math.PI / 4), 6);
		// plotly's own map type loads its coastlines from a server when it draws (the default
		// `topojsonURL`), which is why the panel draws the coast itself.
		const dist = readFileSync('node_modules/plotly.js-dist-min/plotly.min.js', 'utf8');
		expect(dist).toContain(
			'topojsonURL:{valType:"string",noBlank:!0,dflt:"https://cdn.plot.ly/un/"}'
		);
	});

	it('Altair: a geoshape of the one land feature, 50 circles and the station, in an azimuthal equidistant projection centred on Skerryholm', async () => {
		const { figures } = runFigures(examples.speed.altair);
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		type Spec = Record<string, any>;
		const vl = (figures[0] as unknown as { parsed: Spec }).parsed;
		expect(vl.projection).toMatchObject({
			type: 'azimuthalEquidistant',
			clipAngle: 90,
			scale: 250
		});
		expect(vl.projection.rotate[0]).toBeCloseTo(-STATION.lon, 4);
		expect(vl.projection.rotate[1]).toBeCloseTo(-STATION.lat, 4);
		expect(vl.projection.rotate[2]).toBe(0);
		expect(vl.layer.map((l: { mark: { type: string } }) => l.mark.type)).toEqual([
			'geoshape',
			'circle',
			'point'
		]);
		expect(vl.layer[0].data.values).toHaveLength(1);
		expect(vl.layer[0].data.values[0].geometry.coordinates).toHaveLength(28);
		expect(vl.datasets[vl.layer[1].data.name]).toHaveLength(50);
		// Vega draws them: one symbol per find plus the station, all inside the 520 x 520 view, and
		// the land is one shape item.
		const view = new vega.View(vega.parse(compile(vl as unknown as TopLevelSpec).spec), {
			renderer: 'none'
		});
		await view.runAsync();
		type N = { marktype?: string; role?: string; items?: (N & { x?: number; y?: number })[] };
		const symbols: { x: number; y: number }[] = [];
		let shapes = 0;
		const walk = (n: N) => {
			if (n.role?.startsWith('legend')) return; // the legends draw symbols too
			if (n.marktype === 'symbol') symbols.push(...(n.items as { x: number; y: number }[]));
			if (n.marktype === 'shape') shapes += n.items!.length;
			for (const it of n.items ?? []) for (const c of (it as N).items ?? []) walk(c as N);
		};
		walk((view.scenegraph() as unknown as { root: N }).root);
		expect(symbols).toHaveLength(51);
		for (const p of symbols) {
			expect(p.x).toBeGreaterThanOrEqual(0);
			expect(p.x).toBeLessThanOrEqual(520);
			expect(p.y).toBeGreaterThanOrEqual(0);
			expect(p.y).toBeLessThanOrEqual(520);
		}
		expect(shapes).toBe(1);
	});

	it('the TryThis changes: "ROBIN" in the third print; equirectangular in Altair; scaleratio=1 in plotly', () => {
		for (const lib of LIBS) {
			const code = examples.speed[lib].replace('"CHIFF"', '"ROBIN"');
			expect(code, lib).not.toBe(examples.speed[lib]);
			expect(speeds(runFigures(code).stdout), lib).toEqual(['16.0', '19.4', '23.3', '32.3']);
		}
		const swap = examples.speed.altair.replace(
			'type="azimuthalEquidistant", rotate=[-station["lon"], -station["lat"], 0], clipAngle=90, scale=250',
			'type="equirectangular"'
		);
		expect(swap).not.toBe(examples.speed.altair);
		const vl = (runFigures(swap).figures[0] as unknown as { parsed: { projection: unknown } })
			.parsed;
		expect(vl.projection).toEqual({ type: 'equirectangular' });
		const flat = examples.speed.plotly.replace(
			'scaleratio=1 / np.cos(np.radians(45))',
			'scaleratio=1'
		);
		expect(flat).not.toBe(examples.speed.plotly);
		const fig = JSON.parse((runFigures(flat).figures[0] as { spec: string }).spec);
		expect(fig.layout.yaxis.scaleratio).toBe(1);
	});
});
