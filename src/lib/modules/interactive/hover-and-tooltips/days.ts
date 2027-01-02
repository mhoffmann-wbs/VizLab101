// The second example: the captures per day of the three migration strategies, as px.line draws
// them (examples.lines). The same table the Python builds: captures joined to species.strategy,
// counted per calendar day, a 0 where a strategy caught nothing on a day that had captures.
// What plotly.js writes into the hover for each mode and label was read off the figure in headless
// Chrome (plotly.js 4.4, see hover-and-tooltips.test.ts): a date axis shows "Oct 14, 2026" by
// default, `hoverformat` / `%{x|…}` take a d3 time format, and `tip` rebuilds the texts.
import { skerryholm } from '#lib/data/index.ts';

export const STRATEGIES = ['long-distance', 'resident', 'short-distance'] as const;
export type Strategy = (typeof STRATEGIES)[number];
export const MODES = ['closest', 'x', 'x unified'] as const;
export type Mode = (typeof MODES)[number];
export const LABELS = ['default', 'format'] as const;
export type LabelKind = (typeof LABELS)[number];

/** `stroke-dasharray` of px's `line_dash="strategy"`: solid, dot, dash (pinned in the test). */
export const DASH: Record<Strategy, string | undefined> = {
	'long-distance': undefined,
	resident: '2 3',
	'short-distance': '7 4'
};
/** The lesson's line colours (theme series, not plotly's). */
export const COLOUR: Record<Strategy, string> = {
	'long-distance': 'var(--series-1)',
	resident: 'var(--series-2)',
	'short-distance': 'var(--series-3)'
};

const captures = skerryholm.find((t) => t.name === 'captures')!;
const species = skerryholm.find((t) => t.name === 'species')!;
const col = (t: typeof captures, name: string) => t.columns.findIndex((c) => c.name === name);
const strategyOf = new Map(
	species.rows.map((r) => [
		r[col(species, 'code')] as string,
		r[col(species, 'strategy')] as Strategy
	])
);
const iSpecies = col(captures, 'species');
const iAt = col(captures, 'caught_at');

export interface Day {
	/** "2026-10-14" */
	iso: string;
	/** Days since the first day of the season, the x position. */
	n: number;
	/** Captures per strategy, in STRATEGIES' order. */
	count: number[];
}

const DAY_MS = 86_400_000;
const utc = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));

const tally = new Map<string, number[]>();
for (const r of captures.rows) {
	const iso = String(r[iAt]).slice(0, 10);
	const row = tally.get(iso) ?? [0, 0, 0];
	row[STRATEGIES.indexOf(strategyOf.get(r[iSpecies] as string)!)]++;
	tally.set(iso, row);
}
const isos = [...tally.keys()].sort();
const first = utc(isos[0]);
/** Every day with at least one capture (the days without one are not in the figure). */
export const DAYS: Day[] = isos.map((iso) => ({
	iso,
	n: (utc(iso) - first) / DAY_MS,
	count: tally.get(iso)!
}));
export const SEASON = {
	first: isos[0],
	last: isos[isos.length - 1],
	span: (utc(isos[isos.length - 1]) - first) / DAY_MS
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthOf = (iso: string) => MONTHS[+iso.slice(5, 7) - 1];
/** `%d %b`: "14 Oct". */
export const dayMonth = (iso: string) => `${iso.slice(8, 10)} ${monthOf(iso)}`;
/** plotly.js' default hover date: "Oct 14, 2026". */
export const plotlyDate = (iso: string) =>
	`${monthOf(iso)} ${+iso.slice(8, 10)}, ${iso.slice(0, 4)}`;

/** The first of each month from April to November, as days since the start. */
export const MONTH_TICKS: { n: number; label: string }[] = [3, 4, 5, 6, 7, 8, 9, 10].map((m) => ({
	n: (Date.UTC(2026, m, 1) - first) / DAY_MS,
	label: MONTHS[m]
}));

export interface Box {
	/** Which line it belongs to. */
	strategy: Strategy;
	lines: string[];
	/** plotly.js' side label (`<extra>`), next to the box. */
	extra?: string;
}
export interface Tip {
	/** The header: the x axis' hover box (x modes). */
	header?: string;
	boxes: Box[];
	/** `x unified` draws one box: the header and the traces' lines. */
	unified: boolean;
}

/** The default `hovertemplate` px writes, filled in for one trace. */
const pxLines = (s: Strategy, iso: string, v: number) => [
	`strategy=${s}`,
	`day=${plotlyDate(iso)}`,
	`captures=${v}`
];

/** What plotly.js shows for day `d` and (in `closest`) for the line `s`. */
export function tip(mode: Mode, label: LabelKind, d: Day, s: Strategy): Tip {
	const value = (k: Strategy) => d.count[STRATEGIES.indexOf(k)];
	const box = (k: Strategy): Box =>
		label === 'default'
			? { strategy: k, lines: pxLines(k, d.iso, value(k)) }
			: { strategy: k, lines: [`${dayMonth(d.iso)}: ${value(k)}`], extra: k };
	if (mode === 'closest') return { boxes: [box(s)], unified: false };
	if (mode === 'x')
		return { header: plotlyDate(d.iso), boxes: STRATEGIES.map(box), unified: false };
	// x unified: with the default template each trace's text is px's; with "format" it is `%{y}`
	// and the x axis' hoverformat (the header), which plotly.js joins to "name : value".
	if (label === 'default')
		return { header: plotlyDate(d.iso), boxes: STRATEGIES.map(box), unified: true };
	return {
		header: dayMonth(d.iso),
		boxes: STRATEGIES.map((k) => ({ strategy: k, lines: [`${k} : ${value(k)}`] })),
		unified: true
	};
}

/** The Python the choice stands for (the lines the lesson shows under the chart). */
export function code(mode: Mode, label: LabelKind): string {
	const out = [`fig.update_layout(hovermode="${mode}")`];
	if (label === 'format') {
		if (mode === 'x unified') {
			out.push('fig.update_traces(hovertemplate="%{y}")');
			out.push('fig.update_xaxes(hoverformat="%d %b")');
		} else {
			out.push(
				'fig.update_traces(hovertemplate="%{x|%d %b}: %{y}<extra>%{fullData.name}</extra>")'
			);
		}
	}
	return out.join('\n');
}
