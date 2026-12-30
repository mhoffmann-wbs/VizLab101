// The paper test: the five planted errors of interactive/hover-and-tooltips (hover.ts) in one
// px.scatter of all 4,499 captures, and four things that can carry them to a reader: the hover label
// (hover_name + hover_data), a title that states the finding, a highlight (grey + one, as in
// colour/grey-plus-one) and an annotation per bird (`fig.add_annotation`). Read on a screen, the
// label answers the pointer; read on paper (a PDF, a slide, a screenshot) it doesn't, and only what
// is drawn stays. What px and add_annotation write is pinned in when-interactive-helps.test.ts:
//  - `(wing_mm < 100) & (mass_g > 50)` selects exactly the five (every other bird under 100 mm
//    weighs 30.7 g at most), in file order ROBIN, REEWA, WILWA, LESWH, YEBWA.
//  - `update_traces(marker_color=…)` with a Series of plotly's named colours: crimson (#dc143c) for
//    the five, darkgrey (#a9a9a9) for the rest; the trace stays one `scattergl` in row order.
//  - The template "plotly" draws annotations with a plain line (`arrowhead=0`, width 1, #2a3f5f).
//    `ax`/`ay` move the text that many px from the point (y down); `xanchor="left"` puts the text's
//    left edge there, vertically centred (yanchor "auto" with an arrow). plotly places nothing for
//    you: REEWA (131 g) and LESWH (126 g) lie 5 g apart, so their offsets go up and down by hand, and
//    WILWA's text would run into YEBWA (55 mm) on the same 63 g, so it goes below.
import { BIRDS, SUSPECTS, type Bird } from '../hover-and-tooltips/hover.ts';

export { BIRDS, SUSPECTS };

export const MEDIA = ['screen', 'paper'] as const;
export type Medium = (typeof MEDIA)[number];

export const CARRIERS = ['hover', 'title', 'highlight', 'annotate'] as const;
export type Carrier = (typeof CARRIERS)[number];

export type Carriers = Record<Carrier, boolean>;

export const TITLE = "Five of the 4,499 captures can't be right";
/** plotly's named colours, as the code spells them. */
export const HIGHLIGHT = { error: 'crimson', rest: 'darkgrey' } as const;
export const HEX = { crimson: '#dc143c', darkgrey: '#a9a9a9' } as const;
/** The template's first colorway colour: the trace without a highlight. */
export const TRACE_COLOUR = '#636efa';

/** Text offsets in px from each point (plotly's ax, ay: y down), in file order; placed by hand. */
export const OFFSETS: [number, number][] = [
	[40, 0],
	[40, -12],
	[20, 24],
	[40, 12],
	[40, 0]
];

export const isError = (b: Bird) => b.wing_mm < 100 && b.mass_g > 50;

export interface Note {
	row: number;
	text: string;
	ax: number;
	ay: number;
}

/** The annotations add_annotation writes, in file order. */
export const NOTES: Note[] = SUSPECTS.map((row, i) => ({
	row,
	text: `${BIRDS[row].species} ${BIRDS[row].ring}`,
	ax: OFFSETS[i][0],
	ay: OFFSETS[i][1]
}));

/** Every carrier combination: 16. */
export function allCarriers(): Carriers[] {
	return Array.from(
		{ length: 16 },
		(_, k) => Object.fromEntries(CARRIERS.map((c, i) => [c, Boolean(k & (1 << i))])) as Carriers
	);
}

// ---- What the reader gets --------------------------------------------------------------------------

/** How each of the three questions is answered: by the page, by the pointer, or not at all. */
export type Answer = 'page' | 'pointer' | 'none';

export interface Reading {
	/** Can the reader tell the five apart from the rest at a glance? */
	spot: Answer;
	/** Does anything say what they are (errors, not rare birds)? */
	meaning: Answer;
	/** Can the reader name each entry (species and ring)? */
	which: Answer;
}

/**
 * What a reader can get from the chart. The five lie apart in any version, but only the highlight
 * (or a label next to each) singles them out; only the title says what they are; species and ring come
 * from an annotation on the page, or from the hover label on a screen, one point at a time.
 */
export function reading(medium: Medium, c: Carriers): Reading {
	return {
		spot: c.highlight || c.annotate ? 'page' : 'none',
		meaning: c.title ? 'page' : 'none',
		which: c.annotate ? 'page' : c.hover && medium === 'screen' ? 'pointer' : 'none'
	};
}

// ---- The code --------------------------------------------------------------------------------------

export const PREAMBLE = String.raw`import pandas as pd
import plotly.express as px

captures = pd.read_csv("captures.csv")
`;

/** The lesson's code for a choice of carriers (the medium changes nothing in it). */
export function code(c: Carriers): string {
	const lines: string[] = [PREAMBLE];
	if (c.highlight || c.annotate)
		lines.push(
			'captures["error"] = (captures.wing_mm < 100) & (captures.mass_g > 50)',
			...(c.annotate ? ['errors = captures[captures.error]'] : []),
			''
		);
	const args = ['captures, x="wing_mm", y="mass_g"'];
	if (c.hover) args.push('hover_name="species", hover_data=["ring", "caught_at"]');
	if (c.title) args.push(`title="${TITLE}"`);
	lines.push(
		args.length === 1
			? `fig = px.scatter(${args[0]})`
			: `fig = px.scatter(\n${args.map((a) => `    ${a},`).join('\n')}\n)`
	);
	if (c.highlight)
		lines.push(
			`fig.update_traces(marker_color=captures.error.map({True: "${HIGHLIGHT.error}", False: "${HIGHLIGHT.rest}"}))`
		);
	if (c.annotate)
		lines.push(
			`offsets = [${OFFSETS.map(([x, y]) => `(${x}, ${y})`).join(', ')}]  # px, placed by hand`,
			'for r, (ax, ay) in zip(errors.itertuples(), offsets):',
			'    fig.add_annotation(x=r.wing_mm, y=r.mass_g, text=f"{r.species} {r.ring}",',
			'                       ax=ax, ay=ay, xanchor="left")'
		);
	lines.push('fig', '');
	return lines.join('\n');
}
