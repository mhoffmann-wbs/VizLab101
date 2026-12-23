// The Skerryholm dataset (PLAN.md → Dataset) as files for Python: `pd.read_csv('captures.csv')`.

import { skerryholm } from './skerryholm.ts';
import { csvFiles } from './csv.ts';

export { skerryholm };
export type { TableDef, ColumnDef, ColType, Cell } from './types.ts';

/** `captures.csv` → CSV text for every table: what `pd.read_csv` reads in the panel and in tests. */
export function datasetCsv(): Record<string, string> {
	return csvFiles(skerryholm);
}

/** File name → content, written into the Python working directory before every run. */
export function datasetFiles(): Record<string, string | Uint8Array> {
	return datasetCsv();
}
