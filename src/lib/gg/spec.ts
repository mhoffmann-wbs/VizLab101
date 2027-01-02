// The grammar of graphics as data: one ChartSpec says which table, which mark, and which column goes on
// which channel (with an optional stat: aggregate or bin). render.ts draws it with lib/viz; codegen/
// writes it for matplotlib, seaborn, plotly and Altair; crosscheck.test.ts runs that code in .venv and
// compares the figures' structure (figspec) with what render.ts drew.

/** Measurement level of a field, as Vega-Lite names it. */
export type FieldType = 'quantitative' | 'nominal' | 'ordinal' | 'temporal';
export type Aggregate = 'count' | 'sum' | 'mean' | 'median';
export type MarkType = 'point' | 'line' | 'bar' | 'rect' | 'boxplot' | 'density' | 'ecdf';

/**
 * Marks that summarise one quantitative column on x themselves: a box per group on y (`boxplot`), a
 * kernel density estimate (`density`, seaborn's: Scott's rule, 3 bandwidths past the data, 200 points)
 * or the share of values up to each x (`ecdf`). For density and ecdf, y names the computed value and
 * has no field.
 */
export const DISTRIBUTION_MARKS: MarkType[] = ['boxplot', 'density', 'ecdf'];
/**
 * The point shapes of a shape channel, given to its categories in sorted order (GGChart draws the
 * same ones next to colour, so colour is never the only signal). Each library has its own name for
 * each, and its own default order: the code states the shapes.
 */
export const SHAPES = ['circle', 'triangle', 'square', 'diamond', 'cross'] as const;
export type ShapeName = (typeof SHAPES)[number];
export type TableName = 'species' | 'nets' | 'captures' | 'effort' | 'weather' | 'recoveries';

export interface Channel {
	/** Column name; left out for `aggregate: 'count'`. */
	field?: string;
	type: FieldType;
	/** Axis or legend title; default from `defaultTitle`. */
	title?: string;
}

export interface PositionChannel extends Channel {
	aggregate?: Aggregate;
	/**
	 * Equal bins of width `step` starting at `start` (default: the multiple of `step` at or below the
	 * minimum). `start` must be a multiple of `step`: Vega puts every bin edge on one.
	 */
	bin?: { step: number; start?: number };
	scale?: { type?: 'linear' | 'log'; zero?: boolean };
	/**
	 * Bars with colour, on the value channel. By default the colours stack; `normalize` scales each bar
	 * to 1, so the segments show shares of the bar (a 100 % stacked bar); `group` puts them side by
	 * side instead, each from 0 (grouped or dodged bars: Altair `xOffset`, plotly `barmode="group"`,
	 * seaborn's `hue` with `dodge`). Every colour keeps its slot in every category, in sorted order left
	 * to right, so a category without one leaves a gap.
	 */
	stack?: 'normalize' | 'group';
	/**
	 * Bar charts, on the category channel: order the bars by their value instead of by name
	 * (descending: the largest first, i.e. left, or at the top of horizontal bars), or in the order
	 * of a list that names every category once (Vega-Lite's sort array; e.g. the compass, N to NW).
	 */
	sort?: 'ascending' | 'descending' | (string | number)[];
}

export interface ColorChannel extends Channel {
	/** Only for rect: the value each cell shows. */
	aggregate?: Aggregate;
	/**
	 * Discrete colour: the colours (hex) of the categories in sorted order, stated in every library's
	 * code. Without it each library uses its own default cycle (matplotlib tab10, plotly's, Vega's
	 * tableau10), which GGChart doesn't imitate.
	 */
	palette?: string[];
	/**
	 * Lines only, "grey plus one": the line of one category (`value`) in `color`, every other one in
	 * `HIGHLIGHT_GREY`. The grey lines are drawn first, the highlighted one last, so it lies on top.
	 * No legend: the title (or a label at the line) names the one.
	 */
	highlight?: { value: string; color: string };
}

/** The grey of the lines a highlight leaves in the background. */
export const HIGHLIGHT_GREY = '#bbbbbb';

/**
 * A column looked up in another table by key, as `df[field] = df[on].map(other.set_index(key)[field])`:
 * e.g. each capture's `strategy` from `species` (captures.species = species.code).
 */
export interface Lookup {
	table: TableName;
	on: string;
	key: string;
	field: string;
}

/**
 * A column computed from a date column: its month, 1–12 (`df[as] = df[month].dt.month`), its day of
 * the month, 1–31 (`df[as] = df[dayOfMonth].dt.day`; with the month, the two axes of a calendar), its
 * day, the date at midnight (`df[as] = df[day].dt.normalize()`; temporal, one value per calendar
 * day), or its time of day in hours (`df[as] = df[hour].dt.hour + df[hour].dt.minute / 60`; 8:30 is
 * 8.5, quantitative).
 */
export type Derived =
	| { as: string; month: string }
	| { as: string; dayOfMonth: string }
	| { as: string; day: string }
	| { as: string; hour: string };

/** The date column a derived column is computed from. */
export const derivedFrom = (d: Derived) =>
	'month' in d ? d.month : 'dayOfMonth' in d ? d.dayOfMonth : 'day' in d ? d.day : d.hour;

/** The spec's derived columns as a list, in the order they are computed. */
export const derivesOf = (spec: ChartSpec): Derived[] =>
	spec.derive ? (Array.isArray(spec.derive) ? spec.derive : [spec.derive]) : [];

/**
 * One mark of a layered chart: points, or the fitted straight line (`fit`). Every layer draws the
 * same rows on the same x and y.
 */
export interface Layer {
	mark: 'point' | 'line';
	fit?: 'linear';
	/** The layer's colour (hex), stated in every library's code; otherwise each library's default. */
	color?: string;
}

export interface ChartSpec {
	table: TableName;
	/** Added before the filters: a column from another table, then a computed one. */
	lookup?: Lookup;
	derive?: Derived | Derived[];
	/** Keep only the rows that pass every filter, applied in order. */
	filter?: Filter | Filter[];
	mark: MarkType;
	x: PositionChannel;
	y: PositionChannel;
	color?: ColorChannel;
	/**
	 * Points only, on the colour's field: each category also gets its own shape (`SHAPES`), a
	 * redundant encoding that still reads without colour.
	 */
	shape?: Channel;
	/** Small multiples: one panel per value, side by side. */
	column?: Channel;
	/**
	 * Facets only: `y: 'independent'` gives each panel its own y scale, fitted to its own data
	 * (Altair `resolve_scale`, matplotlib without `sharey`, seaborn `facet_kws`, plotly
	 * `matches=None`). By default the panels share one y scale, so heights compare across them.
	 */
	resolve?: { y: 'independent' };
	/**
	 * Lines only, a smoothing stat: instead of joining the rows, the least-squares straight line
	 * through them (y = a + b·x), drawn across the x range of the data. Two numbers, a and b, are all
	 * the mark gets.
	 */
	fit?: 'linear';
	/**
	 * A layered chart: its marks from the bottom up, each drawn on top of the ones before, all on the
	 * same data, x and y (`mark` repeats the first one's; `fit` goes on the layer). The layers share
	 * the scales: the axes span every layer's values. For now points and a fitted line, each at most
	 * once, without colour, facets, shape or aggregates.
	 */
	layer?: Layer[];
	/**
	 * Bar charts only (categories on x, a count or sum on y, without colour, facets or aspect): polar
	 * coordinates. x becomes the angle: one equal sector per category, the first centred on north,
	 * the others clockwise. y becomes the radius, linear from the centre, so a wedge's area grows
	 * with the square of its value. matplotlib (`projection="polar"`), plotly (`bar_polar`) and
	 * Altair (`mark_arc`) draw it; seaborn draws on Cartesian axes only.
	 */
	coord?: 'polar';
	/**
	 * Points only: the opacity of each dot, 0–1 (filled dots in every library; Altair's default
	 * point is hollow). Overlapping dots add up, so dense regions look darker.
	 */
	opacity?: number;
	/**
	 * The plotting area's width divided by its height (the frame inside the axes, not the figure).
	 * Each library is sized so it draws that frame: `plotSizes`. Without it each uses its default.
	 */
	aspect?: number;
	/**
	 * Rect only: each cell shows its value (a count as a whole number, a mean to one decimal) in a
	 * text colour that contrasts with the cell. seaborn (`annot=True`) and plotly.js (`text_auto`)
	 * pick that colour by their own rules; for matplotlib and Altair the code states one: black above
	 * luminance 0.179, white below (`textColor` in lib/viz/contrast.ts, rule "best").
	 */
	annotate?: boolean;
	title?: string;
}

/**
 * The plotting area each library gets for an aspect ratio. matplotlib: `set_box_aspect` fixes the
 * frame, a figure 8 inches wide and just tall enough for it keeps the white space small. plotly: the
 * figure size in px, with margins set to plotly.js's defaults (80 left and right, 100 top, 80 bottom;
 * plotly express changes the top one) around a 640 px wide frame. Altair: `width` and `height` are the frame itself (a 600 px wide one).
 */
export function plotSizes(aspect: number) {
	const frame = Math.round(640 / aspect);
	return {
		matplotlib: { figsize: [8, Math.round((8 / aspect + 0.8) * 10) / 10] as [number, number] },
		plotly: { width: 640 + 160, height: frame + 180, frame: [640, frame] as [number, number] },
		altair: { width: 600, height: Math.round(600 / aspect) }
	};
}

/**
 * A row filter: `field` is one of `oneOf` (`df[df[field].isin(oneOf)]`), below `lt`
 * (`df[df[field] < lt]`) or above `gt` (`df[df[field] > gt]`; a missing value is dropped by both, as
 * pandas compares NaN as False).
 */
export type Filter =
	| { field: string; oneOf: (string | number)[] }
	| { field: string; lt: number }
	| { field: string; gt: number };

/** A spec's layers from the bottom up; a plain spec is one layer, its own mark. */
export const layersOf = (spec: ChartSpec): Layer[] =>
	spec.layer ?? [{ mark: spec.mark as Layer['mark'], ...(spec.fit ? { fit: spec.fit } : {}) }];

/** One layer as a spec of its own (the same data and encodings, that layer's mark). */
export function layerSpec(spec: ChartSpec, l: Layer): ChartSpec {
	const out: ChartSpec = { ...spec, mark: l.mark };
	delete out.layer;
	delete out.fit;
	if (l.fit) out.fit = l.fit;
	// (opacity is the points')
	if (l.mark !== 'point') delete out.opacity;
	return out;
}

/** The spec's filters as a list. */
export const filtersOf = (spec: ChartSpec): Filter[] =>
	spec.filter ? (Array.isArray(spec.filter) ? spec.filter : [spec.filter]) : [];

export const isDiscrete = (c: Channel) => c.type === 'nominal' || c.type === 'ordinal';

/** The y title of a spec: density and ecdf name their computed value. */
export function yTitle(spec: ChartSpec): string {
	if (spec.y.title) return spec.y.title;
	if (spec.mark === 'density') return 'density';
	if (spec.mark === 'ecdf') return 'proportion';
	return defaultTitle(spec.y);
}

/** Polar bars (`coord: 'polar'`): x on the angle, y on the radius. */
export const isPolar = (spec: ChartSpec) => spec.coord === 'polar';

/** A sort that lists the categories (rather than ordering them by value). */
export const isListed = (s: PositionChannel['sort']): s is (string | number)[] => Array.isArray(s);

/** Horizontal bars: the aggregate on x, the categories on y. */
export const isHorizontal = (spec: ChartSpec) => spec.mark === 'bar' && !!spec.x.aggregate;

/** A bar chart's two channels: the categories (or bins) and the aggregated value. */
export function barChannels(spec: ChartSpec): { cat: PositionChannel; val: PositionChannel } {
	return isHorizontal(spec) ? { cat: spec.y, val: spec.x } : { cat: spec.x, val: spec.y };
}

/**
 * The title an axis or legend shows unless the spec sets one: the field name, "count" for a count, the
 * field name for any other aggregate (so `mean(mass_g)` reads "mass_g", as seaborn and plotly label it).
 */
export function defaultTitle(
	c: Channel & { aggregate?: Aggregate; stack?: 'normalize' | 'group' }
): string {
	if (c.title) return c.title;
	if (c.stack === 'normalize') return 'share';
	if (c.aggregate === 'count') return 'count';
	return c.field ?? '';
}

/**
 * Why a spec can't be drawn (empty when it can). The engine covers what the libraries all draw the same
 * way; anything else is refused here rather than drawn differently in each one.
 */
export function validate(spec: ChartSpec): string[] {
	const errors: string[] = [];
	const { mark, x, y, color, column, shape } = spec;
	const need = (c: Channel | undefined, name: string) => {
		if (c && !c.field && !('aggregate' in c && c.aggregate === 'count'))
			errors.push(`${name} needs a field`);
	};
	if (DISTRIBUTION_MARKS.includes(mark)) return validateDistribution(spec);
	if (spec.layer) return validateLayers(spec);
	need(x, 'x');
	need(y, 'y');
	need(color, 'color');
	need(column, 'column');
	if (x.aggregate && y.aggregate) errors.push('aggregate on one axis only');
	// (pandas would average the codes of a category, or refuse; each library differently)
	for (const [c, name] of [
		[x, 'x'],
		[y, 'y'],
		[color, 'color']
	] as const)
		if (c?.aggregate && c.aggregate !== 'count' && c.type !== 'quantitative')
			errors.push(`${name}: ${c.aggregate} needs a quantitative field`);
	if (x.stack || (y.stack && mark !== 'bar')) errors.push('stack: on y of a vertical bar chart');
	if (y.stack === 'group' && (x.bin || !isDiscrete(x) || !color))
		errors.push('stack group: bars of nominal x with color');
	if (x.aggregate && mark !== 'bar')
		errors.push('aggregate goes on y (x only for horizontal bars)');
	if (y.bin) errors.push('bin goes on x');
	if (x.bin?.start !== undefined && x.bin.start % x.bin.step !== 0)
		errors.push('bin: start a multiple of step (Vega puts the edges there)');
	if (y.aggregate && !(mark === 'line' || mark === 'bar'))
		errors.push(`${mark}: no aggregate on y`);
	for (const [c, other] of [
		[x, y],
		[y, x]
	] as const)
		if (c.sort && !(mark === 'bar' && isDiscrete(c) && other.aggregate && !color))
			errors.push('sort: only on the categories of a bar chart without colour');
	for (const c of [x, y])
		if (isListed(c.sort) && new Set(c.sort.map(String)).size !== c.sort.length)
			errors.push('sort: each category once');
	if (
		spec.coord &&
		(mark !== 'bar' ||
			!isDiscrete(x) ||
			x.bin ||
			!(y.aggregate === 'count' || y.aggregate === 'sum') ||
			y.scale ||
			y.stack ||
			color ||
			column ||
			spec.aspect)
	)
		errors.push(
			'coord polar: bars of nominal x and a count or sum on y, without color, column, aspect or y scale'
		);
	if (column && !isDiscrete(column)) errors.push('column must be nominal or ordinal');
	if (spec.aspect !== undefined && !(spec.aspect > 0)) errors.push('aspect must be positive');
	if (spec.aspect !== undefined && column) errors.push('aspect: no column facet');
	if (spec.resolve && !column) errors.push('resolve: only with a column facet');
	if (spec.annotate && mark !== 'rect') errors.push('annotate: rect only');
	if (spec.fit && (mark !== 'line' || y.aggregate || color || column || x.type !== 'quantitative'))
		errors.push('fit: a line of quantitative x and y, without aggregate, color or column');
	if (spec.opacity !== undefined && (mark !== 'point' || !(spec.opacity > 0 && spec.opacity <= 1)))
		errors.push('opacity: points only, above 0 and at most 1');
	if (shape && (mark !== 'point' || !color || shape.field !== color.field || !isDiscrete(shape)))
		errors.push('shape: only on points, on the same (nominal) field as color');
	if (shape && column) errors.push('shape: no column facet');
	if (color && mark !== 'rect' && !isDiscrete(color))
		errors.push('color must be nominal or ordinal');
	if (color?.aggregate && mark !== 'rect') errors.push('only rect aggregates its color');
	if (color?.palette && (mark === 'rect' || !isDiscrete(color)))
		errors.push('palette: only on a nominal or ordinal color (not rect)');
	if (color?.highlight && (mark !== 'line' || !isDiscrete(color) || color.palette || column))
		errors.push('highlight: only on the nominal color of a line chart, without palette or column');
	for (const c of [x, y])
		if (c.scale?.type === 'log' && c.type !== 'quantitative') errors.push('log needs quantitative');

	switch (mark) {
		case 'point':
			if (isDiscrete(x) || x.bin || y.type !== 'quantitative')
				errors.push('point: x and y continuous');
			break;
		case 'line':
			if (isDiscrete(x) || x.bin) errors.push('line: x continuous or temporal');
			if (y.type !== 'quantitative') errors.push('line: y quantitative');
			break;
		case 'bar':
			// A log axis has no zero for a bar to stand on: Vega-Lite starts it at the domain's
			// lower end, matplotlib at the axis edge, so the libraries draw different bars.
			if (barChannels(spec).val.scale?.type === 'log')
				errors.push('bar: no log scale on the values');
			if (x.aggregate) {
				if (!isDiscrete(y)) errors.push('horizontal bar: y nominal or ordinal');
				if (x.bin) errors.push('horizontal bar: no bin');
				if (color) errors.push('horizontal bar: no color');
				if (column) errors.push('bar: no column facet');
			} else if (x.bin) {
				if (x.type !== 'quantitative' || !(y.aggregate === 'count' || y.aggregate === 'mean'))
					errors.push('histogram: binned quantitative x, count or mean on y');
				if (y.aggregate === 'mean' && (!y.field || y.type !== 'quantitative'))
					errors.push('mean per bin: y is a quantitative field');
				if (color) errors.push('histogram: no color');
			} else {
				if (!isDiscrete(x)) errors.push('bar: x nominal or ordinal (or binned)');
				if (!y.aggregate) errors.push('bar: y needs an aggregate');
				if (color && y.stack !== 'group' && !(y.aggregate === 'count' || y.aggregate === 'sum'))
					errors.push('bar: stacking needs count or sum (group for a mean)');
				if (y.stack && !color) errors.push('stack: only on bars with color');
				// (each bar one colour, which repeats the axis; matplotlib and plotly can't group by one column twice)
				if (color && color.field === x.field) errors.push('bar: color on another field than x');
				if (column) errors.push('bar: no column facet');
			}
			break;
		case 'rect':
			if (!isDiscrete(x) || !isDiscrete(y)) errors.push('rect: x and y nominal or ordinal');
			if (!color?.aggregate || !(color.aggregate === 'count' || color.aggregate === 'mean'))
				errors.push('rect: color needs count or mean');
			if (column) errors.push('rect: no column facet');
			// (pandas' pivot_table can't group by the column it averages)
			if (color?.field && (color.field === x.field || color.field === y.field))
				errors.push('rect: color on another field than x and y');
			break;
	}
	return errors;
}

function validateLayers(spec: ChartSpec): string[] {
	const errors: string[] = [];
	const ls = layersOf(spec);
	if (ls.length < 2) errors.push('layer: two layers or more');
	if (ls[0]?.mark !== spec.mark || spec.fit)
		errors.push('layer: mark is the first layer’s, fit on its layer');
	const kinds = ls.map((l) => (l.fit ? 'fit' : l.mark));
	if (!kinds.every((k) => k === 'point' || k === 'fit'))
		errors.push('layer: points and a fitted line only');
	if (new Set(kinds).size !== kinds.length) errors.push('layer: each kind at most once');
	if (
		spec.color ||
		spec.column ||
		spec.shape ||
		spec.aspect ||
		spec.annotate ||
		spec.resolve ||
		spec.coord
	)
		errors.push('layer: no color, column, shape, aspect, annotate, resolve or coord');
	if (spec.x.aggregate || spec.y.aggregate || spec.x.bin) errors.push('layer: no aggregate or bin');
	// (Vega-Lite's default depends on the mark, and a layered chart merges them)
	if (spec.x.scale?.zero === undefined || spec.y.scale?.zero === undefined)
		errors.push('layer: state scale.zero on x and y');
	if (errors.length) return errors;
	for (const l of ls)
		errors.push(...validate(layerSpec(spec, l)).map((e) => `layer ${l.mark}: ${e}`));
	return errors;
}

function validateDistribution(spec: ChartSpec): string[] {
	const { mark, x, y, color, column } = spec;
	const errors: string[] = [];
	if (!x.field || x.type !== 'quantitative' || x.aggregate || x.bin)
		errors.push(`${mark}: x is one quantitative field`);
	if (x.sort || y.sort) errors.push(`${mark}: no sort`);
	if (x.scale?.type === 'log') errors.push(`${mark}: no log scale`);
	if (color || column || spec.shape) errors.push(`${mark}: no color, shape or column`);
	if (spec.coord) errors.push(`${mark}: no polar coordinates`);
	if (spec.aspect !== undefined) errors.push(`${mark}: no aspect`);
	if (mark === 'boxplot') {
		if (!y.field || !isDiscrete(y) || y.aggregate)
			errors.push('boxplot: y is the groups (nominal)');
	} else if (y.field || y.aggregate || y.type !== 'quantitative' || y.scale)
		errors.push(`${mark}: y is computed (quantitative, no field)`);
	return errors;
}

/** The columns a spec reads. */
export function fieldsOf(spec: ChartSpec): string[] {
	const fs = [spec.x, spec.y, spec.color, spec.column].map((c) => c?.field);
	return [...new Set(fs.filter((f): f is string => !!f))];
}

/** Temporal fields read with `parse_dates` in pandas (a derive's source, not the derived column). */
export function temporalFields(spec: ChartSpec): string[] {
	const dvs = derivesOf(spec);
	const fs = [spec.x, spec.y]
		.filter((c) => c.type === 'temporal' && c.field && !dvs.some((d) => d.as === c.field))
		.map((c) => c.field!);
	for (const dv of dvs) if (!fs.includes(derivedFrom(dv))) fs.push(derivedFrom(dv));
	return fs;
}
