// A seeded walk through the builder's states (test-only): builder.test.ts checks refusals, rendering
// and codegen on it, crosscheck.test.ts runs a sample of the drawable ones in the four libraries.
import {
	AGGREGATES,
	MARKS,
	SORTS,
	TABLES,
	defaultBin,
	emptySlot,
	fieldsFor,
	toSpec,
	type BuilderState,
	type Slot
} from './state.ts';
import type { ChartSpec, MarkType } from '#lib/gg/spec.ts';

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

/** Up to `perMark` drawable specs of each mark from the walk, without repeats, named by mark and index. */
export function drawableSample(perMark: number, n = 3000, seed = 1): Record<string, ChartSpec> {
	const out: Record<string, ChartSpec> = {};
	const seen = new Set<string>();
	const per = new Map<MarkType, number>();
	for (const st of randomStates(n, seed)) {
		const { spec, problems } = toSpec(st);
		const key = JSON.stringify(spec);
		const k = per.get(spec.mark) ?? 0;
		if (problems.length || seen.has(key) || k >= perMark) continue;
		seen.add(key);
		per.set(spec.mark, k + 1);
		out[`${spec.mark}${k + 1}`] = spec;
	}
	return out;
}
