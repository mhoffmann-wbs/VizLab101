// The Skerryholm dataset (PLAN.md → Dataset) as files for Python: `pd.read_csv('captures.csv')`.

import { skerryholm } from './skerryholm.ts';
import { csvFiles } from './csv.ts';
import { quartet } from './quartet.ts';
import type { Cell } from './types.ts';
import land from './land.json' with { type: 'json' };

export { skerryholm, quartet, land };
export type { TableDef, ColumnDef, ColType, Cell } from './types.ts';

/**
 * `captures.csv` → CSV text for every table: what `pd.read_csv` reads in the panel and in tests. The six
 * Skerryholm tables plus `quartet.csv`, the constructed puzzle of why-look/same-stats.
 */
export function datasetCsv(): Record<string, string> {
	return csvFiles([...skerryholm, quartet]);
}

/**
 * File name → content, written into the Python working directory before every run: the CSVs and
 * `land.geojson`, the coastline the recovery map draws (Natural Earth 1:110m land, clipped to Europe,
 * Africa and western Asia by scripts/make_land.mjs).
 */
export function datasetFiles(): Record<string, string | Uint8Array> {
	return { ...datasetCsv(), 'land.geojson': JSON.stringify(land) };
}

/** The values of one column (`table.column`), missing values included as null. */
export function column(table: string, name: string): Cell[] {
	const t = [...skerryholm, quartet].find((d) => d.name === table);
	const i = t?.columns.findIndex((c) => c.name === name) ?? -1;
	if (!t || i < 0) throw new Error(`no column ${table}.${name}`);
	return t.rows.map((r) => r[i]);
}

/** A numeric column without its missing values, as `df[name].dropna()` gives it. */
export function numbers(table: string, name: string): number[] {
	return column(table, name).filter((v): v is number => typeof v === 'number');
}
