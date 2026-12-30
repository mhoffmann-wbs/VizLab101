import { describe, expect, it } from 'vitest';
import {
	DECIMAL_SLIPS,
	EAST_WIND_DAYS,
	EFFORT_LEADER,
	FALL_DAY,
	HEAPING_RINGER,
	MAX_ROWS,
	SWAPPED,
	distanceKm,
	skerryholm
} from './skerryholm.ts';
import { datasetCsv, datasetFiles } from './index.ts';
import { toCsv } from './csv.ts';
import type { Cell } from './types.ts';
import { hasVenvPython, runSnippet } from '#lib/python/testing.ts';

const table = (name: string) => skerryholm.find((t) => t.name === name)!;
/** Rows of a table as objects keyed by column name. */
function records(name: string): Record<string, Cell>[] {
	const t = table(name);
	return t.rows.map((r) => Object.fromEntries(t.columns.map((c, i) => [c.name, r[i]])));
}

const species = new Map(records('species').map((s) => [s.code as string, s]));
type Capture = Record<string, Cell> & { date: string; month: number; strategy: string };
const captures = records('captures').map((c): Capture => ({
	...c,
	date: (c.caught_at as string).slice(0, 10),
	month: Number((c.caught_at as string).slice(5, 7)),
	strategy: species.get(c.species as string)!.strategy as string
}));
const weather = new Map(records('weather').map((w) => [w.date as string, w]));
const countBy = <T>(items: T[], key: (x: T) => string | number) => {
	const out = new Map<string | number, number>();
	for (const x of items) out.set(key(x), (out.get(key(x)) ?? 0) + 1);
	return out;
};
const argmax = (m: Map<string | number, number>, keys: (string | number)[]) =>
	keys.reduce((best, k) => ((m.get(k) ?? 0) > (m.get(best) ?? 0) ? k : best));
const median = (xs: number[]) => {
	const s = [...xs].sort((a, b) => a - b);
	return s[Math.floor(s.length / 2)];
};

describe('Skerryholm dataset', () => {
	it('has rows that fit the columns, unique primary keys and valid foreign keys', () => {
		for (const t of skerryholm) {
			for (const row of t.rows) expect(row, t.name).toHaveLength(t.columns.length);
			const pk = t.primaryKey.map((k) => t.columns.findIndex((c) => c.name === k));
			const keys = t.rows.map((r) => JSON.stringify(pk.map((i) => r[i])));
			expect(new Set(keys).size, `${t.name} primary key`).toBe(keys.length);
			t.columns.forEach((c, i) => {
				if (!c.references) return;
				const [refName, refCol] = c.references.split('.');
				const ref = table(refName);
				const j = ref.columns.findIndex((rc) => rc.name === refCol);
				const known = new Set(ref.rows.map((r) => r[j]));
				for (const row of t.rows)
					if (row[i] !== null) expect(known, `${t.name}.${c.name}`).toContain(row[i]);
			});
		}
	});

	it('keeps every table within Altair’s row limit, at about the planned sizes', () => {
		const sizes = Object.fromEntries(skerryholm.map((t) => [t.name, t.rows.length]));
		for (const [name, n] of Object.entries(sizes)) expect(n, name).toBeLessThanOrEqual(MAX_ROWS);
		expect(sizes).toMatchObject({ species: 25, nets: 12, weather: 365, recoveries: 60 });
		expect(sizes.captures).toBeGreaterThan(4000);
		expect(sizes.effort).toBeGreaterThan(2000);
	});

	it('renders CSV with empty fields for missing values and quotes where needed', () => {
		const csv = toCsv({
			name: 't',
			description: { en: '', de: '' },
			primaryKey: ['a'],
			columns: [
				{ name: 'a', type: 'int' },
				{ name: 'b', type: 'text' },
				{ name: 'c', type: 'float' }
			],
			rows: [
				[1, 'x, "y"', 2],
				[2, null, 2.5]
			]
		});
		expect(csv).toBe('a,b,c\n1,"x, ""y""",2.0\n2,,2.5\n');
		expect(datasetCsv()['nets.csv']).toContain('\nN01,garden,18,1.55,0.35,');
	});

	it('land.geojson: the coastline for the recovery map, one MultiPolygon, small enough to ship', () => {
		const text = datasetFiles()['land.geojson'] as string;
		expect(text.length).toBeLessThan(30_000);
		const geo = JSON.parse(text);
		expect(geo.type).toBe('FeatureCollection');
		expect(geo.features).toHaveLength(1);
		expect(geo.features[0].geometry.type).toBe('MultiPolygon');
	});

	it('peaks by strategy: long-distance in May and Aug/Sep, short-distance in April and October', () => {
		const monthly = (strategy: string) =>
			countBy(
				captures.filter((c) => c.strategy === strategy),
				(c) => c.month
			);
		const long = monthly('long-distance');
		const short = monthly('short-distance');
		expect(argmax(long, [3, 4, 5, 6])).toBe(5);
		expect([8, 9]).toContain(argmax(long, [7, 8, 9, 10, 11]));
		expect(argmax(short, [3, 4, 5, 6])).toBe(4);
		expect(argmax(short, [7, 8, 9, 10, 11])).toBe(10);
		const resident = monthly('resident');
		expect(Math.max(...resident.values())).toBeLessThan(Math.max(...short.values()) / 5);
	});

	it('has the fall: the busiest day by far, after two days of easterly wind', () => {
		const daily = countBy(captures, (c) => c.date);
		const days = [...daily.keys()];
		expect(argmax(daily, days)).toBe(FALL_DAY);
		const october = days.filter((d) => String(d).startsWith('2026-10'));
		expect(daily.get(FALL_DAY)!).toBeGreaterThan(5 * median(october.map((d) => daily.get(d)!)));
		for (const d of EAST_WIND_DAYS) expect(['NE', 'E', 'SE']).toContain(weather.get(d)!.wind_dir);
		// Over the season, migrants are commoner the day after an easterly.
		const migrantDays = [...weather.values()].filter(
			(w) => (w.date as string) >= '2026-04-01' && (w.date as string) <= '2026-10-31'
		);
		const after = (east: boolean) =>
			migrantDays
				.filter((w) => w.date !== FALL_DAY && w.date !== '2026-10-15')
				.filter((w) => {
					const prev = weather.get(
						new Date(Date.parse(w.date as string) - 86_400_000).toISOString().slice(0, 10)
					)!;
					return ['NE', 'E', 'SE'].includes(prev.wind_dir as string) === east;
				})
				.map((w) => daily.get(w.date as string) ?? 0);
		const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
		expect(mean(after(true))).toBeGreaterThan(1.2 * mean(after(false)));
	});

	it('has wing lengths bimodal across species with a gap around 100–110 mm', () => {
		const clean = captures.filter((c) => c.capture_id !== SWAPPED);
		const bins = countBy(clean, (c) => Math.floor((c.wing_mm as number) / 5) * 5);
		const small = Math.max(...[60, 65, 70, 75].map((b) => bins.get(b) ?? 0));
		const large = Math.max(...[110, 115, 120].map((b) => bins.get(b) ?? 0));
		const gap = Math.max(...[100, 105].map((b) => bins.get(b) ?? 0));
		expect(gap).toBeLessThan(large / 10);
		expect(large).toBeLessThan(small);
		// Within a species, wing lengths stay near the species' range.
		for (const c of clean) {
			const s = species.get(c.species as string)!;
			expect(c.wing_mm, c.species as string).toBeGreaterThanOrEqual((s.wing_min as number) - 6);
			expect(c.wing_mm, c.species as string).toBeLessThanOrEqual((s.wing_max as number) + 6);
		}
	});

	it('has mass rising with fat and over the day', () => {
		const clean = captures.filter(
			(c) => !DECIMAL_SLIPS.includes(c.capture_id as number) && c.capture_id !== SWAPPED
		);
		// Mass relative to the species median, so species don't mix.
		const medians = new Map(
			[...species.keys()].map((code) => [
				code,
				median(clean.filter((c) => c.species === code).map((c) => c.mass_g as number))
			])
		);
		const rel = clean.map((c) => ({
			r: (c.mass_g as number) / medians.get(c.species as string)!,
			fat: c.fat as number,
			hour: Number((c.caught_at as string).slice(11, 13))
		}));
		const meanRel = (f: (x: (typeof rel)[number]) => boolean) => {
			const xs = rel.filter(f).map((x) => x.r);
			return xs.reduce((a, b) => a + b, 0) / xs.length;
		};
		expect(meanRel((x) => x.fat >= 4)).toBeGreaterThan(meanRel((x) => x.fat <= 1) + 0.12);
		expect(meanRel((x) => x.hour >= 11)).toBeGreaterThan(meanRel((x) => x.hour <= 6) + 0.02);
	});

	it('has one ringer who rounds every wing length to 0 or 5', () => {
		const heaped = captures.filter((c) => c.ringer === HEAPING_RINGER);
		expect(heaped.length).toBeGreaterThan(300);
		for (const c of heaped) expect((c.wing_mm as number) % 5).toBe(0);
		const others = captures.filter((c) => c.ringer !== HEAPING_RINGER);
		const share = others.filter((c) => (c.wing_mm as number) % 5 === 0).length / others.length;
		expect(share).toBeGreaterThan(0.15);
		expect(share).toBeLessThan(0.25);
	});

	it('has four decimal slips and one swapped wing/mass pair, and no other impossible mass', () => {
		const byId = new Map(captures.map((c) => [c.capture_id as number, c]));
		expect(DECIMAL_SLIPS).toHaveLength(4);
		const tooHeavy = captures.filter((c) => {
			const same = captures.filter((x) => x.species === c.species).map((x) => x.mass_g as number);
			return (c.mass_g as number) > 3 * median(same);
		});
		expect(tooHeavy.map((c) => c.capture_id).sort((a, b) => Number(a) - Number(b))).toEqual(
			[...DECIMAL_SLIPS, SWAPPED].sort((a, b) => a - b)
		);
		for (const id of DECIMAL_SLIPS) expect(Number.isInteger(byId.get(id)!.mass_g)).toBe(true);
		const swapped = byId.get(SWAPPED)!;
		expect(swapped.species).toBe('WILWA');
		expect(swapped.wing_mm).toBeLessThan(12);
		expect(swapped.mass_g).toBeGreaterThan(55);
	});

	it('ranks nets differently once captures are normalised per 100 net-hours', () => {
		const raw = countBy(captures, (c) => c.net_id as string);
		const hours = new Map<string, number>();
		for (const e of records('effort'))
			hours.set(e.net_id as string, (hours.get(e.net_id as string) ?? 0) + (e.net_hours as number));
		const nets = [...hours.keys()];
		const rate = new Map(nets.map((n) => [n, (100 * (raw.get(n) ?? 0)) / hours.get(n)!]));
		expect(argmax(raw, nets)).toBe('N01');
		expect(argmax(rate, nets)).toBe(EFFORT_LEADER);
		// Closed nets have no effort row, and no captures that day.
		const open = new Set(records('effort').map((e) => `${e.date} ${e.net_id}`));
		for (const c of captures) expect(open).toContain(`${c.date} ${c.net_id}`);
	});

	it('has recoveries from Norway to West Africa with a long-tailed distance', () => {
		const rec = records('recoveries');
		const km = rec.map((r) => r.distance_km as number);
		const mean = km.reduce((a, b) => a + b, 0) / km.length;
		expect(mean).toBeGreaterThan(1.4 * median(km));
		expect(Math.max(...km)).toBeGreaterThan(4500);
		expect(km.filter((d) => d < 1000).length).toBeGreaterThan(rec.length / 2);
		expect(Math.max(...rec.map((r) => r.lat as number))).toBeGreaterThan(59);
		expect(Math.min(...rec.map((r) => r.lat as number))).toBeLessThan(17);
		// distance_km is the great-circle distance from the observatory; days match the dates.
		const nets = records('nets');
		const station = { lat: nets[0].lat as number, lon: nets[0].lon as number };
		const firstCaught = new Map<string, string>();
		for (const c of captures)
			if (!firstCaught.has(c.ring as string)) firstCaught.set(c.ring as string, c.date);
		for (const r of rec) {
			expect(
				Math.abs(distanceKm(station, r as { lat: number; lon: number }) - (r.distance_km as number))
			).toBeLessThan(5);
			const days =
				(Date.parse(r.found_on as string) - Date.parse(firstCaught.get(r.ring as string)!)) /
				86_400_000;
			expect(days, r.ring as string).toBe(r.days);
		}
	});
});

describe.skipIf(!hasVenvPython())('Skerryholm dataset in pandas and Altair (.venv)', () => {
	it('reads every CSV with the expected shape and types', () => {
		const code = [
			'import pandas as pd',
			...skerryholm.map((t) => `print("${t.name}", pd.read_csv("${t.name}.csv").shape)`),
			'c = pd.read_csv("captures.csv", parse_dates=["caught_at"])',
			'print(c["caught_at"].dtype, c["recapture"].dtype, c["wing_mm"].dtype, c["fat"].dtype)',
			'print("sex missing", c["sex"].isna().mean() > 0.5)'
		].join('\n');
		const out = runSnippet(code);
		for (const t of skerryholm)
			expect(out).toContain(`${t.name} (${t.rows.length}, ${t.columns.length})`);
		expect(out).toMatch(/datetime64\[\w+\] bool float64 int64/);
		expect(out).toContain('sex missing True');
	});

	it('Altair takes every table as it is, and refuses one row more than MAX_ROWS', () => {
		const code = [
			'import pandas as pd, altair as alt',
			...skerryholm.map(
				(t) =>
					`alt.Chart(pd.read_csv("${t.name}.csv")).mark_point().to_dict(); print("ok ${t.name}")`
			),
			`big = pd.DataFrame({"x": range(${MAX_ROWS + 1})})`,
			'try:\n    alt.Chart(big).mark_point().to_dict()\nexcept alt.MaxRowsError:\n    print("refused")',
			`alt.Chart(big.head(${MAX_ROWS})).mark_point().to_dict(); print("ok limit")`
		].join('\n');
		const out = runSnippet(code);
		for (const t of skerryholm) expect(out).toContain(`ok ${t.name}`);
		expect(out).toContain('refused');
		expect(out).toContain('ok limit');
	});

	it('shows the effort reversal in pandas', () => {
		const out = runSnippet(String.raw`import pandas as pd
c = pd.read_csv("captures.csv")
e = pd.read_csv("effort.csv")
per_net = c.groupby("net_id").size().to_frame("n").join(e.groupby("net_id")["net_hours"].sum())
per_net["per_100h"] = 100 * per_net["n"] / per_net["net_hours"]
print(per_net["n"].idxmax(), per_net["per_100h"].idxmax())`);
		expect(out.trim()).toBe(`N01 ${EFFORT_LEADER}`);
	});
});
