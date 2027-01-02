// The net-months as a funnel plot: each net's captures in each month (99 cells, 12 nets × up to 9
// months, the reed nets from April to September) against what its habitat caught that month per
// net-hour, times the net's own hours: `expected = habitat captures / habitat hours × hours`. A count of
// captures varies about like a Poisson count, with standard deviation sqrt(expected), so the ratio
// captures / expected has a standard error of 1 / sqrt(expected): the cells that caught little (few
// expected captures, not few hours) scatter widest. The funnel is 1 ± k / sqrt(expected) for k = 2
// and 3 (normal approximation; the lower edge stops at 0). The dune, garden and scrub nets stay
// inside it as chance would have it; the reed net N08 does not. normalise-first.test.ts pins every
// number against pandas in .venv.
import { column } from '#lib/data/index.ts';
import type { Habitat } from './rates.ts';

export const MONTHS = [3, 4, 5, 6, 7, 8, 9, 10, 11] as const;
export interface Cell {
	net: string;
	habitat: Habitat;
	month: number;
	hours: number;
	captures: number;
	/** Captures per 100 net-hours. */
	rate: number;
	/** What the net's habitat caught that month per net-hour, times this net's hours. */
	expected: number;
	/** captures / expected: 1 = as its habitat caught that month. */
	ratio: number;
	/** (captures - expected) / sqrt(expected). */
	z: number;
}

const monthOf = (s: unknown) => Number(String(s).slice(5, 7));

export const CELLS: Cell[] = (() => {
	const nets = column('nets', 'net_id') as string[];
	const habitats = column('nets', 'habitat') as Habitat[];
	const habitatOf = new Map(nets.map((id, i) => [id, habitats[i]]));
	const key = (net: string, m: number) => `${net}|${m}`;
	const hours = new Map<string, number>();
	const effNet = column('effort', 'net_id') as string[];
	const effDate = column('effort', 'date');
	const effHours = column('effort', 'net_hours') as number[];
	effNet.forEach((id, i) => {
		const k = key(id, monthOf(effDate[i]));
		hours.set(k, (hours.get(k) ?? 0) + effHours[i]);
	});
	const caught = new Map<string, number>();
	const capNet = column('captures', 'net_id') as string[];
	const capAt = column('captures', 'caught_at');
	capNet.forEach((id, i) => {
		const k = key(id, monthOf(capAt[i]));
		caught.set(k, (caught.get(k) ?? 0) + 1);
	});
	const keys = nets.flatMap((net) => MONTHS.map((m) => key(net, m))).filter((k) => hours.has(k));
	const hab = (k: string) => habitatOf.get(k.split('|')[0])!;
	const mon = (k: string) => Number(k.split('|')[1]);
	const H = new Map<string, number>();
	const C = new Map<string, number>();
	for (const k of keys) {
		const g = `${hab(k)}|${mon(k)}`;
		H.set(g, (H.get(g) ?? 0) + hours.get(k)!);
		C.set(g, (C.get(g) ?? 0) + (caught.get(k) ?? 0));
	}
	return keys.map((k) => {
		const g = `${hab(k)}|${mon(k)}`;
		const h = hours.get(k)!;
		const c = caught.get(k) ?? 0;
		const expected = (C.get(g)! / H.get(g)!) * h;
		return {
			net: k.split('|')[0],
			habitat: hab(k),
			month: mon(k),
			hours: h,
			captures: c,
			rate: (100 * c) / h,
			expected,
			ratio: c / expected,
			z: (c - expected) / Math.sqrt(expected)
		};
	});
})();

/** The funnel's edges at `k` standard errors around 1, for a cell with `expected` captures. */
export const limits = (expected: number, k: number): [number, number] => [
	Math.max(0, 1 - k / Math.sqrt(expected)),
	1 + k / Math.sqrt(expected)
];

/** Cells further than `k` standard errors from 1. */
export const outside = (k: number, cells: Cell[] = CELLS) => cells.filter((c) => Math.abs(c.z) > k);

export const CELL_GROUPS = {
	none: () => [] as Cell[],
	reedApril: () => CELLS.filter((c) => c.habitat === 'reed' && c.month === 4),
	duneSummer: () => CELLS.filter((c) => c.habitat === 'dune' && (c.month === 6 || c.month === 7)),
	n08: () => CELLS.filter((c) => c.net === 'N08')
};
export type CellGroup = keyof typeof CELL_GROUPS;

/** Standard deviation of z (n - 1, as pandas' `std`) over the cells of one habitat: near 1 = chance alone. */
export const zSpread = (h: Habitat) => {
	const z = CELLS.filter((c) => c.habitat === h).map((c) => c.z);
	const mean = z.reduce((a, b) => a + b, 0) / z.length;
	return Math.sqrt(z.reduce((a, b) => a + (b - mean) ** 2, 0) / (z.length - 1));
};

export const range = (v: number[]) => [Math.min(...v), Math.max(...v)] as const;
