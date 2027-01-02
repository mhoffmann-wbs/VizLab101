// A builder state in a URL (`?c=…`, base64url of its JSON) and back. Reading is forgiving: anything
// unknown (a table, mark, field or type that isn't there) falls back to the start state's value, so
// an old or edited link still opens a chart.
import type { Aggregate, ChartSpec } from '#lib/gg/spec.ts';
import {
	AGGREGATES,
	MARKS,
	SORTS,
	TABLES,
	TYPES,
	emptySlot,
	fieldsFor,
	fromSpec,
	startState,
	type BuilderState,
	type Extra,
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

/** A lesson's chart as the builder's URL parameter value; null if the builder can't carry it. */
export function specParam(spec: ChartSpec): string | null {
	const state = fromSpec(spec);
	return state && encodeState(state);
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
		title: typeof r.title === 'string' ? r.title.slice(0, 200) : '',
		...extrasOf(r.extras, ids)
	};
}

const isValue = (v: unknown) =>
	typeof v === 'string' || (typeof v === 'number' && Number.isFinite(v));

/** The extras a link carries, each checked; one that doesn't fit is left out. */
function extrasOf(raw: unknown, ids: string[]): { extras?: Extra[] } {
	if (!Array.isArray(raw)) return {};
	const out: Extra[] = [];
	for (const e of raw.slice(0, 20)) {
		if (!e || typeof e !== 'object') continue;
		const o = e as Record<string, unknown>;
		const ch = o.channel === 'x' || o.channel === 'y' ? o.channel : null;
		if (o.kind === 'filter' && o.filter && typeof o.filter === 'object') {
			const f = o.filter as Record<string, unknown>;
			if (typeof f.field !== 'string' || !ids.includes(f.field)) continue;
			if (Array.isArray(f.oneOf) && f.oneOf.every(isValue))
				out.push({
					kind: 'filter',
					filter: { field: f.field, oneOf: f.oneOf as (string | number)[] }
				});
			else if (typeof f.gt === 'number' && Number.isFinite(f.gt))
				out.push({ kind: 'filter', filter: { field: f.field, gt: f.gt } });
			else if (typeof f.lt === 'number' && Number.isFinite(f.lt))
				out.push({ kind: 'filter', filter: { field: f.field, lt: f.lt } });
		} else if (!ch) continue;
		else if (o.kind === 'title' && typeof o.title === 'string')
			out.push({ kind: 'title', channel: ch, title: o.title.slice(0, 200) });
		else if (o.kind === 'zero' || o.kind === 'stack' || o.kind === 'group')
			out.push({ kind: o.kind, channel: ch });
		else if (o.kind === 'order' && Array.isArray(o.order) && o.order.every(isValue))
			out.push({ kind: 'order', channel: ch, order: o.order as (string | number)[] });
	}
	return out.length ? { extras: out } : {};
}
