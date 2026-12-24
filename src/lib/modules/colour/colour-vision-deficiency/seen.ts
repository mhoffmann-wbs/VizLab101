// Three lines, one per migration strategy (captures per day through the season, centred 7-day means:
// change-over-time's days.ts), in the first three colours of each library's default palette or of
// seaborn's "colorblind" one, as people with protanopia or deuteranopia see them (lib/viz/cvd.ts).
// How far apart two colours look is CIEDE2000. colour-vision-deficiency.test.ts pins every number.
import type { Localized } from '#lib/i18n/langs.ts';
import type { ChartSpec } from '#lib/gg/spec.ts';
import { difference, simulate, VISIONS, type Vision } from '#lib/viz/cvd.ts';
import { PLOTLY, SEABORN_COLORBLIND, SEABORN_DEEP, TAB10, TABLEAU10 } from '#lib/viz/palettes.ts';
import { SMOOTH_BY, STRATEGIES, type Strategy } from '../../choosing/change-over-time/days.ts';

export { STRATEGIES, VISIONS, type Strategy, type Vision };

export type PaletteName = 'matplotlib' | 'deep' | 'plotly' | 'altair' | 'colorblind';
export const PALETTE_NAMES: PaletteName[] = [
	'matplotlib',
	'deep',
	'plotly',
	'altair',
	'colorblind'
];

/** Each palette's first three colours, given to the strategies in sorted order (as every library does). */
export const PALETTES: Record<PaletteName, string[]> = {
	matplotlib: TAB10.slice(0, 3),
	deep: SEABORN_DEEP.slice(0, 3),
	plotly: PLOTLY.slice(0, 3),
	altair: TABLEAU10.slice(0, 3),
	colorblind: SEABORN_COLORBLIND.slice(0, 3)
};

export const PALETTE_LABELS: Record<PaletteName, Localized> = {
	matplotlib: { en: 'matplotlib (tab10)', de: 'matplotlib (tab10)' },
	deep: { en: 'seaborn "deep"', de: 'seaborn „deep“' },
	plotly: { en: 'plotly', de: 'plotly' },
	altair: { en: 'Altair (tableau10)', de: 'Altair (tableau10)' },
	colorblind: { en: 'seaborn "colorblind"', de: 'seaborn „colorblind“' }
};

/** The colour each strategy gets, as someone with this vision sees it. */
export function seen(palette: PaletteName, vision: Vision): Record<Strategy, string> {
	return Object.fromEntries(
		STRATEGIES.map((s, i) => [s, simulate(PALETTES[palette][i], vision)])
	) as Record<Strategy, string>;
}

export interface Pair {
	a: Strategy;
	b: Strategy;
	/** CIEDE2000 between the two colours as seen. */
	dE: number;
}

/** The three pairs of strategies and how far apart their colours look. */
export function pairs(palette: PaletteName, vision: Vision): Pair[] {
	const c = seen(palette, vision);
	const out: Pair[] = [];
	for (let i = 0; i < STRATEGIES.length; i++)
		for (let j = i + 1; j < STRATEGIES.length; j++) {
			const [a, b] = [STRATEGIES[i], STRATEGIES[j]];
			out.push({ a, b, dE: difference(c[a], c[b]) });
		}
	return out;
}

/** The closest pair: the one that decides whether the chart can be read. */
export const closest = (palette: PaletteName, vision: Vision): Pair =>
	pairs(palette, vision).reduce((m, p) => (p.dE < m.dE ? p : m));

/**
 * The lesson's rule of thumb: below this the two lines are hard to tell apart. On thin lines and
 * small legend swatches colours look closer than in large patches, so a difference the eye notices
 * side by side (about 2) is far too small.
 */
export const HARD = 10;

/** The 7-day means as points (x: day index from 15 March). */
export const LINES = Object.fromEntries(
	STRATEGIES.map((s) => [s, SMOOTH_BY[s].flatMap((y, x) => (y === null ? [] : [{ x, y }]))])
) as Record<Strategy, { x: number; y: number }[]>;

/** Each line's highest point: where a direct label goes. */
export const PEAKS = Object.fromEntries(
	STRATEGIES.map((s) => [s, LINES[s].reduce((a, p) => (p.y > a.y ? p : a))])
) as Record<Strategy, { x: number; y: number }>;

/** The four-library panel: captures per month by strategy, in seaborn's "colorblind" colours. */
export const spec: ChartSpec = {
	table: 'captures',
	lookup: { table: 'species', on: 'species', key: 'code', field: 'strategy' },
	derive: { as: 'month', month: 'caught_at' },
	mark: 'line',
	x: { field: 'month', type: 'quantitative' },
	y: { aggregate: 'count', type: 'quantitative' },
	color: { field: 'strategy', type: 'nominal', palette: PALETTES.colorblind },
	title: 'Captures per month by strategy'
};
