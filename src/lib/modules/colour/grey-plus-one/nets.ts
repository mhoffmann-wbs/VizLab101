// Captures per month for each of the 12 nets: one line per net, from the grammar engine's render of
// `spec` (the four-library panel), so the lesson draws the numbers the Python panels draw. Reed nets
// (N07–N09) are open only from April to September. grey-plus-one.test.ts pins every number the text
// and the lesson state.
import type { ChartSpec } from '#lib/gg/spec.ts';
import { HIGHLIGHT_GREY } from '#lib/gg/spec.ts';
import { render } from '#lib/gg/render.ts';
import { TAB10 } from '#lib/viz/palettes.ts';

export { HIGHLIGHT_GREY };

/** The net the text is about: a reed net, the top line from May to August. */
export const HIGHLIGHT = 'N08';
/** The highlight's colour in the Python code: matplotlib's first colour (tab10 blue). */
export const HIGHLIGHT_COLOR = '#1f77b4';

/** The four-library panel: every net in grey, N08 in colour and on top; the title states the finding. */
export const spec: ChartSpec = {
	table: 'captures',
	derive: { as: 'month', month: 'caught_at' },
	mark: 'line',
	x: { field: 'month', type: 'quantitative' },
	y: { aggregate: 'count', type: 'quantitative', title: 'captures' },
	color: {
		field: 'net_id',
		type: 'nominal',
		highlight: { value: HIGHLIGHT, color: HIGHLIGHT_COLOR }
	},
	title: 'N08 catches the most birds from May to August'
};

const series = render(spec, { style: 'matplotlib' }).panels[0].series;

/** The nets, sorted. */
export const NETS: string[] = series.map((s) => s.group!).sort();

/** Each net's captures per month, [month, count], only for the months it was open. */
export const LINES: Record<string, { x: number; y: number }[]> = Object.fromEntries(
	series.map((s) => [s.group!, s.points])
);

/** March to November. */
export const MONTHS = [3, 4, 5, 6, 7, 8, 9, 10, 11];

/** The colour matplotlib's default cycle gives each net: tab10 has ten, so N11 and N12 start over. */
export const TAB10_OF: Record<string, string> = Object.fromEntries(
	NETS.map((n, i) => [n, TAB10[i % TAB10.length]])
);

/** The other net with the same tab10 colour, if any. */
export const twinOf = (net: string): string | undefined =>
	NETS.find((n) => n !== net && TAB10_OF[n] === TAB10_OF[net]);

const countIn = (net: string, month: number) => LINES[net].find((p) => p.x === month)?.y;

/**
 * The net's place among the nets open that month (1 = the top line; nets with the same count share
 * a place), or undefined when it was closed.
 */
export function placeIn(net: string, month: number): number | undefined {
	const c = countIn(net, month);
	if (c === undefined) return undefined;
	return 1 + NETS.filter((n) => (countIn(n, month) ?? -1) > c).length;
}

/** The months in which the net is the top line. */
export const leads = (net: string) => MONTHS.filter((m) => placeIn(net, m) === 1);

/** The net's best place and the first month it reaches it. */
export function best(net: string): { place: number; month: number } {
	let out = { place: Infinity, month: 0 };
	for (const m of MONTHS) {
		const p = placeIn(net, m);
		if (p !== undefined && p < out.place) out = { place: p, month: m };
	}
	return out;
}

/** The months the net was open. */
export const openMonths = (net: string) => LINES[net].map((p) => p.x);
