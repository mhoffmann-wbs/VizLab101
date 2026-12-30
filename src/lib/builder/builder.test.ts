// The builder against the engine: a seeded walk through its states. Every refusal has words in both
// languages, every drawable state renders in both styles, and every library either writes it or
// says why (in words too). The start charts draw, and a state survives the trip through a URL.
import { describe, expect, it } from 'vitest';
import { LIBRARIES, codegen } from '#lib/gg/codegen/index.ts';
import { render } from '#lib/gg/render.ts';
import { problemText, reasonText } from './messages.ts';
import { PRESETS } from './presets.ts';
import { MARKS, TABLES, emptySlot, fieldsFor, startState, toSpec } from './state.ts';
import { decodeState, encodeState, normalise } from './url.ts';
import { randomStates } from './walk.ts';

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
		expect(valid.length).toBeGreaterThan(100);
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
		expect(two.problems).toEqual([{ code: 'two-lookups', fields: ['strategy', 'habitat'] }]);
		expect(problemText(two.problems[0], 'en')).toContain('strategy and habitat are 2');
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
