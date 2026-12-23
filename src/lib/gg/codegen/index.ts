import type { ChartSpec } from '../spec.ts';
import { altair } from './altair.ts';
import type { Generated, Library } from './common.ts';
import { matplotlib } from './matplotlib.ts';
import { plotly } from './plotly.ts';
import { seaborn } from './seaborn.ts';

export type { Generated, Library } from './common.ts';
export const LIBRARIES: Library[] = ['matplotlib', 'seaborn', 'plotly', 'altair'];

/** The spec as code for one library. */
export function codegen(spec: ChartSpec, lib: Library): Generated {
	return { matplotlib, seaborn, plotly, altair }[lib](spec);
}
