// Captures per net and month, April to September (12 × 6 cells), from the grammar engine's render of
// `spec` (the four-library panel), so the lesson labels the numbers the Python panels draw. Each cell
// has its colour as matplotlib/seaborn draw it (viridis' floats) and as plotly.js does (its ten stops,
// blended in RGB), and for each text rule the label's colour and its contrast with the cell.
// contrast-and-labels.test.ts pins every number the text and the lesson state.
import type { ChartSpec } from '#lib/gg/spec.ts';
import { cellColor, render } from '#lib/gg/render.ts';
import {
	AA_LARGE,
	AA_TEXT,
	contrastRatio,
	luminance,
	textColor,
	toHex,
	type TextRule
} from '#lib/viz/contrast.ts';
import { PLOTLY_VIRIDIS, sampleStops } from '#lib/viz/palettes.ts';

/** The four-library panel: every cell labelled, each library choosing (or told) the text colour. */
export const spec: ChartSpec = {
	table: 'captures',
	derive: { as: 'month', month: 'caught_at' },
	filter: { field: 'month', oneOf: [4, 5, 6, 7, 8, 9] },
	mark: 'rect',
	x: { field: 'month', type: 'ordinal' },
	y: { field: 'net_id', type: 'nominal' },
	color: { aggregate: 'count', type: 'quantitative', title: 'captures' },
	annotate: true,
	title: 'Captures per net and month'
};

const rendered = render(spec, { style: 'matplotlib' });

/** April to September. */
export const MONTHS = rendered.x.domain as string[];
/** N01 to N12, top to bottom. */
export const NETS = rendered.y.domain as string[];
/** The lowest and highest count: viridis' two ends. */
export const RANGE = rendered.colorbar!.domain;

export interface Cell {
	net: string;
	month: string;
	value: number;
	/** The cell as matplotlib and seaborn colour it: viridis' floats, and as hex. */
	rgb: readonly [number, number, number];
	hex: string;
	/** The cell as plotly.js colours it. */
	plotly: string;
}

export const CELLS: Cell[] = rendered.panels[0].cells.map((c) => {
	const rgb = cellColor(rendered, c.value);
	const t = (c.value - RANGE[0]) / (RANGE[1] - RANGE[0]);
	return {
		net: c.y,
		month: c.x,
		value: c.value,
		rgb,
		hex: toHex(rgb),
		plotly: sampleStops(PLOTLY_VIRIDIS, t)
	};
});

/** The cell's colour as the rule's library draws it (plotly.js its own; the others matplotlib's). */
export const background = (cell: Cell, rule: TextRule) =>
	rule === 'plotly' ? cell.plotly : cell.rgb;

/** The label's colour under a rule. */
export const labelColor = (cell: Cell, rule: TextRule) => textColor(rule, background(cell, rule));

/** The label's contrast with its cell under a rule. */
export const ratio = (cell: Cell, rule: TextRule) =>
	contrastRatio(background(cell, rule), labelColor(cell, rule));

/** The cell's luminance as the rule's library draws it. */
export const cellLuminance = (cell: Cell, rule: TextRule) => luminance(background(cell, rule));

/** How a rule does on the 72 cells: labels below 4.5:1 and 3:1, and the worst one. */
export function summary(rule: TextRule) {
	const rs = CELLS.map((c) => ratio(c, rule));
	const worst = CELLS[rs.indexOf(Math.min(...rs))];
	return {
		belowText: rs.filter((r) => r < AA_TEXT).length,
		belowLarge: rs.filter((r) => r < AA_LARGE).length,
		worst,
		worstRatio: Math.min(...rs)
	};
}
