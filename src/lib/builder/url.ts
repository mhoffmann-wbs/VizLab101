// A builder state in a URL (`?c=…`, base64url of its JSON) and back. Reading is forgiving: anything
// unknown (a table, mark, field or type that isn't there) falls back to the start state's value, so
// an old or edited link still opens a chart.
import type { Aggregate } from '#lib/gg/spec.ts';
import {
	AGGREGATES,
	MARKS,
	SORTS,
	TABLES,
	TYPES,
	emptySlot,
	fieldsFor,
	startState,
	type BuilderState,
	type Slot
} from './state.ts';

const toBase64Url = (s: string) =>
	btoa(String.fromCharCode(...new TextEncoder().encode(s)))
		.replace(/\+/g, '-')
		.replace(/\//g, '_')
		.replace(/=+$/, '');
const fromBase64Url = (s: string) =>
	new TextDecoder().decode(
		Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
	);

/** The state as a URL parameter value. */
export function encodeState(s: BuilderState): string {
	return toBase64Url(JSON.stringify(s));
}

/** A state from a URL parameter value; null if it can't be read at all. */
export function decodeState(value: string): BuilderState | null {
	try {
		return normalise(JSON.parse(fromBase64Url(value)));
	} catch {
		return null;
	}
}

const pick = <T>(v: unknown, allowed: readonly T[], fallback: T): T =>
	allowed.includes(v as T) ? (v as T) : fallback;

/** Any object as a valid builder state: unknown values fall back to the start state's. */
export function normalise(raw: unknown): BuilderState {
	const start = startState();
	const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
	const table = pick(r.table, TABLES, start.table);
	const ids = fieldsFor(table).map((f) => f.id);
	const slot = (v: unknown, fallback: Slot): Slot => {
		if (!v || typeof v !== 'object') return fallback;
		const o = v as Record<string, unknown>;
		const field = typeof o.field === 'string' && ids.includes(o.field) ? o.field : null;
		const def = fieldsFor(table).find((f) => f.id === field);
		return {
			field,
			type: pick(o.type, def?.types ?? TYPES, def?.type ?? 'nominal'),
			aggregate: AGGREGATES.includes(o.aggregate as Aggregate) ? (o.aggregate as Aggregate) : null,
			bin: typeof o.bin === 'number' && o.bin > 0 && Number.isFinite(o.bin) ? o.bin : null,
			log: o.log === true
		};
	};
	const sameTable = table === start.table;
	return {
		table,
		mark: pick(r.mark, MARKS, start.mark),
		x: slot(r.x, sameTable ? start.x : emptySlot()),
		y: slot(r.y, sameTable ? start.y : emptySlot()),
		color: slot(r.color, emptySlot()),
		column: slot(r.column, emptySlot()),
		sort: pick(r.sort, SORTS, 'none'),
		title: typeof r.title === 'string' ? r.title.slice(0, 200) : ''
	};
}
