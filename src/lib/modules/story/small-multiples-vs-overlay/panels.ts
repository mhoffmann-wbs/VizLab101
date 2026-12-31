// Captures per month for the 12 nets (colour/grey-plus-one's LINES, from the grammar engine's render)
// with each net's habitat from the nets table: three nets per habitat, numbered in habitat order, so
// a grid three panels wide has a row per habitat. small-multiples-vs-overlay.test.ts pins every
// number the text and the lesson state against pandas in .venv.
import { skerryholm } from '#lib/data/index.ts';
import { LINES, MONTHS, NETS, TAB10_OF, leads } from '../../colour/grey-plus-one/nets.ts';

export { LINES, MONTHS, NETS, TAB10_OF, leads };
export { MONTH_NAMES } from '../../choosing/composition/months.ts';

export const VIEWS = ['overlay', 'panels', 'context'] as const;
export type View = (typeof VIEWS)[number];

export type Habitat = 'garden' | 'dune' | 'reed' | 'scrub';
export const HABITATS: Habitat[] = ['garden', 'dune', 'reed', 'scrub'];

const nets = skerryholm.find((t) => t.name === 'nets')!;
const col = (name: string) => nets.columns.findIndex((c) => c.name === name);
export const HABITAT_OF: Record<string, Habitat> = Object.fromEntries(
	nets.rows.map((r) => [r[col('net_id')] as string, r[col('habitat')] as Habitat])
);

/** The nets of one habitat, in order. */
export const netsIn = (h: Habitat) => NETS.filter((n) => HABITAT_OF[n] === h);

/** A net's captures in one month (undefined while it was closed). */
export const countIn = (net: string, month: number) => LINES[net].find((p) => p.x === month)?.y;

/** The net's largest month: [month, count]. */
export function peak(net: string): [number, number] {
	const p = LINES[net].reduce((a, b) => (b.y > a.y ? b : a));
	return [p.x, p.y];
}

/** The shared y axis of every panel: up to the largest month of any net. */
export const Y_MAX = Math.max(...NETS.map((n) => peak(n)[1]));
/** Where the lesson's shared y axis ends. */
export const Y_TOP = 320;
