// Specs the crosscheck runs through all four libraries: every mark, stat, channel and scale option the
// engine supports, on Skerryholm tables. Add a spec here when the engine learns something new.
import type { ChartSpec } from './spec.ts';

const WARBLERS = ['BLACA', 'CHIFF', 'WILWA'];
/** The first three colours of seaborn's "colorblind" palette. */
const CB3 = ['#0173b2', '#de8f05', '#029e73'];
/** The eight wind directions clockwise from north, as the weather table names them. */
const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

export const corpus: Record<string, ChartSpec> = {
	scatter: {
		table: 'captures',
		mark: 'point',
		x: { field: 'wing_mm', type: 'quantitative' },
		y: { field: 'mass_g', type: 'quantitative' }
	},
	scatterColour: {
		table: 'captures',
		filter: { field: 'species', oneOf: WARBLERS },
		mark: 'point',
		x: { field: 'wing_mm', type: 'quantitative', scale: { zero: false } },
		y: { field: 'mass_g', type: 'quantitative', scale: { zero: false } },
		color: { field: 'species', type: 'nominal' },
		title: 'Wing and mass of three warblers'
	},
	// Two filters: the species, then the masses below 100 g (drops the 192 g robin, a decimal slip).
	scatterFiltered: {
		table: 'captures',
		filter: [
			{ field: 'species', oneOf: ['ROBIN', 'REDST'] },
			{ field: 'mass_g', lt: 100 }
		],
		mark: 'point',
		x: { field: 'wing_mm', type: 'quantitative', scale: { zero: false } },
		y: { field: 'mass_g', type: 'quantitative', scale: { zero: false } },
		color: { field: 'species', type: 'nominal' }
	},
	// Colour and shape on one field (a redundant encoding): circle, triangle, square, stated in the code.
	scatterShapes: {
		table: 'captures',
		filter: { field: 'species', oneOf: WARBLERS },
		mark: 'point',
		x: { field: 'wing_mm', type: 'quantitative', scale: { zero: false } },
		y: { field: 'mass_g', type: 'quantitative', scale: { zero: false } },
		color: { field: 'species', type: 'nominal' },
		shape: { field: 'species', type: 'nominal' },
		title: 'Three warblers by colour and shape'
	},
	scatterLogMass: {
		table: 'captures',
		mark: 'point',
		x: { field: 'wing_mm', type: 'quantitative' },
		y: { field: 'mass_g', type: 'quantitative', scale: { type: 'log' } }
	},
	// One recovery is 0 km from the station: matplotlib and plotly leave that point out, Altair draws
	// no point at all (Vega-Lite keeps the 0 in the log domain).
	scatterLog: {
		table: 'recoveries',
		mark: 'point',
		x: { field: 'distance_km', type: 'quantitative', scale: { type: 'log' } },
		y: { field: 'days', type: 'quantitative' }
	},
	// The same without the 0 km bird (a `gt` filter): 59 points in every library.
	scatterLogPositive: {
		table: 'recoveries',
		filter: { field: 'distance_km', gt: 0 },
		mark: 'point',
		x: { field: 'distance_km', type: 'quantitative', scale: { type: 'log' } },
		y: { field: 'days', type: 'quantitative' }
	},
	scatterFacet: {
		table: 'captures',
		filter: { field: 'species', oneOf: ['ROBIN', 'GOLDC'] },
		mark: 'point',
		x: { field: 'fat', type: 'quantitative' },
		y: { field: 'mass_g', type: 'quantitative', title: 'mass (g)' },
		color: { field: 'species', type: 'nominal' },
		column: { field: 'age', type: 'nominal' }
	},
	lineTemporal: {
		table: 'weather',
		mark: 'line',
		x: { field: 'date', type: 'temporal' },
		y: { field: 'temp_c', type: 'quantitative' }
	},
	// The plotting area 4 times as wide as high (figure size, plotly margins, Altair width/height).
	lineAspect: {
		table: 'weather',
		mark: 'line',
		x: { field: 'date', type: 'temporal' },
		y: { field: 'temp_c', type: 'quantitative' },
		aspect: 4,
		title: 'Temperature'
	},
	// Transparent dots against overplotting: every capture, 10 % ink each.
	scatterOpacity: {
		table: 'captures',
		mark: 'point',
		x: { field: 'wing_mm', type: 'quantitative' },
		y: { field: 'mass_g', type: 'quantitative' },
		opacity: 0.1
	},
	// A square frame, as for a scatter of two lengths.
	scatterAspect: {
		table: 'captures',
		filter: { field: 'species', oneOf: WARBLERS },
		mark: 'point',
		x: { field: 'wing_mm', type: 'quantitative', scale: { zero: false } },
		y: { field: 'mass_g', type: 'quantitative', scale: { zero: false } },
		aspect: 1
	},
	lineSum: {
		table: 'effort',
		mark: 'line',
		x: { field: 'date', type: 'temporal' },
		y: { field: 'net_hours', type: 'quantitative', aggregate: 'sum', title: 'net-hours per day' }
	},
	lineColour: {
		table: 'effort',
		filter: { field: 'net_id', oneOf: ['N01', 'N08'] },
		mark: 'line',
		x: { field: 'date', type: 'temporal' },
		y: { field: 'net_hours', type: 'quantitative', aggregate: 'sum' },
		color: { field: 'net_id', type: 'nominal' }
	},
	// A derived day (caught_at at midnight) and a count per day: days without captures have no row.
	lineCountPerDay: {
		table: 'captures',
		derive: { as: 'day', day: 'caught_at' },
		mark: 'line',
		x: { field: 'day', type: 'temporal' },
		y: { aggregate: 'count', type: 'quantitative' },
		title: 'Captures per day'
	},
	lineCountPerDayColour: {
		table: 'captures',
		lookup: { table: 'species', on: 'species', key: 'code', field: 'strategy' },
		derive: { as: 'day', day: 'caught_at' },
		mark: 'line',
		x: { field: 'day', type: 'temporal' },
		y: { aggregate: 'count', type: 'quantitative' },
		color: { field: 'strategy', type: 'nominal' }
	},
	barCount: {
		table: 'captures',
		mark: 'bar',
		x: { field: 'net_id', type: 'nominal' },
		y: { aggregate: 'count', type: 'quantitative' },
		title: 'Captures per net'
	},
	barMean: {
		table: 'captures',
		filter: { field: 'species', oneOf: WARBLERS },
		mark: 'bar',
		x: { field: 'species', type: 'nominal' },
		y: { field: 'wing_mm', type: 'quantitative', aggregate: 'mean' }
	},
	barMedianOrdinal: {
		table: 'captures',
		filter: { field: 'species', oneOf: ['ROBIN'] },
		mark: 'bar',
		x: { field: 'fat', type: 'ordinal' },
		y: { field: 'mass_g', type: 'quantitative', aggregate: 'median' }
	},
	barSum: {
		table: 'effort',
		mark: 'bar',
		x: { field: 'net_id', type: 'nominal' },
		y: { field: 'net_hours', type: 'quantitative', aggregate: 'sum' }
	},
	// Sorted by value: Altair sort="-y", pandas sort_values for the others.
	barSorted: {
		table: 'captures',
		mark: 'bar',
		x: { field: 'species', type: 'nominal', sort: 'descending' },
		y: { aggregate: 'count', type: 'quantitative' }
	},
	barSortedAscending: {
		table: 'effort',
		mark: 'bar',
		x: { field: 'net_id', type: 'nominal', sort: 'ascending' },
		y: { field: 'net_hours', type: 'quantitative', aggregate: 'sum' }
	},
	// A listed order (the compass): pandas reindex, seaborn order=, plotly category_orders, Altair sort=[…].
	barListed: {
		table: 'weather',
		mark: 'bar',
		x: { field: 'wind_dir', type: 'nominal', sort: COMPASS },
		y: { aggregate: 'count', type: 'quantitative' }
	},
	barHorizontalListed: {
		table: 'weather',
		mark: 'bar',
		x: { field: 'rain_mm', type: 'quantitative', aggregate: 'sum' },
		y: { field: 'wind_dir', type: 'nominal', sort: COMPASS }
	},
	// Polar bars (seaborn refuses: Cartesian axes only): the first category centred on north, clockwise.
	barPolar: {
		table: 'weather',
		mark: 'bar',
		coord: 'polar',
		x: { field: 'wind_dir', type: 'nominal' },
		y: { aggregate: 'count', type: 'quantitative' },
		title: 'Days per wind direction'
	},
	barPolarListed: {
		table: 'weather',
		mark: 'bar',
		coord: 'polar',
		x: { field: 'wind_dir', type: 'nominal', sort: COMPASS },
		y: { aggregate: 'count', type: 'quantitative' }
	},
	barPolarSum: {
		table: 'weather',
		mark: 'bar',
		coord: 'polar',
		x: { field: 'wind_dir', type: 'nominal', sort: COMPASS },
		y: { field: 'rain_mm', type: 'quantitative', aggregate: 'sum' }
	},
	// Horizontal bars put the first category on top in seaborn and Altair, at the bottom in matplotlib
	// and plotly (the code reverses their y axis).
	barHorizontalSorted: {
		table: 'captures',
		mark: 'bar',
		x: { aggregate: 'count', type: 'quantitative' },
		y: { field: 'species', type: 'nominal', sort: 'descending' },
		title: 'Captures per species'
	},
	barHorizontalMean: {
		table: 'captures',
		filter: { field: 'species', oneOf: WARBLERS },
		mark: 'bar',
		x: { field: 'mass_g', type: 'quantitative', aggregate: 'mean', title: 'mean mass (g)' },
		y: { field: 'species', type: 'nominal' }
	},
	barStacked: {
		table: 'captures',
		mark: 'bar',
		x: { field: 'ringer', type: 'nominal' },
		y: { aggregate: 'count', type: 'quantitative' },
		color: { field: 'age', type: 'nominal' }
	},
	// A looked-up column (strategy from species) and a derived one (the month of caught_at), stacked.
	barStackedMonth: {
		table: 'captures',
		lookup: { table: 'species', on: 'species', key: 'code', field: 'strategy' },
		derive: { as: 'month', month: 'caught_at' },
		mark: 'bar',
		x: { field: 'month', type: 'ordinal' },
		y: { aggregate: 'count', type: 'quantitative' },
		color: { field: 'strategy', type: 'nominal' }
	},
	// Grouped bars: the ages side by side per ringer, each from 0.
	barGrouped: {
		table: 'captures',
		mark: 'bar',
		x: { field: 'ringer', type: 'nominal' },
		y: { aggregate: 'count', type: 'quantitative', stack: 'group' },
		color: { field: 'age', type: 'nominal' }
	},
	// Three slots per month; a month without long-distance migrants leaves its slot empty.
	barGroupedMonth: {
		table: 'captures',
		lookup: { table: 'species', on: 'species', key: 'code', field: 'strategy' },
		derive: { as: 'month', month: 'caught_at' },
		mark: 'bar',
		x: { field: 'month', type: 'ordinal' },
		y: { aggregate: 'count', type: 'quantitative', stack: 'group' },
		color: { field: 'strategy', type: 'nominal', palette: CB3 }
	},
	// A mean can't stack, but it can group: the mean wing per ringer and age.
	barGroupedMean: {
		table: 'captures',
		mark: 'bar',
		x: { field: 'ringer', type: 'nominal' },
		y: { aggregate: 'mean', field: 'wing_mm', type: 'quantitative', stack: 'group' },
		color: { field: 'age', type: 'nominal' }
	},
	// 100 % stacked: each month's bar as shares of its captures.
	barNormalized: {
		table: 'captures',
		lookup: { table: 'species', on: 'species', key: 'code', field: 'strategy' },
		derive: { as: 'month', month: 'caught_at' },
		mark: 'bar',
		x: { field: 'month', type: 'ordinal' },
		y: { aggregate: 'count', type: 'quantitative', stack: 'normalize' },
		color: { field: 'strategy', type: 'nominal' },
		title: 'Captures per month by strategy'
	},
	// Small multiples of a counted line: one panel per strategy, on one shared y axis.
	lineFacet: {
		table: 'captures',
		lookup: { table: 'species', on: 'species', key: 'code', field: 'strategy' },
		derive: { as: 'month', month: 'caught_at' },
		mark: 'line',
		x: { field: 'month', type: 'quantitative' },
		y: { aggregate: 'count', type: 'quantitative', title: 'captures' },
		column: { field: 'strategy', type: 'nominal' }
	},
	// The same, each panel with its own y scale: the residents' 82 a year's top like the others' 1,338.
	lineFacetFree: {
		table: 'captures',
		lookup: { table: 'species', on: 'species', key: 'code', field: 'strategy' },
		derive: { as: 'month', month: 'caught_at' },
		mark: 'line',
		x: { field: 'month', type: 'quantitative' },
		y: { aggregate: 'count', type: 'quantitative', title: 'captures' },
		column: { field: 'strategy', type: 'nominal' },
		resolve: { y: 'independent' }
	},
	// Layers: the points, then the fitted line on top of them (in its own colour).
	layerFitOverPoints: {
		table: 'captures',
		derive: { as: 'hour', hour: 'caught_at' },
		filter: { field: 'species', oneOf: ['GOLDC'] },
		mark: 'point',
		x: { field: 'hour', type: 'quantitative', scale: { zero: false } },
		y: { field: 'mass_g', type: 'quantitative', scale: { zero: false } },
		layer: [{ mark: 'point' }, { mark: 'line', fit: 'linear', color: '#d62728' }]
	},
	// The other way round: the points on top (matplotlib needs a zorder for that).
	layerPointsOverFit: {
		table: 'captures',
		derive: { as: 'hour', hour: 'caught_at' },
		filter: { field: 'species', oneOf: ['GOLDC'] },
		mark: 'line',
		x: { field: 'hour', type: 'quantitative', scale: { zero: false } },
		y: { field: 'mass_g', type: 'quantitative', scale: { zero: false } },
		layer: [{ mark: 'line', fit: 'linear', color: '#d62728' }, { mark: 'point' }]
	},
	// Grey plus one: the first category highlighted, so it has to move to the end (drawn last).
	lineHighlight: {
		table: 'captures',
		lookup: { table: 'species', on: 'species', key: 'code', field: 'strategy' },
		derive: { as: 'month', month: 'caught_at' },
		mark: 'line',
		x: { field: 'month', type: 'quantitative' },
		y: { aggregate: 'count', type: 'quantitative', title: 'captures' },
		color: {
			field: 'strategy',
			type: 'nominal',
			highlight: { value: 'long-distance', color: '#D62728' }
		},
		title: 'Long-distance migrants peak twice'
	},
	// Stated colours (seaborn's "colorblind"), not each library's default cycle.
	barStackedPalette: {
		table: 'captures',
		lookup: { table: 'species', on: 'species', key: 'code', field: 'strategy' },
		derive: { as: 'month', month: 'caught_at' },
		mark: 'bar',
		x: { field: 'month', type: 'ordinal' },
		y: { aggregate: 'count', type: 'quantitative' },
		color: { field: 'strategy', type: 'nominal', palette: CB3 }
	},
	scatterShapesPalette: {
		table: 'captures',
		filter: { field: 'species', oneOf: WARBLERS },
		mark: 'point',
		x: { field: 'wing_mm', type: 'quantitative', scale: { zero: false } },
		y: { field: 'mass_g', type: 'quantitative', scale: { zero: false } },
		color: { field: 'species', type: 'nominal', palette: CB3 },
		shape: { field: 'species', type: 'nominal' }
	},
	histogram: {
		table: 'captures',
		filter: { field: 'species', oneOf: WARBLERS },
		mark: 'bar',
		x: { field: 'wing_mm', type: 'quantitative', bin: { step: 2 } },
		y: { aggregate: 'count', type: 'quantitative' }
	},
	histogramFacet: {
		table: 'captures',
		filter: { field: 'species', oneOf: ['ROBIN'] },
		mark: 'bar',
		x: { field: 'wing_mm', type: 'quantitative', bin: { step: 1 } },
		y: { aggregate: 'count', type: 'quantitative' },
		column: { field: 'age', type: 'nominal' }
	},
	// One box per species; WILWA has the swapped 8.2 mm wing as an outlier. plotly.js computes its
	// quartiles by another rule (crosscheck: render with quantiles 'plotly').
	boxWing: {
		table: 'captures',
		filter: { field: 'species', oneOf: WARBLERS },
		mark: 'boxplot',
		x: { field: 'wing_mm', type: 'quantitative', scale: { zero: false } },
		y: { field: 'species', type: 'nominal' }
	},
	boxMass: {
		table: 'captures',
		filter: { field: 'species', oneOf: ['ROBIN', 'GOLDC', 'WREN'] },
		mark: 'boxplot',
		x: { field: 'mass_g', type: 'quantitative' },
		y: { field: 'species', type: 'nominal' },
		title: 'Mass per species'
	},
	density: {
		table: 'captures',
		filter: { field: 'species', oneOf: ['WHITE', 'LESWH'] },
		mark: 'density',
		x: { field: 'wing_mm', type: 'quantitative', scale: { zero: false } },
		y: { type: 'quantitative' }
	},
	ecdf: {
		table: 'captures',
		filter: { field: 'species', oneOf: ['WHITE', 'LESWH'] },
		mark: 'ecdf',
		x: { field: 'wing_mm', type: 'quantitative', scale: { zero: false } },
		y: { type: 'quantitative' }
	},
	ecdfDistance: {
		table: 'recoveries',
		mark: 'ecdf',
		x: { field: 'distance_km', type: 'quantitative' },
		y: { type: 'quantitative', title: 'share of recoveries' },
		title: 'Distance of recoveries'
	},
	// The time of day as hours (8:30 → 8.5), binned by the hour: when the nets catch.
	histogramHour: {
		table: 'captures',
		derive: { as: 'hour', hour: 'caught_at' },
		mark: 'bar',
		x: { field: 'hour', type: 'quantitative', bin: { step: 1 } },
		y: { aggregate: 'count', type: 'quantitative' }
	},
	// The mean of y per bin (seaborn refuses: histplot doesn't average).
	histogramMean: {
		table: 'captures',
		filter: { field: 'species', oneOf: ['REDWI'] },
		mark: 'bar',
		x: { field: 'wing_mm', type: 'quantitative', bin: { step: 2 } },
		y: { field: 'mass_g', type: 'quantitative', aggregate: 'mean' }
	},
	// A smoothing stat: the least-squares line instead of the rows (plotly refuses: statsmodels).
	fitLine: {
		table: 'captures',
		filter: [
			{ field: 'species', oneOf: ['ROBIN'] },
			{ field: 'mass_g', lt: 100 }
		],
		mark: 'line',
		x: { field: 'wing_mm', type: 'quantitative', scale: { zero: false } },
		y: { field: 'mass_g', type: 'quantitative', scale: { zero: false } },
		fit: 'linear'
	},
	heatmapCount: {
		table: 'captures',
		mark: 'rect',
		x: { field: 'net_id', type: 'nominal' },
		y: { field: 'ringer', type: 'nominal' },
		color: { aggregate: 'count', type: 'quantitative' }
	},
	// A calendar: two parts of one date (month, day of the month) as the axes, one value per cell.
	calendarMean: {
		table: 'weather',
		derive: [
			{ as: 'month', month: 'date' },
			{ as: 'day', dayOfMonth: 'date' }
		],
		mark: 'rect',
		x: { field: 'day', type: 'ordinal' },
		y: { field: 'month', type: 'ordinal' },
		color: { field: 'temp_c', type: 'quantitative', aggregate: 'mean' }
	},
	heatmapMean: {
		table: 'captures',
		filter: { field: 'species', oneOf: WARBLERS },
		mark: 'rect',
		x: { field: 'age', type: 'nominal' },
		y: { field: 'species', type: 'nominal' },
		color: { field: 'fat', type: 'quantitative', aggregate: 'mean' }
	},
	// Each cell labelled with its value, in a text colour that contrasts with the cell (each library's
	// rule; colour/contrast-and-labels).
	heatmapAnnotated: {
		table: 'captures',
		derive: { as: 'month', month: 'caught_at' },
		filter: { field: 'month', oneOf: [4, 5, 6, 7, 8, 9] },
		mark: 'rect',
		x: { field: 'month', type: 'ordinal' },
		y: { field: 'net_id', type: 'nominal' },
		color: { aggregate: 'count', type: 'quantitative', title: 'captures' },
		annotate: true
	},
	heatmapMeanAnnotated: {
		table: 'captures',
		filter: { field: 'species', oneOf: WARBLERS },
		mark: 'rect',
		x: { field: 'age', type: 'nominal' },
		y: { field: 'species', type: 'nominal' },
		color: { field: 'fat', type: 'quantitative', aggregate: 'mean' },
		annotate: true
	},
	// Horizontal bars whose categories are numbers: with numbers on both axes seaborn takes x as
	// the categories unless the code says orient="h".
	barsNumericCategories: {
		table: 'weather',
		mark: 'bar',
		x: { field: 'wind_kn', type: 'quantitative', aggregate: 'median' },
		y: { field: 'visibility_km', type: 'ordinal' }
	}
};
