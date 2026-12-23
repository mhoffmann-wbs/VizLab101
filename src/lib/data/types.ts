import type { Localized } from '#lib/i18n/langs.ts';

/** One field: text, number, bool or missing (an empty CSV field, NaN in pandas). */
export type Cell = string | number | boolean | null;

/**
 * Abstract column types, as `csv.ts` writes them for pandas. `float` columns keep a ".0" on whole
 * numbers, so pandas reads them as float64. `date`/`timestamp` values are ISO strings
 * ('2026-10-14', '2026-10-14 06:30:00').
 */
export type ColType = 'int' | 'float' | 'text' | 'bool' | 'date' | 'timestamp';

export interface ColumnDef {
	name: string;
	type: ColType;
	/** Foreign key as 'table.column'. */
	references?: string;
}

export interface TableDef {
	name: string;
	description: Localized;
	/** Primary key column(s). */
	primaryKey: string[];
	columns: ColumnDef[];
	rows: Cell[][];
}
