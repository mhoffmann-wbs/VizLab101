// The chart builder's state: menus for a table, a mark and the channels, turned into one ChartSpec
// (gg/spec.ts) that render.ts draws and codegen/ writes for the four libraries. The builder exposes
// what the engine covers and no more: a choice the engine refuses comes back as a refusal
// (`problems`), which messages.ts puts into words.
//
// Fields: the table's own columns, plus
//  - derived ones from a date column (`derive`): month (1–12) and day of the month (1–31); from a
//    timestamp also the day (the date at midnight) and the hour (8:30 is 8.5);
//  - looked-up ones (`lookup`) through a foreign key to a table with a unique text key: a capture's
//    species columns (`strategy`, `family` …) and its net's (`habitat` …), an effort row's net's. A
//    spec carries one lookup, so a chart uses columns of one other table at most. Keys that are dates
//    (effort.date → weather) and keys that repeat (recoveries.ring → captures: a recaptured bird has
//    several rows) are not offered.
// Types come from the column type (numbers quantitative, text nominal, dates temporal; month and day
// of month ordinal) and can be changed: a number can be ordinal or nominal, as fat 0–8 often is.
import { tickStep } from 'd3';
import { skerryholm } from '#lib/data/index.ts';
import type { ColType } from '#lib/data/types.ts';
import {
	DISTRIBUTION_MARKS,
	validate,
	type Aggregate,
	type ChartSpec,
	type Channel,
	type ColorChannel,
	type Derived,
	type FieldType,
	type Lookup,
	type MarkType,
	type PositionChannel,
	type TableName
} from '#lib/gg/spec.ts';

export const TABLES: TableName[] = [
	'captures',
	'species',
	'nets',
	'effort',
	'weather',
	'recoveries'
];
export const MARKS: MarkType[] = ['point', 'line', 'bar', 'rect', 'boxplot', 'density', 'ecdf'];
export const AGGREGATES: Aggregate[] = ['count', 'sum', 'mean', 'median'];
export const TYPES: FieldType[] = ['quantitative', 'ordinal', 'nominal', 'temporal'];
export const SORTS = ['none', 'descending', 'ascending'] as const;
export type Sort = (typeof SORTS)[number];

export interface FieldDef {
	/** The column name in the spec and in the code. */
	id: string;
	type: FieldType;
	/** The types it may take. */
	types: FieldType[];
	derive?: Derived;
	lookup?: Lookup;
}

const table = (name: TableName) => skerryholm.find((t) => t.name === name)!;

const TYPES_OF: Record<ColType, FieldType[]> = {
	int: ['quantitative', 'ordinal', 'nominal'],
	float: ['quantitative'],
	text: ['nominal', 'ordinal'],
	bool: ['nominal'],
	date: ['temporal'],
	timestamp: ['temporal']
};

/** The tables a key may look up: text keys that are unique in the other table. */
const LOOKUPS: Record<string, { table: TableName; key: string }> = {
	'species.code': { table: 'species', key: 'code' },
	'nets.net_id': { table: 'nets', key: 'net_id' }
};

/** Every field the builder offers for a table, its own columns first. */
export function fieldsFor(name: TableName): FieldDef[] {
	const t = table(name);
	const own = new Set(t.columns.map((c) => c.name));
	const out: FieldDef[] = t.columns.map((c) => ({
		id: c.name,
		type: TYPES_OF[c.type][0],
		types: TYPES_OF[c.type]
	}));
	const add = (f: FieldDef) => {
		if (!own.has(f.id) && !out.some((o) => o.id === f.id)) out.push(f);
	};
	for (const c of t.columns) {
		if (c.type !== 'date' && c.type !== 'timestamp') continue;
		const ord: FieldType[] = ['ordinal', 'quantitative', 'nominal'];
		add({ id: 'month', type: 'ordinal', types: ord, derive: { as: 'month', month: c.name } });
		add({
			id: 'day_of_month',
			type: 'ordinal',
			types: ord,
			derive: { as: 'day_of_month', dayOfMonth: c.name }
		});
		if (c.type === 'timestamp') {
			add({ id: 'day', type: 'temporal', types: ['temporal'], derive: { as: 'day', day: c.name } });
			add({
				id: 'hour',
				type: 'quantitative',
				types: ['quantitative'],
				derive: { as: 'hour', hour: c.name }
			});
		}
	}
	for (const c of t.columns) {
		const lk = c.references && LOOKUPS[c.references];
		if (!lk) continue;
		for (const oc of table(lk.table).columns)
			if (oc.name !== lk.key && TYPES_OF[oc.type])
				add({
					id: oc.name,
					type: TYPES_OF[oc.type][0],
					types: TYPES_OF[oc.type],
					lookup: { table: lk.table, on: c.name, key: lk.key, field: oc.name }
				});
	}
	return out;
}

export interface Slot {
	/** A field id, or null: none (with `aggregate: 'count'` on a position, the count of rows). */
	field: string | null;
	type: FieldType;
	aggregate: Aggregate | null;
	/** Bins of this width (x only). */
	bin: number | null;
	log: boolean;
}

export interface BuilderState {
	table: TableName;
	mark: MarkType;
	x: Slot;
	y: Slot;
	color: Slot;
	column: Slot;
	sort: Sort;
	title: string;
}

export const emptySlot = (): Slot => ({
	field: null,
	type: 'nominal',
	aggregate: null,
	bin: null,
	log: false
});

/** A slot on a field, in the field's own type. */
export function slotOn(
	tableName: TableName,
	field: string | null,
	extra: Partial<Slot> = {}
): Slot {
	const f = field === null ? undefined : fieldsFor(tableName).find((d) => d.id === field);
	return { ...emptySlot(), field: f ? f.id : null, type: f?.type ?? 'nominal', ...extra };
}

/** Which slots a mark shows: density and ecdf compute y; only a heatmap aggregates its colour. */
export const usesY = (mark: MarkType) => mark !== 'density' && mark !== 'ecdf';

/** The fields of a state's slots that are in use (y only where the mark has one). */
function usedFields(s: BuilderState): FieldDef[] {
	const defs = fieldsFor(s.table);
	const slots = [s.x, usesY(s.mark) ? s.y : null, s.color, s.column];
	const ids = new Set(slots.map((sl) => sl?.field).filter((f): f is string => !!f));
	return defs.filter((d) => ids.has(d.id));
}

/** A bin width of about 20 bins over a field's range (d3's nice step; 1 for a derived hour). */
export function defaultBin(tableName: TableName, field: string): number {
	const vals = valuesOf(tableName, field).filter((v): v is number => typeof v === 'number');
	if (!vals.length) return 1;
	const lo = Math.min(...vals);
	const hi = Math.max(...vals);
	return hi > lo ? tickStep(lo, hi, 20) : 1;
}

/** The values of one of a table's own or looked-up fields (none for a derived one). */
function valuesOf(tableName: TableName, field: string): unknown[] {
	const def = fieldsFor(tableName).find((d) => d.id === field);
	const t = table(tableName);
	const i = t.columns.findIndex((c) => c.name === (def?.lookup?.on ?? field));
	if (!def || def.derive || i < 0) return [];
	if (!def.lookup) return t.rows.map((r) => r[i]);
	const o = table(def.lookup.table);
	const [ik, iv] = [def.lookup.key, def.lookup.field].map((n) =>
		o.columns.findIndex((c) => c.name === n)
	);
	const map = new Map(o.rows.map((r) => [r[ik], r[iv]]));
	return t.rows.map((r) => map.get(r[i]) ?? null);
}

function channel(slot: Slot, def: FieldDef | undefined): PositionChannel {
	const c: PositionChannel = { type: slot.type };
	if (def) c.field = def.id;
	if (slot.aggregate) c.aggregate = slot.aggregate;
	if (slot.bin) c.bin = { step: slot.bin };
	if (slot.log) c.scale = { type: 'log' };
	return c;
}

export type BuilderProblem =
	{ code: 'two-lookups'; tables: string[] } | { code: 'engine'; message: string };

/**
 * The state as a spec, and what's wrong with it: the builder's own refusals (columns of two other
 * tables) and the engine's (`validate`). The spec is drawable when the list is empty.
 */
export function toSpec(s: BuilderState): { spec: ChartSpec; problems: BuilderProblem[] } {
	const used = usedFields(s);
	const def = (sl: Slot) => used.find((d) => d.id === sl.field);
	const problems: BuilderProblem[] = [];
	const spec: ChartSpec = {
		table: s.table,
		mark: s.mark,
		x: channel(s.x, def(s.x)),
		y: usesY(s.mark) ? channel(s.y, def(s.y)) : { type: 'quantitative' }
	};
	const lookups = [...new Set(used.filter((d) => d.lookup).map((d) => d.lookup!.table))];
	if (lookups.length > 1) problems.push({ code: 'two-lookups', tables: lookups });
	const lk = used.find((d) => d.lookup)?.lookup;
	if (lk) spec.lookup = lk;
	const derives = used.filter((d) => d.derive).map((d) => d.derive!);
	if (derives.length) spec.derive = derives.length === 1 ? derives[0] : derives;
	if (s.color.field || s.color.aggregate) {
		const c: ColorChannel = { type: s.color.type };
		if (s.color.field) c.field = s.color.field;
		if (s.color.aggregate) c.aggregate = s.color.aggregate;
		spec.color = c;
	}
	if (s.column.field) spec.column = { field: s.column.field, type: s.column.type } as Channel;
	if (s.sort !== 'none') {
		const cat = s.mark === 'bar' && s.x.aggregate ? spec.y : spec.x;
		cat.sort = s.sort;
	}
	if (s.title.trim()) spec.title = s.title.trim();
	if (!problems.length)
		problems.push(...validate(spec).map((message) => ({ code: 'engine' as const, message })));
	return { spec, problems };
}

/** What the builder opens with: the wings of all captures as a histogram. */
export function startState(): BuilderState {
	return {
		table: 'captures',
		mark: 'bar',
		x: { ...emptySlot(), field: 'wing_mm', type: 'quantitative', bin: 2 },
		y: { ...emptySlot(), type: 'quantitative', aggregate: 'count' },
		color: emptySlot(),
		column: emptySlot(),
		sort: 'none',
		title: ''
	};
}

export { DISTRIBUTION_MARKS };
