// The builder against the engine: a seeded walk through its states. Every refusal has words in both
// languages, every drawable state renders in both styles, and every library either writes it or
// says why (in words too). The start charts draw, and a state survives the trip through a URL.
import { describe, expect, it } from 'vitest';
import { LIBRARIES, codegen } from '#lib/gg/codegen/index.ts';
import { render } from '#lib/gg/render.ts';
import { problemText, reasonText } from './messages.ts';
import { PRESETS } from './presets.ts';
import {
	AGGREGATES,
	MARKS,
	SORTS,
	TABLES,
	defaultBin,
	emptySlot,
	fieldsFor,
	startState,
	toSpec,
	type BuilderState,
	type Slot
} from './state.ts';
import { decodeState, encodeState, normalise } from './url.ts';

/** mulberry32: a small seeded generator, so the walk is the same every run. */
function rng(seed: number) {
	return () => {
		seed |= 0;
		seed = (seed + 0x6d2b79f5) | 0;
		let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

export function randomStates(n: number, seed = 1): BuilderState[] {
	const r = rng(seed);
	const one = <T>(xs: readonly T[]) => xs[Math.floor(r() * xs.length)];
	const out: BuilderState[] = [];
	for (let i = 0; i < n; i++) {
		const table = one(TABLES);
		const fields = fieldsFor(table);
		const slot = (pNone: number, pAgg: number, canBin: boolean): Slot => {
			const f = r() < pNone ? null : one(fields);
			const s: Slot = {
				...emptySlot(),
				field: f?.id ?? null,
				type: f ? one(f.types) : 'quantitative',
				aggregate: r() < pAgg ? one(AGGREGATES) : null
			};
			if (canBin && f && s.type === 'quantitative' && r() < 0.3) s.bin = defaultBin(table, f.id);
			if (s.type === 'quantitative' && r() < 0.1) s.log = true;
			return s;
		};
		out.push({
			table,
			mark: one(MARKS),
			x: slot(0.05, 0.1, true),
			y: slot(0.2, 0.4, false),
			color: slot(0.6, 0.15, false),
			column: slot(0.85, 0, false),
			sort: r() < 0.2 ? one(SORTS) : 'none',
			title: ''
		});
	}
	return out;
}

describe('the builder', () => {
	const states = randomStates(3000);
	const results = states.map(toSpec);
	const valid = results.filter((x) => !x.problems.length);

	it('every refusal has words, in en and de', () => {
		const missing = new Set<string>();
		for (const { problems } of results)
			for (const p of problems)
				for (const lang of ['en', 'de'] as const)
					if (!problemText(p, lang)) missing.add(JSON.stringify(p));
		expect([...missing]).toEqual([]);
	});

	it('the walk finds drawable states of every mark', () => {
		expect(valid.length).toBeGreaterThan(150);
		expect(new Set(valid.map((v) => v.spec.mark))).toEqual(new Set(MARKS));
	});

	it('every drawable state renders, and each library writes it or says why', () => {
		const failed: string[] = [];
		const missing = new Set<string>();
		for (const { spec } of valid) {
			for (const style of ['altair', 'matplotlib'] as const)
				try {
					render(spec, { style });
				} catch (e) {
					failed.push(`${style} ${JSON.stringify(spec)}: ${(e as Error).message}`);
				}
			for (const lib of LIBRARIES) {
				const g = codegen(spec, lib);
				if (!g.ok && !(reasonText(g.reason, 'en') && reasonText(g.reason, 'de')))
					missing.add(g.reason);
			}
		}
		expect(failed.slice(0, 5)).toEqual([]);
		expect([...missing]).toEqual([]);
	});

	it('the start charts draw, and every library but the noted ones writes them', () => {
		for (const p of PRESETS) {
			const { spec, problems } = toSpec(p.state);
			expect(problems, p.id).toEqual([]);
			render(spec);
			for (const lib of LIBRARIES) expect(codegen(spec, lib).ok, `${p.id} ${lib}`).toBe(true);
		}
	});

	it('derived and looked-up fields', () => {
		const ids = (t: (typeof TABLES)[number]) => fieldsFor(t).map((f) => f.id);
		expect(ids('captures')).toEqual([
			'capture_id',
			'ring',
			'species',
			'caught_at',
			'net_id',
			'age',
			'sex',
			'wing_mm',
			'mass_g',
			'fat',
			'ringer',
			'recapture',
			'month',
			'day_of_month',
			'day',
			'hour',
			'name',
			'scientific',
			'family',
			'strategy',
			'wing_min',
			'wing_max',
			'habitat',
			'length_m',
			'x_km',
			'y_km',
			'lat',
			'lon'
		]);
		expect(ids('effort')).toEqual([
			'date',
			'net_id',
			'net_hours',
			'month',
			'day_of_month',
			'habitat',
			'length_m',
			'x_km',
			'y_km',
			'lat',
			'lon'
		]);
		expect(ids('recoveries')).not.toContain('species');
		// Two other tables in one chart: refused by the builder, in words.
		const s = startState();
		const two = toSpec({
			...s,
			mark: 'rect',
			x: { ...emptySlot(), field: 'strategy', type: 'nominal' },
			y: { ...emptySlot(), field: 'habitat', type: 'nominal' },
			color: { ...emptySlot(), type: 'quantitative', aggregate: 'count' }
		});
		expect(two.problems).toEqual([{ code: 'two-lookups', tables: ['species', 'nets'] }]);
		expect(problemText(two.problems[0], 'en')).toContain('species and nets');
	});

	it('a state survives the URL; a broken link falls back', () => {
		for (const p of PRESETS) expect(decodeState(encodeState(p.state))).toEqual(p.state);
		const t = { ...startState(), title: 'Flügel – ä' };
		expect(decodeState(encodeState(t))).toEqual(t);
		expect(decodeState('not base64 json')).toBeNull();
		expect(normalise({ table: 'moon', mark: 'pie' })).toEqual(startState());
		expect(normalise({ x: { field: 'nope', bin: -1 } }).x).toEqual({ ...emptySlot(), field: null });
	});
});
