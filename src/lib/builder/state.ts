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
import { render, rowsOf } from '#lib/gg/render.ts';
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
	type Filter,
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
	// (booleans are left out: the libraries write them as True/False or true/false)
	const out: FieldDef[] = t.columns
		.filter((c) => c.type !== 'bool')
		.map((c) => ({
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
			if (oc.name !== lk.key && oc.type !== 'bool')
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

/**
 * What a lesson's chart set that the builder has no menu for (a chart opened from a lesson keeps it):
 * a row filter, an axis that doesn't start at 0, bars stacked to 100 % or grouped side by side,
 * categories in a given order, an axis title. The builder shows each one and lets you remove it; changing the channel drops it.
 */
export type Extra =
	| { kind: 'filter'; filter: Filter }
	| { kind: 'title'; channel: 'x' | 'y'; title: string }
	| { kind: 'zero'; channel: 'x' | 'y' }
	| { kind: 'stack'; channel: 'x' | 'y' }
	| { kind: 'group'; channel: 'x' | 'y' }
	| { kind: 'order'; channel: 'x' | 'y'; order: (string | number)[] };

export interface BuilderState {
	table: TableName;
	mark: MarkType;
	x: Slot;
	y: Slot;
	color: Slot;
	column: Slot;
	sort: Sort;
	title: string;
	extras?: Extra[];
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
	// A filter's field needs its lookup or derived column too.
	for (const e of s.extras ?? []) if (e.kind === 'filter') ids.add(e.filter.field);
	return defs.filter((d) => ids.has(d.id));
}

/** A bin width whose edges are exact in binary floating point: a whole number or a multiple of 0.25. */
export const isExactStep = (step: number) => step > 0 && Number.isInteger(step * 4);

/**
 * A bin width of about 20 bins over a field's range (d3's nice step, raised to an exact one: 0.25
 * at least; 1 for a derived hour).
 */
export function defaultBin(tableName: TableName, field: string): number {
	const vals = valuesOf(tableName, field).filter((v): v is number => typeof v === 'number');
	if (!vals.length) return 1;
	const lo = Math.min(...vals);
	const hi = Math.max(...vals);
	const step = hi > lo ? tickStep(lo, hi, 20) : 1;
	return isExactStep(step) ? step : step < 0.25 ? 0.25 : step < 0.5 ? 0.5 : Math.ceil(step);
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
	// A count is a number, whatever the slot's type was before.
	const c: PositionChannel = { type: slot.aggregate === 'count' ? 'quantitative' : slot.type };
	if (def) c.field = def.id;
	if (slot.aggregate) c.aggregate = slot.aggregate;
	if (slot.bin) c.bin = { step: slot.bin };
	if (slot.log) c.scale = { type: 'log' };
	return c;
}

/** The most facet panels the builder draws (a row of 12 small ones is already a lot). */
export const MAX_PANELS = 12;

export type BuilderProblem =
	| { code: 'two-lookups'; fields: string[] }
	| { code: 'same-field'; field: string }
	| { code: 'box-numeric'; field: string }
	| { code: 'log-nonpositive'; field: string }
	| { code: 'single-row-groups'; mark: 'line' | 'boxplot' }
	| { code: 'flat-colour' }
	| { code: 'colour-numeric'; field: string }
	| { code: 'missing-values'; field: string }
	| { code: 'sort-ties' }
	| { code: 'negative-stack' }
	| { code: 'too-many-panels'; field: string; n: number }
	| { code: 'inexact-bin'; step: number }
	| { code: 'engine'; message: string };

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
	// A spec carries one lookup: one column from one other table.
	const lookups = used.filter((d) => d.lookup).map((d) => d.id);
	if (lookups.length > 1) problems.push({ code: 'two-lookups', fields: lookups });
	// One column on both axes shows it against itself, and the libraries don't agree on that
	// either (seaborn turns x into text and then can't sum it as y). Counting rows is fine.
	if (
		usesY(s.mark) &&
		s.x.field &&
		s.x.field === s.y.field &&
		s.x.aggregate !== 'count' &&
		s.y.aggregate !== 'count'
	)
		problems.push({ code: 'same-field', field: s.x.field });
	// Box plots on numbers as groups: each library reads a numeric y as an axis, not as groups.
	const yDef = usesY(s.mark) ? def(s.y) : undefined;
	if (s.mark === 'boxplot' && yDef?.types.includes('quantitative'))
		problems.push({ code: 'box-numeric', field: yDef.id });
	// Colour by numbers: seaborn draws a brief legend, plotly a colour bar, Altair every value.
	const cDef = def(s.color);
	if (cDef?.types.includes('quantitative') && s.mark !== 'rect')
		problems.push({ code: 'colour-numeric', field: cDef.id });
	// Bin edges at multiples of 0.1 or 0.05 aren't exact in binary: numpy's arange, Vega and the
	// engine put the last edge a hair apart, and a value on it lands in different bins.
	if (s.x.bin && !isExactStep(s.x.bin)) problems.push({ code: 'inexact-bin', step: s.x.bin });
	const lk = used.find((d) => d.lookup)?.lookup;
	if (lk) spec.lookup = lk;
	const derives = used.filter((d) => d.derive).map((d) => d.derive!);
	if (derives.length) spec.derive = derives.length === 1 ? derives[0] : derives;
	if (s.color.field || s.color.aggregate) {
		const c: ColorChannel = {
			type: s.color.aggregate === 'count' ? 'quantitative' : s.color.type
		};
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
	const filters: Filter[] = [];
	for (const e of s.extras ?? []) {
		if (e.kind === 'filter') {
			filters.push(e.filter);
			continue;
		}
		if (e.channel === 'y' && !usesY(s.mark)) continue;
		const c = spec[e.channel];
		if (e.kind === 'title') c.title = e.title;
		else if (e.kind === 'zero') c.scale = { ...c.scale, zero: false };
		else if (e.kind === 'stack') c.stack = 'normalize';
		else if (e.kind === 'group') c.stack = 'group';
		else if (s.sort === 'none') c.sort = e.order;
	}
	if (filters.length) spec.filter = filters.length === 1 ? filters[0] : filters;
	// The checks on values look at the rows the chart draws (after a filter).
	let rows: Record<string, unknown>[] | null = null;
	// (With two lookups only the first is in the spec: those values are refused already.)
	const valuesIn = (field: string) =>
		lookups.length > 1 ? [] : (rows ??= rowsOf(spec)).map((r) => r[field] ?? null);
	// A missing value in a category: plotly and Altair draw a group "nan", the others leave it out.
	for (const sl of [s.x, usesY(s.mark) ? s.y : null, s.color, s.column])
		if (
			sl?.field &&
			(sl.type === 'nominal' || sl.type === 'ordinal') &&
			valuesIn(sl.field).some((v) => v === null)
		)
			problems.push({ code: 'missing-values', field: sl.field });
	// A log axis can't show 0 or less, and the libraries drop or keep those rows differently.
	for (const sl of [s.x, usesY(s.mark) ? s.y : null])
		if (sl?.log && sl.field && valuesIn(sl.field).some((v) => typeof v === 'number' && v <= 0))
			problems.push({ code: 'log-nonpositive', field: sl.field });
	if (!problems.length)
		problems.push(...validate(spec).map((message) => ({ code: 'engine' as const, message })));
	// Facets: plotly can't space more than a few dozen panels, and nobody reads them.
	if (!problems.length && spec.column) {
		const n = new Set(rowsOf(spec).map((r) => r[spec.column!.field!])).size;
		if (n > MAX_PANELS) problems.push({ code: 'too-many-panels', field: spec.column.field!, n });
	}
	if (!problems.length && thinGroups(spec))
		problems.push({ code: 'single-row-groups', mark: spec.mark as 'line' | 'boxplot' });
	if (!problems.length && spec.mark === 'bar') {
		const bars = render(spec, { style: 'altair' }).panels.flatMap((p) => p.bars);
		// Sorted bars with equal values: pandas and Vega order the ties differently.
		if (s.sort !== 'none') {
			const tops = bars.map((b) => b.y1 - b.y0);
			if (new Set(tops).size < tops.length) problems.push({ code: 'sort-ties' });
		}
		// Negative segments in a stack: Vega stacks them below 0, matplotlib onto the others.
		if (spec.color && spec.y.stack !== 'group' && bars.some((b) => b.y1 < b.y0 || b.y0 < 0))
			problems.push({ code: 'negative-stack' });
	}
	// Every cell the same value: the colour scale has no range (and Vega and matplotlib pick
	// different colours for it).
	if (!problems.length && spec.mark === 'rect') {
		const vals = render(spec, { style: 'altair' }).panels.flatMap((p) =>
			p.cells.map((c) => c.value)
		);
		if (new Set(vals).size < 2) problems.push({ code: 'flat-colour' });
	}
	return { spec, problems };
}

/**
 * Lines and boxes need two values in each group: a line of one point draws nothing, and a box of one
 * value is a dash, which each library draws (or leaves out) its own way.
 */
function thinGroups(spec: ChartSpec): boolean {
	if (spec.mark === 'line') {
		const r = render(spec);
		return r.panels.some((p) => p.series.some((sr) => sr.points.length < 2));
	}
	if (spec.mark === 'boxplot') {
		// Two different values at least: a box of equal values is a dash too.
		const n = new Map<string, Set<number>>();
		for (const row of rowsOf(spec)) {
			const g = row[spec.y.field!];
			const v = row[spec.x.field!];
			if (g === null || g === undefined || typeof v !== 'number') continue;
			if (!n.has(String(g))) n.set(String(g), new Set());
			n.get(String(g))!.add(v);
		}
		return [...n.values()].some((vs) => vs.size < 2);
	}
	return false;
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

/** Keys in a stable order, so two specs compare as JSON whatever order they were written in. */
function canonical(v: unknown): unknown {
	if (Array.isArray(v)) return v.map(canonical);
	if (v && typeof v === 'object')
		return Object.fromEntries(
			Object.keys(v)
				.filter((k) => (v as Record<string, unknown>)[k] !== undefined)
				.sort()
				.map((k) => [k, canonical((v as Record<string, unknown>)[k])])
		);
	return v;
}

/**
 * A lesson's chart as a builder state, for "open in the builder"; null when the builder can't carry
 * all of it (a filter, a layer, polar coordinates, a palette …) or would refuse it. The test: the
 * state turns back into the very same spec, with no problems.
 */
export function fromSpec(spec: ChartSpec): BuilderState | null {
	if (!TABLES.includes(spec.table) || !MARKS.includes(spec.mark)) return null;
	const extras: Extra[] = [spec.filter ?? []]
		.flat()
		.map((filter) => ({ kind: 'filter' as const, filter }));
	for (const ch of ['x', 'y'] as const) {
		const c = spec[ch];
		if (c.title !== undefined) extras.push({ kind: 'title', channel: ch, title: c.title });
		if (c.scale?.zero === false) extras.push({ kind: 'zero', channel: ch });
		if (c.stack === 'normalize') extras.push({ kind: 'stack', channel: ch });
		if (c.stack === 'group') extras.push({ kind: 'group', channel: ch });
		if (Array.isArray(c.sort)) extras.push({ kind: 'order', channel: ch, order: c.sort });
	}
	const slot = (c: Channel | PositionChannel | ColorChannel | undefined): Slot => {
		if (!c) return emptySlot();
		const p = c as PositionChannel;
		return {
			field: c.field ?? null,
			type: c.type,
			aggregate: p.aggregate ?? null,
			bin: p.bin?.step ?? null,
			log: p.scale?.type === 'log'
		};
	};
	const sortOf = (c: PositionChannel) =>
		c.sort === 'ascending' || c.sort === 'descending' ? c.sort : undefined;
	const state: BuilderState = {
		table: spec.table,
		mark: spec.mark,
		x: slot(spec.x),
		y: usesY(spec.mark) ? slot(spec.y) : emptySlot(),
		color: slot(spec.color),
		column: slot(spec.column),
		sort: sortOf(spec.x) ?? sortOf(spec.y) ?? 'none',
		title: spec.title ?? '',
		...(extras.length ? { extras } : {})
	};
	const { spec: back, problems } = toSpec(state);
	if (problems.length) return null;
	return JSON.stringify(canonical(back)) === JSON.stringify(canonical(spec)) ? state : null;
}
