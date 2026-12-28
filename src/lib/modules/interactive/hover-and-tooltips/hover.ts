// The hover label of `px.scatter(captures, x="wing_mm", y="mass_g", hover_name=…, hover_data=[…])`:
// all 4,499 captures in one trace (no colour, as in interactive/plotly-express), and the five birds
// the dataset plants as typing errors (data/skerryholm.ts: four decimal slips, one swapped pair).
// What px writes into the trace (plotly 7.3) is pinned against .venv in hover-and-tooltips.test.ts:
//  - Without hover_name / hover_data the hovertemplate names the two columns on x and y:
//    `wing_mm=%{x}<br>mass_g=%{y}<extra></extra>`. `<extra></extra>` empties the side box that
//    would show the trace's name.
//  - `hover_name="species"` puts the column into `hovertext` and the template opens with it, bold,
//    and an empty line: `<b>%{hovertext}</b><br><br>…`.
//  - `hover_data=[…]` puts those columns into `customdata`, in the list's order, and adds one line
//    `col=%{customdata[i]}` each, after x and y.
//  - The template "plotly" sets `hovermode="closest"`; the label's box takes the trace's colour.
// plotly.js fills the template in for the point under the pointer; `labelLines` does the same here.
import { skerryholm } from '#lib/data/index.ts';
import { DECIMAL_SLIPS, SWAPPED } from '#lib/data/skerryholm.ts';

const captures = skerryholm.find((t) => t.name === 'captures')!;
const col = (name: string) => captures.columns.findIndex((c) => c.name === name);

/** The columns the lesson offers for `hover_data`. */
export const EXTRA = ['ring', 'caught_at', 'ringer'] as const;
export type Extra = (typeof EXTRA)[number];
export const NAMES = ['none', 'species'] as const;
export type Name = (typeof NAMES)[number];

export interface Bird {
	capture_id: number;
	species: string;
	wing_mm: number;
	mass_g: number;
	ring: string;
	caught_at: string;
	ringer: string;
}

const KEYS = ['capture_id', 'species', 'wing_mm', 'mass_g', 'ring', 'caught_at', 'ringer'] as const;
const IDX = KEYS.map(col);

/** Every capture, in the order of captures.csv (the trace's order). */
export const BIRDS: Bird[] = captures.rows.map(
	(r) => Object.fromEntries(KEYS.map((k, i) => [k, r[IDX[i]]])) as unknown as Bird
);

/** Row indices of the five planted errors, in file order. */
export const SUSPECTS: number[] = [...DECIMAL_SLIPS, SWAPPED]
	.map((id) => BIRDS.findIndex((b) => b.capture_id === id))
	.sort((a, b) => a - b);

/** The trace's colour: the template's first colorway colour. */
export const TRACE_COLOUR = '#636efa';

export interface Choice {
	name: Name;
	/** `hover_data`, in the order it is listed. */
	data: Extra[];
}

/** The `hovertemplate` px writes for a choice. */
export function hovertemplate({ name, data }: Choice): string {
	const head = name === 'none' ? '' : '<b>%{hovertext}</b><br><br>';
	const extra = data.map((c, i) => `<br>${c}=%{customdata[${i}]}`).join('');
	return `${head}wing_mm=%{x}<br>mass_g=%{y}${extra}<extra></extra>`;
}

/** `customdata` of one point: its hover_data values, in the list's order. */
export const customdata = ({ data }: Choice, row: number) => data.map((c) => BIRDS[row][c]);

export interface LabelLine {
	text: string;
	bold: boolean;
}

/** The label plotly.js shows for one point: the template filled in, split at `<br>`. */
export function labelLines(choice: Choice, row: number): LabelLine[] {
	const b = BIRDS[row];
	const cd = customdata(choice, row);
	return hovertemplate(choice)
		.replace('<extra></extra>', '')
		.replace('%{hovertext}', b.species)
		.replace('%{x}', String(b.wing_mm))
		.replace('%{y}', String(b.mass_g))
		.replace(/%\{customdata\[(\d)\]\}/g, (_, i) => String(cd[Number(i)]))
		.split('<br>')
		.map((l) => ({ text: l.replace(/<\/?b>/g, ''), bold: l.startsWith('<b>') }));
}

/** Toggle one column in `hover_data`: off if listed, else appended (the list keeps its order). */
export const toggleExtra = (data: Extra[], c: Extra): Extra[] =>
	data.includes(c) ? data.filter((d) => d !== c) : [...data, c];

/** Every choice the lesson offers: 2 names × every ordered subset of EXTRA (16): 32. */
export function allChoices(): Choice[] {
	const orders: Extra[][] = [[]];
	const grow = (prefix: Extra[]) => {
		for (const c of EXTRA)
			if (!prefix.includes(c)) {
				orders.push([...prefix, c]);
				grow([...prefix, c]);
			}
	};
	grow([]);
	return NAMES.flatMap((name) => orders.map((data) => ({ name, data })));
}

/** The data's range (the plot fits it; the margin is the lesson's, see plotly-express/figure.ts). */
export const RANGE = {
	x: [Math.min(...BIRDS.map((b) => b.wing_mm)), Math.max(...BIRDS.map((b) => b.wing_mm))] as [
		number,
		number
	],
	y: [Math.min(...BIRDS.map((b) => b.mass_g)), Math.max(...BIRDS.map((b) => b.mass_g))] as [
		number,
		number
	]
};

// ---- The code ------------------------------------------------------------------------------------

export const PREAMBLE = String.raw`import pandas as pd
import plotly.express as px

captures = pd.read_csv("captures.csv")
`;

export function call({ name, data }: Choice): string {
	const args = ['captures', 'x="wing_mm"', 'y="mass_g"'];
	if (name !== 'none') args.push(`hover_name="${name}"`);
	if (data.length) args.push(`hover_data=[${data.map((c) => `"${c}"`).join(', ')}]`);
	const line = `fig = px.scatter(${args.join(', ')})`;
	if (line.length <= 88) return line;
	return `fig = px.scatter(\n    ${args.slice(0, 3).join(', ')},\n    ${args.slice(3).join(', ')},\n)`;
}

/** The lesson's code: it ends with `fig`, so the panel draws the figure with plotly.js. */
export function code(choice: Choice): string {
	return `${PREAMBLE}\n${call(choice)}\nfig\n`;
}
