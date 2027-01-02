// Every refusal the builder can meet, in words, in both languages: the builder's own, the engine's
// (`validate` in gg/spec.ts, terse and in English, matched here by pattern) and a library's (a
// codegen `reason`: what it can't draw in the browser and what to use instead). builder.test.ts walks
// the builder's states and fails on any refusal without a translation.
import type { Lang } from '#lib/i18n/langs.ts';
import { MAX_PANELS, type BuilderProblem, type Extra } from './state.ts';

type Text = Record<Lang, string>;
type Rule = [RegExp, (m: RegExpMatchArray) => Text];

const CH: Record<string, Text> = {
	x: { en: 'x', de: 'x' },
	y: { en: 'y', de: 'y' },
	color: { en: 'colour', de: 'Farbe' },
	column: { en: 'column', de: 'Spalte (Facette)' }
};
const MARK: Record<string, Text> = {
	point: { en: 'Points', de: 'Punkte' },
	line: { en: 'A line', de: 'Eine Linie' },
	bar: { en: 'Bars', de: 'Balken' },
	rect: { en: 'A heatmap', de: 'Eine Heatmap' },
	boxplot: { en: 'A box plot', de: 'Ein Boxplot' },
	density: { en: 'A density curve', de: 'Eine Dichtekurve' },
	ecdf: { en: 'An ECDF', de: 'Eine ECDF' }
};

const ENGINE: Rule[] = [
	[
		/^(x|y|color): (sum|mean|median) needs a quantitative field$/,
		(m) => ({
			en: `A ${m[2]} needs numbers: make ${CH[m[1]].en} a quantitative field, or count instead.`,
			de: `${{ sum: 'Eine Summe', mean: 'Ein Mittelwert', median: 'Ein Median' }[m[2]]} braucht Zahlen: Mach ${CH[m[1]].de} zu einem quantitativen Feld, oder zähl stattdessen.`
		})
	],
	[
		/^(x|y|color|column) needs a field$/,
		(m) => ({
			en: `Pick a field for ${CH[m[1]].en}${m[1] === 'x' || m[1] === 'y' ? ', or count the rows (aggregate: count)' : ''}.`,
			de: `Wähl ein Feld für ${CH[m[1]].de}${m[1] === 'x' || m[1] === 'y' ? ' oder zähl die Zeilen (Aggregation: count)' : ''}.`
		})
	],
	[
		/^aggregate on one axis only$/,
		() => ({
			en: 'Aggregate one axis only: the other holds the groups the values are computed for.',
			de: 'Aggregier nur eine Achse: Die andere trägt die Gruppen, für die die Werte berechnet werden.'
		})
	],
	[
		/^aggregate goes on y \(x only for horizontal bars\)$/,
		() => ({
			en: 'An aggregate goes on y. Only bars take it on x, and then they lie horizontally.',
			de: 'Eine Aggregation gehört auf y. Nur Balken nehmen sie auf x, und dann liegen sie waagerecht.'
		})
	],
	[
		/^(point|rect): no aggregate on y$/,
		(m) => ({
			en: `${MARK[m[1]].en} can’t aggregate y: ${m[1] === 'point' ? 'a point is one row. Count or average with bars or a line' : 'a heatmap aggregates its colour, on two categories'}.`,
			de: `${MARK[m[1]].de} kann y nicht aggregieren: ${m[1] === 'point' ? 'Ein Punkt ist eine Zeile. Zähl oder mittle mit Balken oder einer Linie' : 'Eine Heatmap aggregiert ihre Farbe, auf zwei Kategorien'}.`
		})
	],
	[
		/^sort: only on the categories of a bar chart without colour$/,
		() => ({
			en: 'Sorting orders the bars of a bar chart without colour by their value.',
			de: 'Sortieren ordnet die Balken eines Balkendiagramms ohne Farbe nach ihrem Wert.'
		})
	],
	[
		/^column must be nominal or ordinal$/,
		() => ({
			en: 'A facet gets one panel per value: put a category on column (or make the field ordinal).',
			de: 'Eine Facette bekommt ein Feld pro Wert: Leg eine Kategorie auf die Spalte (oder mach das Feld ordinal).'
		})
	],
	[
		/^color must be nominal or ordinal$/,
		() => ({
			en: 'Colour here tells categories apart: pick a nominal or ordinal field. (A continuous colour scale is the heatmap’s.)',
			de: 'Farbe unterscheidet hier Kategorien: Wähl ein nominales oder ordinales Feld. (Eine stetige Farbskala hat die Heatmap.)'
		})
	],
	[
		/^only rect aggregates its color$/,
		() => ({
			en: 'Only a heatmap aggregates its colour. Take the aggregate off the colour.',
			de: 'Nur eine Heatmap aggregiert ihre Farbe. Nimm die Aggregation von der Farbe.'
		})
	],
	[
		/^log needs quantitative$/,
		() => ({
			en: 'A log scale needs numbers (quantitative).',
			de: 'Eine logarithmische Skala braucht Zahlen (quantitativ).'
		})
	],
	[
		/^point: x and y continuous$/,
		() => ({
			en: 'Points need numbers (or dates) on x and numbers on y. Categories go on bars or box plots.',
			de: 'Punkte brauchen Zahlen (oder Daten) auf x und Zahlen auf y. Kategorien gehören auf Balken oder Boxplots.'
		})
	],
	[
		/^line: x continuous or temporal$/,
		() => ({
			en: 'A line joins its points from left to right, as if there were values in between: put numbers or dates on x, without bins.',
			de: 'Eine Linie verbindet ihre Punkte von links nach rechts, als gäbe es Werte dazwischen: Leg Zahlen oder Daten auf x, ohne Klassen.'
		})
	],
	[
		/^line: y quantitative$/,
		() => ({
			en: 'A line needs numbers on y (a field, or a count).',
			de: 'Eine Linie braucht Zahlen auf y (ein Feld oder einen count).'
		})
	],
	[
		/^bar: no log scale on the values$/,
		() => ({
			en: 'Bars on a log scale have no zero to stand on, so each library starts them somewhere else: use points, or a linear scale.',
			de: 'Balken auf logarithmischer Skala haben keine Null, auf der sie stehen, also beginnt jede Bibliothek sie woanders: Nimm Punkte oder eine lineare Skala.'
		})
	],
	[
		/^horizontal bar: y nominal or ordinal$/,
		() => ({
			en: 'Horizontal bars stand on categories: put a nominal or ordinal field on y.',
			de: 'Waagerechte Balken stehen auf Kategorien: Leg ein nominales oder ordinales Feld auf y.'
		})
	],
	[
		/^horizontal bar: no bin$/,
		() => ({
			en: 'Bins go on vertical bars (a histogram): take the aggregate off x.',
			de: 'Klassen gehören auf senkrechte Balken (ein Histogramm): Nimm die Aggregation von x.'
		})
	],
	[
		/^horizontal bar: no color$/,
		() => ({
			en: 'The builder stacks colour on vertical bars only.',
			de: 'Der Baukasten stapelt Farbe nur auf senkrechten Balken.'
		})
	],
	[
		/^(bar|rect): no column facet$/,
		(m) => ({
			en: `${MARK[m[1]].en} without facets: the engine draws ${m[1] === 'bar' ? 'bars' : 'heatmaps'} in one panel.`,
			de: `${MARK[m[1]].de} ohne Facetten: Die Engine zeichnet ${m[1] === 'bar' ? 'Balken' : 'Heatmaps'} in einem Feld.`
		})
	],
	[
		/^histogram: binned quantitative x, count or mean on y$/,
		() => ({
			en: 'A histogram bins numbers on x and counts the rows in each bin (or averages a field).',
			de: 'Ein Histogramm teilt Zahlen auf x in Klassen und zählt die Zeilen jeder Klasse (oder mittelt ein Feld).'
		})
	],
	[
		/^mean per bin: y is a quantitative field$/,
		() => ({
			en: 'A mean per bin needs a number field on y.',
			de: 'Ein Mittelwert pro Klasse braucht ein Zahlenfeld auf y.'
		})
	],
	[
		/^histogram: no color$/,
		() => ({
			en: 'The engine draws histograms without colour: compare groups with box plots, or count a category as stacked bars.',
			de: 'Die Engine zeichnet Histogramme ohne Farbe: Vergleich Gruppen mit Boxplots, oder zähl eine Kategorie als gestapelte Balken.'
		})
	],
	[
		/^bar: x nominal or ordinal \(or binned\)$/,
		() => ({
			en: 'Bars stand on categories: put a nominal or ordinal field on x, or bin the numbers (a histogram).',
			de: 'Balken stehen auf Kategorien: Leg ein nominales oder ordinales Feld auf x, oder teil die Zahlen in Klassen (ein Histogramm).'
		})
	],
	[
		/^bar: y needs an aggregate$/,
		() => ({
			en: 'A bar’s height is one number per category: aggregate y (count, sum, mean or median).',
			de: 'Die Höhe eines Balkens ist eine Zahl pro Kategorie: Aggregier y (count, sum, mean oder median).'
		})
	],
	[
		/^bar: stacking needs count or sum \(group for a mean\)$/,
		() => ({
			en: 'Stacked segments add up to the bar, which works for counts and sums, not for means or medians.',
			de: 'Gestapelte Segmente addieren sich zum Balken, das geht mit Anzahlen und Summen, nicht mit Mittelwerten oder Medianen.'
		})
	],
	[
		/^bar: color on another field than x$/,
		() => ({
			en: 'Colour on the same field as x only repeats the axis: colour the bars by another field.',
			de: 'Farbe auf demselben Feld wie x wiederholt nur die Achse: Färb die Balken nach einem anderen Feld.'
		})
	],
	[
		/^rect: x and y nominal or ordinal$/,
		() => ({
			en: 'A heatmap has one cell per pair of categories: put nominal or ordinal fields on x and y.',
			de: 'Eine Heatmap hat eine Zelle pro Paar von Kategorien: Leg nominale oder ordinale Felder auf x und y.'
		})
	],
	[
		/^rect: color on another field than x and y$/,
		() => ({
			en: 'A heatmap’s colour averages another field than its axes: the mean of a field per value of that same field is just the value.',
			de: 'Die Farbe einer Heatmap mittelt ein anderes Feld als ihre Achsen: Der Mittelwert eines Felds pro Wert desselben Felds ist nur dieser Wert.'
		})
	],
	[
		/^rect: color needs count or mean$/,
		() => ({
			en: 'A heatmap’s colour is a count or a mean per cell: set the colour’s aggregate.',
			de: 'Die Farbe einer Heatmap ist eine Anzahl oder ein Mittelwert pro Zelle: Setz die Aggregation der Farbe.'
		})
	],
	[
		/^(boxplot|density|ecdf): x is one quantitative field$/,
		(m) => ({
			en: `${MARK[m[1]].en} summarises one number field on x, without aggregate or bins.`,
			de: `${MARK[m[1]].de} fasst ein Zahlenfeld auf x zusammen, ohne Aggregation oder Klassen.`
		})
	],
	[
		/^(boxplot|density|ecdf): no sort$/,
		(m) => ({
			en: `${MARK[m[1]].en} has no sort.`,
			de: `${MARK[m[1]].de} wird nicht sortiert.`
		})
	],
	[
		/^(boxplot|density|ecdf): no log scale$/,
		(m) => ({
			en: `${MARK[m[1]].en} on a log scale is computed differently in each library, so the builder doesn’t offer it.`,
			de: `${MARK[m[1]].de} auf logarithmischer Skala rechnet jede Bibliothek anders, darum bietet der Baukasten das nicht an.`
		})
	],
	[
		/^(boxplot|density|ecdf): no color, shape or column$/,
		(m) => ({
			en: `${MARK[m[1]].en} without colour or facets, for now.`,
			de: `${MARK[m[1]].de} vorerst ohne Farbe oder Facetten.`
		})
	],
	[
		/^boxplot: y is the groups \(nominal\)$/,
		() => ({
			en: 'A box plot draws one box per group: put a nominal or ordinal field on y, without aggregate.',
			de: 'Ein Boxplot zeichnet eine Box pro Gruppe: Leg ein nominales oder ordinales Feld auf y, ohne Aggregation.'
		})
	]
];

/** A library's reason, by its opening words. */
const LIBRARY: Rule[] = [
	[
		/^matplotlib has no density estimate/,
		() => ({
			en: 'matplotlib has no density estimate of its own (pandas’ plot.kde needs SciPy, which the browser doesn’t load): use seaborn or Altair.',
			de: 'matplotlib hat keine eigene Dichteschätzung (pandas’ plot.kde braucht SciPy, das der Browser nicht lädt): Nimm seaborn oder Altair.'
		})
	],
	[
		/^plotly express has no density curve/,
		() => ({
			en: 'plotly express has no density curve (create_distplot needs SciPy, which the browser doesn’t load): use seaborn or Altair.',
			de: 'plotly express hat keine Dichtekurve (create_distplot braucht SciPy, das der Browser nicht lädt): Nimm seaborn oder Altair.'
		})
	],
	[
		/^plotly express fits a line only/,
		() => ({
			en: 'plotly express fits a line only as a scatter’s trendline, which needs statsmodels: use matplotlib, seaborn or Altair.',
			de: 'plotly express passt eine Gerade nur als Trendlinie eines Streudiagramms an, und die braucht statsmodels: Nimm matplotlib, seaborn oder Altair.'
		})
	],
	[
		/^seaborn draws on Cartesian axes only/,
		() => ({
			en: 'seaborn draws on Cartesian axes only: use matplotlib, plotly or Altair for polar bars.',
			de: 'seaborn zeichnet nur auf kartesischen Achsen: Nimm für polare Balken matplotlib, plotly oder Altair.'
		})
	],
	[
		/^seaborn’s histplot counts the rows/,
		() => ({
			en: 'seaborn’s histplot counts (or sums) per bin but doesn’t average: use matplotlib, plotly (histfunc="avg") or Altair.',
			de: 'seaborns histplot zählt (oder summiert) pro Klasse, mittelt aber nicht: Nimm matplotlib, plotly (histfunc="avg") oder Altair.'
		})
	]
];

const find = (rules: Rule[], message: string): Text | null => {
	for (const [re, text] of rules) {
		const m = message.match(re);
		if (m) return text(m);
	}
	return null;
};

/** A builder problem in words; null if there's no translation (the test makes sure there is). */
export function problemText(p: BuilderProblem, lang: Lang): string | null {
	const list = (xs: string[], and: string) =>
		xs.length > 1 ? `${xs.slice(0, -1).join(', ')} ${and} ${xs.at(-1)}` : xs.join('');
	if (p.code === 'two-lookups')
		return {
			en: `A chart takes one column from another table, and ${list(p.fields, 'and')} are ${p.fields.length}: keep one of them.`,
			de: `Ein Diagramm nimmt eine Spalte aus einer anderen Tabelle, und ${list(p.fields, 'und')} sind ${p.fields.length}: Behalte eine davon.`
		}[lang];
	if (p.code === 'same-field')
		return {
			en: `${p.field} is on both x and y, so the chart would only show the column against itself: pick another column for one of them.`,
			de: `${p.field} liegt auf x und auf y, das Diagramm zeigte die Spalte also nur gegen sich selbst: Wähl für eine der beiden eine andere Spalte.`
		}[lang];
	if (p.code === 'box-numeric')
		return {
			en: `${p.field} holds numbers, and the libraries read numbers on y as an axis, not as groups: group the boxes by a text column.`,
			de: `${p.field} enthält Zahlen, und die Bibliotheken lesen Zahlen auf y als Achse, nicht als Gruppen: Gruppier die Boxen nach einer Textspalte.`
		}[lang];
	if (p.code === 'log-nonpositive')
		return {
			en: `${p.field} has values of 0 or less, which a log scale can’t show.`,
			de: `${p.field} hat Werte von 0 oder weniger, die eine logarithmische Skala nicht zeigen kann.`
		}[lang];
	if (p.code === 'colour-numeric')
		return {
			en: `${p.field} holds numbers, and each library makes its own legend for those (seaborn a short one, plotly a colour bar): colour by a text column, or put the numbers on an axis.`,
			de: `${p.field} enthält Zahlen, und dafür macht jede Bibliothek ihre eigene Legende (seaborn eine kurze, plotly eine Farbleiste): Färb nach einer Textspalte, oder leg die Zahlen auf eine Achse.`
		}[lang];
	if (p.code === 'missing-values')
		return {
			en: `${p.field} has missing values, and plotly and Altair draw them as a group of their own (“nan”) while the others leave them out: pick another column.`,
			de: `${p.field} hat fehlende Werte, und plotly und Altair zeichnen sie als eigene Gruppe („nan“), die anderen lassen sie weg: Wähl eine andere Spalte.`
		}[lang];
	if (p.code === 'sort-ties')
		return {
			en: 'Some bars have the same value, and pandas and Vega order such ties differently: sort by name, or pick a value that differs.',
			de: 'Manche Balken haben denselben Wert, und pandas und Vega ordnen solche Gleichstände verschieden: Sortier nach Name, oder wähl einen Wert, der sich unterscheidet.'
		}[lang];
	if (p.code === 'negative-stack')
		return {
			en: 'Some segments are negative, and the libraries stack those differently (Vega below zero, matplotlib onto the others): drop the colour, or count instead.',
			de: 'Manche Segmente sind negativ, und die Bibliotheken stapeln sie verschieden (Vega unter null, matplotlib auf die anderen): Lass die Farbe weg, oder zähl stattdessen.'
		}[lang];
	if (p.code === 'too-many-panels')
		return {
			en: `${p.field} has ${p.n} values, one panel each: too many to compare side by side (the builder draws ${MAX_PANELS} at most). Facet by a column with fewer values.`,
			de: `${p.field} hat ${p.n} Werte, je ein Feld: zu viele, um sie nebeneinander zu vergleichen (der Baukasten zeichnet höchstens ${MAX_PANELS}). Facettier nach einer Spalte mit weniger Werten.`
		}[lang];
	if (p.code === 'inexact-bin')
		return {
			en: `Bins of ${p.step} aren’t exact in binary, so the libraries put the last edge a hair apart and a value on it lands in different bins: use a whole number, or a multiple of 0.25.`,
			de: `Klassen zu ${String(p.step).replace('.', ',')} sind binär nicht exakt, die Bibliotheken setzen die letzte Kante also um ein Haar verschieden, und ein Wert darauf landet in verschiedenen Klassen: Nimm eine ganze Zahl oder ein Vielfaches von 0,25.`
		}[lang];
	if (p.code === 'flat-colour')
		return {
			en: 'Every cell has the same value, so the colour can’t tell them apart: pick fields that split the rows unevenly.',
			de: 'Jede Zelle hat denselben Wert, die Farbe kann sie also nicht unterscheiden: Wähl Felder, die die Zeilen ungleich aufteilen.'
		}[lang];
	if (p.code === 'single-row-groups')
		return p.mark === 'line'
			? {
					en: 'Some colours have a single row here, and a line of one point draws nothing: colour by a field with fewer groups.',
					de: 'Manche Farben haben hier nur eine Zeile, und eine Linie aus einem Punkt zeichnet nichts: Färb nach einem Feld mit weniger Gruppen.'
				}[lang]
			: {
					en: 'Some groups hold a single value here (once, or repeated), and a box of one value is just a dash: group by a field with fewer groups.',
					de: 'Manche Gruppen haben hier nur einen Wert (einmal oder mehrfach), und eine Box aus einem Wert ist nur ein Strich: Gruppier nach einem Feld mit weniger Gruppen.'
				}[lang];
	return find(ENGINE, p.message)?.[lang] ?? null;
}

/** A library's reason for not writing a spec, in words. */
export function reasonText(reason: string, lang: Lang): string | null {
	return find(LIBRARY, reason)?.[lang] ?? null;
}

/** What a lesson's chart set that the builder has no menu for, in words (shown with a remove button). */
export function extraText(e: Extra, lang: Lang): string {
	const list = (xs: (string | number)[], or: string) => {
		const v = xs.length > 8 ? [...xs.slice(0, 8).map(String), '…'] : xs.map(String);
		return v.length > 1 && v.at(-1) !== '…'
			? `${v.slice(0, -1).join(', ')} ${or} ${v.at(-1)}`
			: v.join(', ');
	};
	if (e.kind === 'filter') {
		const f = e.filter;
		if ('oneOf' in f)
			return {
				en: `only rows where ${f.field} is ${list(f.oneOf, 'or')}`,
				de: `nur Zeilen, in denen ${f.field} ${list(f.oneOf, 'oder')} ist`
			}[lang];
		if ('gt' in f)
			return {
				en: `only rows where ${f.field} is above ${f.gt}`,
				de: `nur Zeilen, in denen ${f.field} über ${f.gt} liegt`
			}[lang];
		return {
			en: `only rows where ${f.field} is below ${f.lt}`,
			de: `nur Zeilen, in denen ${f.field} unter ${f.lt} liegt`
		}[lang];
	}
	if (e.kind === 'title')
		return {
			en: `${e.channel} axis titled “${e.title}”`,
			de: `${e.channel}-Achse heißt „${e.title}“`
		}[lang];
	if (e.kind === 'zero')
		return { en: `${e.channel} doesn’t start at 0`, de: `${e.channel} beginnt nicht bei 0` }[lang];
	if (e.kind === 'stack')
		return {
			en: `stacked to 100 % on ${e.channel}`,
			de: `auf ${e.channel} zu 100 % gestapelt`
		}[lang];
	if (e.kind === 'group')
		return {
			en: 'colours side by side (grouped bars)',
			de: 'Farben nebeneinander (gruppierte Balken)'
		}[lang];
	return {
		en: `${e.channel} in the order ${e.order.map(String).join(', ')}`,
		de: `${e.channel} in der Reihenfolge ${e.order.map(String).join(', ')}`
	}[lang];
}
