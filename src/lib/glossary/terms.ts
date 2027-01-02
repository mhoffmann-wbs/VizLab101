// The glossary (route `[lang=lang]/glossary/`), copied from PandasLab101 and filled with visualisation
// terms. Every term names the modules that explain it and, where there is one, the docs page of each
// library. Claims about what a library does by default are pinned in `terms.test.ts`.
import type { DocRef } from '#lib/docs/index.ts';
import type { Localized } from '#lib/i18n/langs.ts';

export interface GlossaryTerm {
	/** Stable kebab-case id; used as the anchor (`/glossary/#encoding`). */
	id: string;
	term: Localized;
	definition: Localized;
	/** Modules that explain the term, as 'chapter/slug' (1–3). */
	modules: string[];
	/** Docs pages of the libraries (built by `docs/`). */
	docs?: DocRef[];
	/** Ids of related terms. */
	see?: string[];
}

export const terms: GlossaryTerm[] = [
	// Grammar of graphics
	{
		id: 'grammar-of-graphics',
		term: { en: 'Grammar of graphics', de: 'Grammatik der Grafik' },
		definition: {
			en: 'A way to describe any chart as parts you combine: data, encodings (which column goes to which channel), a mark, a stat transform, scales, coordinates and facets. Altair and seaborn.objects are built on it; matplotlib and plotly express name the chart type instead.',
			de: 'Eine Art, jedes Diagramm aus Teilen zu beschreiben, die du kombinierst: Daten, Kodierungen (welche Spalte auf welchen Kanal geht), eine Markierung, eine Statistik-Transformation, Skalen, Koordinaten und Facetten. Altair und seaborn.objects bauen darauf auf; matplotlib und plotly express benennen stattdessen den Diagrammtyp.'
		},
		modules: ['grammar/data-aesthetics-marks', 'grammar/layers'],
		docs: [
			{ lib: 'altair', guide: 'encodings/index' },
			{ lib: 'seaborn', guide: 'tutorial/objects_interface' }
		],
		see: ['encoding', 'mark', 'stat-transform', 'scale', 'facet']
	},
	{
		id: 'encoding',
		term: { en: 'Encoding', de: 'Kodierung (Encoding)' },
		definition: {
			en: 'The rule that maps a column to a visual channel: `wing_mm` to x, `species` to colour. One chart can encode several columns at once, one per channel.',
			de: 'Die Regel, die eine Spalte auf einen visuellen Kanal abbildet: `wing_mm` auf x, `species` auf Farbe. Ein Diagramm kann mehrere Spalten zugleich kodieren, eine je Kanal.'
		},
		modules: ['grammar/data-aesthetics-marks', 'perception/encoding-ranking'],
		docs: [
			{ lib: 'altair', guide: 'encodings/index' },
			{ lib: 'altair', guide: 'encodings/channel_options' }
		],
		see: ['channel', 'mark', 'encoding-ranking']
	},
	{
		id: 'channel',
		term: { en: 'Channel', de: 'Kanal' },
		definition: {
			en: 'A visual property a mark can vary: position on x or y, length, angle, area, colour hue, lightness, shape, size. In Altair each channel is a class (`alt.X`, `alt.Color`); in seaborn they are the arguments `x`, `y`, `hue`, `size`, `style`.',
			de: 'Eine visuelle Eigenschaft, die eine Markierung variieren kann: Position auf x oder y, Länge, Winkel, Fläche, Farbton, Helligkeit, Form, Größe. In Altair ist jeder Kanal eine Klasse (`alt.X`, `alt.Color`); in seaborn sind es die Argumente `x`, `y`, `hue`, `size`, `style`.'
		},
		modules: ['grammar/data-aesthetics-marks', 'seaborn/relational'],
		docs: [
			{ lib: 'altair', api: 'channels/Color' },
			{ lib: 'seaborn', guide: 'tutorial/relational' }
		],
		see: ['encoding', 'hue']
	},
	{
		id: 'mark',
		term: { en: 'Mark', de: 'Markierung (Mark)' },
		definition: {
			en: 'The geometric thing that stands for a row or a group: a point, a bar, a line, an area, a rect, a text. Change the mark and keep the encodings, and you get another chart type from the same data.',
			de: 'Das geometrische Ding, das für eine Zeile oder eine Gruppe steht: ein Punkt, ein Balken, eine Linie, eine Fläche, ein Rechteck, ein Text. Tauschst du die Markierung und behältst die Kodierungen, bekommst du aus denselben Daten einen anderen Diagrammtyp.'
		},
		modules: ['grammar/data-aesthetics-marks'],
		docs: [{ lib: 'altair', guide: 'marks/index' }],
		see: ['encoding', 'grammar-of-graphics']
	},
	{
		id: 'stat-transform',
		term: { en: 'Stat transform', de: 'Statistik-Transformation' },
		definition: {
			en: 'A computation between the data and the mark: counting rows in bins (histogram), a mean per group, a smoothed density, a fitted line. The chart then draws the computed table, not the raw rows.',
			de: 'Eine Berechnung zwischen Daten und Markierung: Zeilen in Klassen zählen (Histogramm), ein Mittelwert je Gruppe, eine geglättete Dichte, eine angepasste Gerade. Das Diagramm zeichnet dann die berechnete Tabelle, nicht die Rohzeilen.'
		},
		modules: ['grammar/stat-transforms'],
		docs: [
			{ lib: 'altair', guide: 'transform/aggregate' },
			{ lib: 'altair', guide: 'transform/bin' }
		],
		see: ['bin', 'kde', 'regression-line']
	},
	{
		id: 'scale',
		term: { en: 'Scale', de: 'Skala' },
		definition: {
			en: 'The function from data values to a channel: from grams to pixels on y, from species to colours. Linear, log, band (one slot per category) and colour scales are the common kinds; the axis or legend is the scale drawn for the reader.',
			de: 'Die Funktion von Datenwerten auf einen Kanal: von Gramm auf Pixel auf y, von Arten auf Farben. Linear, logarithmisch, Band (ein Platz je Kategorie) und Farbskalen sind die üblichen Arten; Achse oder Legende ist die Skala, für deinen Leser gezeichnet.'
		},
		modules: ['grammar/scales'],
		docs: [
			{ lib: 'altair', api: 'core/Scale' },
			{ lib: 'matplotlib', guide: 'users/explain/axes/axes_scales' }
		],
		see: ['log-scale', 'domain', 'legend']
	},
	{
		id: 'log-scale',
		term: { en: 'Log scale', de: 'Logarithmische Skala' },
		definition: {
			en: 'A scale on which equal distances are equal ratios: 1 to 10 is as far as 10 to 100. It shows values that span orders of magnitude and makes growth by a factor a straight line; a log scale has no place for 0.',
			de: 'Eine Skala, auf der gleiche Abstände gleiche Verhältnisse sind: 1 bis 10 ist so weit wie 10 bis 100. Sie zeigt Werte über mehrere Größenordnungen und macht Wachstum um einen Faktor zur Geraden; für 0 hat eine Log-Skala keinen Platz.'
		},
		modules: ['grammar/scales'],
		docs: [
			{ lib: 'matplotlib', api: 'axes.Axes.set_xscale' },
			{ lib: 'plotly', guide: 'log-plot' }
		],
		see: ['scale']
	},
	{
		id: 'domain',
		term: { en: 'Domain and range', de: 'Domain und Range' },
		definition: {
			en: 'A scale’s domain is the span of data values it covers (0 to 300 birds); its range is what they map to (pixels, colours). Where the domain starts decides whether a bar chart starts at zero.',
			de: 'Die Domain einer Skala ist der Bereich der Datenwerte, den sie abdeckt (0 bis 300 Vögel); ihre Range ist das, worauf sie abgebildet werden (Pixel, Farben). Wo die Domain beginnt, entscheidet, ob ein Balkendiagramm bei null beginnt.'
		},
		modules: ['grammar/scales', 'perception/bars-start-at-zero'],
		docs: [
			{ lib: 'altair', api: 'core/Scale' },
			{ lib: 'matplotlib', api: 'axes.Axes.set_ylim' }
		],
		see: ['scale', 'truncated-axis']
	},
	{
		id: 'facet',
		term: { en: 'Facet (small multiples)', de: 'Facette (Small Multiples)' },
		definition: {
			en: 'One panel per value of a column, all drawn the same way, usually on shared axes. Facets put groups side by side instead of on top of each other.',
			de: 'Ein Feld je Wert einer Spalte, alle gleich gezeichnet, meist mit gemeinsamen Achsen. Facetten stellen Gruppen nebeneinander statt übereinander.'
		},
		modules: ['grammar/facets', 'story/small-multiples-vs-overlay'],
		docs: [
			{ lib: 'altair', api: 'channels/Facet' },
			{ lib: 'seaborn', api: 'relplot' },
			{ lib: 'plotly', guide: 'facet-plots' }
		],
		see: ['shared-axes', 'figure-level']
	},
	{
		id: 'shared-axes',
		term: { en: 'Shared axes', de: 'Gemeinsame Achsen' },
		definition: {
			en: 'Panels that use the same scale on x or y, so a height in one panel means the same number in the next. Independent axes let each panel fill its space, and then the panels can no longer be compared by eye.',
			de: 'Felder, die auf x oder y dieselbe Skala verwenden, sodass eine Höhe in einem Feld dieselbe Zahl bedeutet wie im nächsten. Unabhängige Achsen lassen jedes Feld seinen Platz füllen, und dann kannst du die Felder nicht mehr mit dem Auge vergleichen.'
		},
		modules: ['grammar/facets', 'matplotlib/subplots-layout'],
		docs: [
			{ lib: 'altair', guide: 'scale_resolve' },
			{ lib: 'matplotlib', api: 'pyplot.subplots' }
		],
		see: ['facet']
	},
	{
		id: 'layer',
		term: { en: 'Layer', de: 'Ebene (Layer)' },
		definition: {
			en: 'A second mark drawn on the same axes from the same or another table: points plus a line of means, bars plus a reference rule. Layers share their scales.',
			de: 'Eine zweite Markierung auf denselben Achsen, aus derselben oder einer anderen Tabelle: Punkte plus eine Linie der Mittelwerte, Balken plus eine Referenzlinie. Ebenen teilen sich ihre Skalen.'
		},
		modules: ['grammar/layers'],
		docs: [
			{ lib: 'altair', api: 'api/layer' },
			{ lib: 'seaborn', api: 'objects.Plot.add' }
		],
		see: ['grammar-of-graphics', 'dual-axis']
	},
	{
		id: 'coordinates',
		term: { en: 'Coordinate system', de: 'Koordinatensystem' },
		definition: {
			en: 'How the two position channels are laid out on the page: Cartesian (x across, y up) or polar (angle and radius). A pie is a stacked bar in polar coordinates.',
			de: 'Wie die beiden Positionskanäle auf der Seite angeordnet sind: kartesisch (x quer, y nach oben) oder polar (Winkel und Radius). Ein Kreisdiagramm ist ein gestapelter Balken in Polarkoordinaten.'
		},
		modules: ['grammar/coordinates'],
		docs: [
			{ lib: 'matplotlib', guide: 'gallery/pie_and_polar_charts/polar_bar' },
			{ lib: 'altair', api: 'channels/Theta' }
		],
		see: ['pie-chart']
	},
	{
		id: 'measurement-type',
		term: { en: 'Measurement type', de: 'Messniveau' },
		definition: {
			en: 'What kind of values a column holds: nominal (categories without order, species), ordinal (ordered categories, fat score), quantitative (numbers, wing length) or temporal (dates). Altair asks for it with `:N`, `:O`, `:Q`, `:T`; it decides the scale, the axis and the default colours.',
			de: 'Welche Art von Werten eine Spalte enthält: nominal (Kategorien ohne Reihenfolge, Art), ordinal (geordnete Kategorien, Fettstufe), quantitativ (Zahlen, Flügellänge) oder zeitlich (Datum). Altair fragt danach mit `:N`, `:O`, `:Q`, `:T`; es entscheidet Skala, Achse und Standardfarben.'
		},
		modules: ['grammar/data-aesthetics-marks', 'colour/palette-types'],
		docs: [{ lib: 'altair', guide: 'encodings/index' }],
		see: ['encoding', 'categorical-palette', 'sequential-palette']
	},

	// Choosing a chart
	{
		id: 'histogram',
		term: { en: 'Histogram', de: 'Histogramm' },
		definition: {
			en: 'Bars over a number line, each as tall as the number of values in its bin. It shows the shape of one column: where the values pile up, how far they spread, humps and gaps. Its look depends on the bins you choose.',
			de: 'Balken über einem Zahlenstrahl, jeder so hoch wie die Zahl der Werte in seiner Klasse. Es zeigt die Form einer Spalte: wo sich die Werte häufen, wie weit sie streuen, Gipfel und Lücken. Sein Aussehen hängt von den Klassen ab, die du wählst.'
		},
		modules: ['choosing/distribution', 'why-look/first-look', 'honest/binning-choices'],
		docs: [
			{ lib: 'matplotlib', api: 'axes.Axes.hist' },
			{ lib: 'seaborn', api: 'histplot' },
			{ lib: 'plotly', api: 'express.histogram' }
		],
		see: ['bin', 'kde', 'box-plot']
	},
	{
		id: 'bin',
		term: { en: 'Bin', de: 'Klasse (Bin)' },
		definition: {
			en: 'One interval of a histogram. Width and start are choices: `plt.hist` draws 10 bins across the range by default, seaborn’s `histplot` asks NumPy’s "auto" rule. Values on an edge go to the bin on the right, except in the last bin.',
			de: 'Ein Intervall eines Histogramms. Breite und Start sind Entscheidungen: `plt.hist` zeichnet standardmäßig 10 Klassen über den Bereich, seaborns `histplot` fragt NumPys Regel "auto". Werte auf einer Kante gehören zur Klasse rechts, außer in der letzten Klasse.'
		},
		modules: ['honest/binning-choices', 'grammar/stat-transforms'],
		docs: [
			{ lib: 'matplotlib', api: 'axes.Axes.hist' },
			{ lib: 'altair', api: 'core/BinParams' }
		],
		see: ['histogram']
	},
	{
		id: 'kde',
		term: { en: 'Kernel density estimate (KDE)', de: 'Kerndichteschätzung (KDE)' },
		definition: {
			en: 'A smooth curve for a distribution: a small bump at every value, added up. The bandwidth decides how wide the bumps are, like the bin width of a histogram; seaborn’s `kdeplot` picks it with Scott’s rule, and `bw_adjust` scales it.',
			de: 'Eine glatte Kurve für eine Verteilung: ein kleiner Hügel an jedem Wert, aufaddiert. Die Bandbreite entscheidet, wie breit die Hügel sind, wie die Klassenbreite eines Histogramms; seaborns `kdeplot` wählt sie mit Scotts Regel, und `bw_adjust` skaliert sie.'
		},
		modules: ['choosing/distribution', 'seaborn/distributions'],
		docs: [
			{ lib: 'seaborn', api: 'kdeplot' },
			{ lib: 'seaborn', guide: 'tutorial/distributions' }
		],
		see: ['histogram', 'violin-plot']
	},
	{
		id: 'ecdf',
		term: { en: 'ECDF', de: 'ECDF (empirische Verteilungsfunktion)' },
		definition: {
			en: 'A step line that rises by one row’s share at every value: at each x it shows what fraction of the values is at or below x. It needs no bins, and medians and quartiles can be read straight off it.',
			de: 'Eine Stufenlinie, die an jedem Wert um den Anteil einer Zeile steigt: An jedem x zeigt sie, welcher Anteil der Werte höchstens x ist. Sie braucht keine Klassen, und Median und Quartile liest du direkt ab.'
		},
		modules: ['choosing/distribution', 'seaborn/distributions'],
		docs: [{ lib: 'seaborn', api: 'ecdfplot' }],
		see: ['histogram', 'quartile']
	},
	{
		id: 'box-plot',
		term: { en: 'Box plot', de: 'Boxplot' },
		definition: {
			en: 'A box from the first to the third quartile with a line at the median, whiskers out to the furthest values within 1.5 times the box’s height, and the values beyond drawn one by one. It summarises a distribution in five numbers and hides its shape: two humps look like one box.',
			de: 'Eine Box vom ersten bis zum dritten Quartil mit einer Linie am Median, Whiskern bis zu den äußersten Werten innerhalb des 1,5-Fachen der Boxhöhe, und die Werte darüber hinaus einzeln gezeichnet. Er fasst eine Verteilung in fünf Zahlen zusammen und verbirgt ihre Form: Zwei Gipfel sehen aus wie eine Box.'
		},
		modules: ['choosing/distribution', 'seaborn/categorical'],
		docs: [
			{ lib: 'matplotlib', api: 'axes.Axes.boxplot' },
			{ lib: 'seaborn', api: 'boxplot' },
			{ lib: 'plotly', api: 'express.box' }
		],
		see: ['quartile', 'outlier', 'violin-plot']
	},
	{
		id: 'quartile',
		term: { en: 'Quartile and median', de: 'Quartil und Median' },
		definition: {
			en: 'The median is the middle value; the first and third quartiles cut off the lowest and highest quarter. Between two rows the value has to be interpolated, and libraries do that differently, so the same data can give slightly different boxes.',
			de: 'Der Median ist der mittlere Wert; erstes und drittes Quartil schneiden das unterste und oberste Viertel ab. Zwischen zwei Zeilen muss der Wert interpoliert werden, und die Bibliotheken tun das verschieden, sodass dieselben Daten leicht verschiedene Boxen ergeben können.'
		},
		modules: ['choosing/distribution', 'why-look/first-look'],
		docs: [
			{ lib: 'pandas', api: 'Series.describe' },
			{ lib: 'pandas', api: 'Series.median' }
		],
		see: ['box-plot']
	},
	{
		id: 'outlier',
		term: { en: 'Outlier', de: 'Ausreißer' },
		definition: {
			en: 'A value far from the rest. It may be a rare real bird or an error (a slipped decimal point, a swapped column). A chart shows you where it is; only the data’s story says which of the two it is.',
			de: 'Ein Wert weit weg vom Rest. Er kann ein seltener echter Vogel sein oder ein Fehler (ein verrutschtes Komma, eine vertauschte Spalte). Ein Diagramm zeigt dir, wo er liegt; nur die Geschichte der Daten sagt, welches von beiden er ist.'
		},
		modules: ['eda/quality-by-eye', 'eda/univariate'],
		see: ['box-plot', 'eda']
	},
	{
		id: 'violin-plot',
		term: { en: 'Violin plot', de: 'Violinplot' },
		definition: {
			en: 'A KDE drawn mirrored around a centre line, one per group. Unlike a box it shows the shape, humps included; like any KDE it can draw a smooth curve where there are only a few values.',
			de: 'Eine KDE, gespiegelt um eine Mittellinie gezeichnet, eine je Gruppe. Anders als eine Box zeigt sie die Form, Gipfel eingeschlossen; wie jede KDE kann sie eine glatte Kurve zeichnen, wo nur wenige Werte sind.'
		},
		modules: ['seaborn/categorical'],
		docs: [{ lib: 'seaborn', api: 'violinplot' }],
		see: ['kde', 'box-plot']
	},
	{
		id: 'strip-plot',
		term: { en: 'Strip and swarm plot', de: 'Strip- und Swarmplot' },
		definition: {
			en: 'Every value as a dot along a category axis. A strip plot jitters the dots sideways at random; a swarm plot moves them aside just enough not to overlap. Both show every bird, so they suit small groups.',
			de: 'Jeder Wert als Punkt entlang einer Kategorienachse. Ein Stripplot verschiebt die Punkte zufällig zur Seite; ein Swarmplot rückt sie gerade so weit, dass sie sich nicht überlappen. Beide zeigen jeden Vogel, passen also zu kleinen Gruppen.'
		},
		modules: ['seaborn/categorical'],
		docs: [
			{ lib: 'seaborn', api: 'stripplot' },
			{ lib: 'seaborn', api: 'swarmplot' }
		],
		see: ['jitter', 'box-plot']
	},
	{
		id: 'scatter-plot',
		term: { en: 'Scatter plot', de: 'Streudiagramm' },
		definition: {
			en: 'One dot per row, one column on x and another on y. It shows how two numbers go together: a trend, clusters, a curve, the odd dot far off.',
			de: 'Ein Punkt je Zeile, eine Spalte auf x und eine andere auf y. Es zeigt, wie zwei Zahlen zusammenhängen: ein Trend, Gruppen, eine Kurve, der einzelne Punkt weit draußen.'
		},
		modules: ['choosing/relationship', 'eda/bivariate'],
		docs: [
			{ lib: 'matplotlib', api: 'axes.Axes.scatter' },
			{ lib: 'seaborn', api: 'scatterplot' },
			{ lib: 'plotly', api: 'express.scatter' }
		],
		see: ['correlation', 'overplotting']
	},
	{
		id: 'correlation',
		term: { en: 'Correlation (r)', de: 'Korrelation (r)' },
		definition: {
			en: 'Pearson’s r, from −1 to 1: how well a straight line fits a scatter. The same r can belong to very different pictures (Anscombe’s quartet), and a curve or two groups can give an r near 0 or a misleading high one, so look at the scatter first.',
			de: 'Pearsons r, von −1 bis 1: wie gut eine Gerade auf eine Punktwolke passt. Dasselbe r kann zu sehr verschiedenen Bildern gehören (Anscombes Quartett), und eine Kurve oder zwei Gruppen können ein r nahe 0 oder ein irreführend hohes ergeben, also schau zuerst die Punktwolke an.'
		},
		modules: ['why-look/same-stats', 'eda/multivariate'],
		docs: [
			{ lib: 'pandas', api: 'DataFrame.corr' },
			{ lib: 'seaborn', api: 'heatmap' }
		],
		see: ['scatter-plot', 'anscombe']
	},
	{
		id: 'anscombe',
		term: { en: 'Anscombe’s quartet', de: 'Anscombes Quartett' },
		definition: {
			en: 'Four small tables (Anscombe, 1973) with the same means, variances, r and regression line but four different pictures: a cloud, a curve, a line with one outlier, a column with one far point. Here they are four nets of wind and birds.',
			de: 'Vier kleine Tabellen (Anscombe, 1973) mit denselben Mittelwerten, Varianzen, demselben r und derselben Regressionsgeraden, aber vier verschiedenen Bildern: eine Wolke, eine Kurve, eine Gerade mit einem Ausreißer, eine Säule mit einem fernen Punkt. Hier sind es vier Netze mit Wind und Vögeln.'
		},
		modules: ['why-look/same-stats'],
		see: ['correlation']
	},
	{
		id: 'regression-line',
		term: { en: 'Regression line', de: 'Regressionsgerade' },
		definition: {
			en: 'The straight line through a scatter that leaves the smallest squared vertical distances. seaborn’s `regplot` draws it with a band: a 95 % bootstrap interval for where the line could lie, not for where the birds lie.',
			de: 'Die Gerade durch eine Punktwolke mit den kleinsten quadrierten senkrechten Abständen. seaborns `regplot` zeichnet sie mit einem Band: einem 95-%-Bootstrap-Intervall dafür, wo die Gerade liegen könnte, nicht dafür, wo die Vögel liegen.'
		},
		modules: ['seaborn/regression', 'grammar/stat-transforms'],
		docs: [
			{ lib: 'seaborn', api: 'regplot' },
			{ lib: 'altair', guide: 'transform/regression' }
		],
		see: ['scatter-plot', 'confidence-band']
	},
	{
		id: 'confidence-band',
		term: { en: 'Error bar and confidence band', de: 'Fehlerbalken und Konfidenzband' },
		definition: {
			en: 'A bar or shaded band around an estimate, such as a mean per group. It can show very different things (the spread of the values, a standard error, a confidence interval), so a chart with one should say which.',
			de: 'Ein Balken oder schattiertes Band um eine Schätzung, etwa einen Mittelwert je Gruppe. Es kann sehr Verschiedenes zeigen (die Streuung der Werte, einen Standardfehler, ein Konfidenzintervall), also sollte ein Diagramm damit sagen, was.'
		},
		modules: ['seaborn/regression', 'seaborn/categorical'],
		docs: [
			{ lib: 'seaborn', api: 'pointplot' },
			{ lib: 'seaborn', api: 'barplot' }
		],
		see: ['regression-line', 'confidence-interval']
	},
	{
		id: 'confidence-interval',
		term: {
			en: 'Confidence interval and standard error',
			de: 'Konfidenzintervall und Standardfehler'
		},
		definition: {
			en: 'Two ways to say how sure a mean is. The standard error is the standard deviation divided by √n: how far the mean of n values typically lands from the mean you would get with endless data. A 95 % confidence interval reaches about two standard errors either side. seaborn draws a 95 % interval by default and finds it by bootstrap (1,000 resamples, a little different on every run unless you pass `seed=`). Both shrink as n grows, unlike the standard deviation, which shows how far single values spread.',
			de: 'Zwei Arten zu sagen, wie sicher ein Mittelwert ist. Der Standardfehler ist die Standardabweichung geteilt durch √n: wie weit der Mittelwert von n Werten typischerweise von dem Mittelwert entfernt liegt, den du mit unendlich vielen Daten bekämst. Ein 95-%-Konfidenzintervall reicht etwa zwei Standardfehler nach beiden Seiten. seaborn zeichnet standardmäßig ein 95-%-Intervall und findet es per Bootstrap (1.000 Stichproben, bei jedem Lauf etwas anders, außer du gibst `seed=` an). Beide werden mit wachsendem n kleiner, anders als die Standardabweichung, die zeigt, wie weit einzelne Werte streuen.'
		},
		modules: ['seaborn/categorical', 'seaborn/relational'],
		docs: [
			{ lib: 'seaborn', guide: 'tutorial/error_bars' },
			{ lib: 'seaborn', api: 'barplot' },
			{ lib: 'seaborn', api: 'lineplot' }
		],
		see: ['confidence-band']
	},
	{
		id: 'line-chart',
		term: { en: 'Line chart', de: 'Liniendiagramm' },
		definition: {
			en: 'Points in order joined by a line, usually over time. The line says the values in between exist; for separate categories use bars or dots instead.',
			de: 'Punkte in Reihenfolge, durch eine Linie verbunden, meist über die Zeit. Die Linie sagt, dass es die Werte dazwischen gibt; für getrennte Kategorien nimm stattdessen Balken oder Punkte.'
		},
		modules: ['choosing/change-over-time'],
		docs: [
			{ lib: 'matplotlib', api: 'axes.Axes.plot' },
			{ lib: 'seaborn', api: 'lineplot' },
			{ lib: 'plotly', api: 'express.line' }
		],
		see: ['rolling-mean', 'aspect-ratio']
	},
	{
		id: 'rolling-mean',
		term: { en: 'Rolling mean', de: 'Gleitender Mittelwert' },
		definition: {
			en: 'The mean of a window that slides along a series, such as the last 7 days at each day. It smooths day-to-day noise so the trend shows; the window width is a choice, and a centred window is not the same as a trailing one.',
			de: 'Der Mittelwert eines Fensters, das eine Reihe entlanggleitet, etwa der letzten 7 Tage an jedem Tag. Er glättet das Rauschen von Tag zu Tag, sodass der Trend sichtbar wird; die Fensterbreite ist eine Entscheidung, und ein zentriertes Fenster ist nicht dasselbe wie ein nachlaufendes.'
		},
		modules: ['choosing/change-over-time'],
		docs: [{ lib: 'pandas', api: 'Series.rolling' }],
		see: ['line-chart']
	},
	{
		id: 'bar-chart',
		term: { en: 'Bar chart', de: 'Balkendiagramm' },
		definition: {
			en: 'One bar per category, as long as its value. The eye compares lengths, so the bars must start at zero. Sorted by value, the ranking reads at a glance; horizontal bars leave room for long names.',
			de: 'Ein Balken je Kategorie, so lang wie ihr Wert. Das Auge vergleicht Längen, also müssen die Balken bei null beginnen. Nach Wert sortiert liest du die Rangfolge auf einen Blick; waagrechte Balken lassen Platz für lange Namen.'
		},
		modules: ['choosing/comparison', 'perception/bars-start-at-zero'],
		docs: [
			{ lib: 'matplotlib', api: 'axes.Axes.bar' },
			{ lib: 'seaborn', api: 'barplot' },
			{ lib: 'plotly', api: 'express.bar' }
		],
		see: ['truncated-axis', 'stacked-bars', 'grouped-bars']
	},
	{
		id: 'stacked-bars',
		term: { en: 'Stacked bars', de: 'Gestapelte Balken' },
		definition: {
			en: 'Bars split into segments, one per group. The total and the bottom segment read well; the middle segments have no common baseline and are hard to compare. Stacked to 100 %, they show shares instead of counts.',
			de: 'Balken, in Segmente je Gruppe geteilt. Die Summe und das unterste Segment liest du gut; die mittleren Segmente haben keine gemeinsame Grundlinie und sind schwer zu vergleichen. Auf 100 % gestapelt zeigen sie Anteile statt Anzahlen.'
		},
		modules: ['choosing/composition', 'perception/encoding-ranking'],
		docs: [{ lib: 'pandas', api: 'DataFrame.plot.bar' }],
		see: ['bar-chart', 'pie-chart']
	},
	{
		id: 'grouped-bars',
		term: { en: 'Grouped bars', de: 'Gruppierte Balken' },
		definition: {
			en: 'Bars of several groups side by side within each category, all from one baseline, so every bar can be compared with every other. Stacked bars compare totals instead. Libraries differ in their default: seaborn’s barplot puts the `hue` groups side by side, plotly express stacks them (`barmode="relative"`) until you pass `barmode="group"`, and Altair stacks them until you add `xOffset`.',
			de: 'Balken mehrerer Gruppen nebeneinander innerhalb jeder Kategorie, alle von einer Grundlinie aus, sodass sich jeder Balken mit jedem anderen vergleichen lässt. Gestapelte Balken vergleichen stattdessen Summen. Die Bibliotheken haben verschiedene Voreinstellungen: seaborns barplot setzt die `hue`-Gruppen nebeneinander, plotly express stapelt sie (`barmode="relative"`), bis du `barmode="group"` angibst, und Altair stapelt sie, bis du `xOffset` ergänzt.'
		},
		modules: ['choosing/comparison'],
		docs: [
			{ lib: 'seaborn', api: 'barplot' },
			{ lib: 'plotly', api: 'express.bar' },
			{ lib: 'altair', api: 'channels/XOffset' }
		],
		see: ['bar-chart', 'stacked-bars']
	},
	{
		id: 'pie-chart',
		term: { en: 'Pie chart', de: 'Kreisdiagramm' },
		definition: {
			en: 'A circle cut into wedges whose angles are shares of a whole. The eye judges angles and areas worse than lengths, so close shares are hard to rank; a 3D pie adds a distortion that depends on the turn.',
			de: 'Ein Kreis, in Stücke geschnitten, deren Winkel Anteile eines Ganzen sind. Das Auge beurteilt Winkel und Flächen schlechter als Längen, also sind ähnliche Anteile schwer zu ordnen; ein 3D-Kreis fügt eine Verzerrung hinzu, die von der Drehung abhängt.'
		},
		modules: ['choosing/composition', 'honest/pies-and-3d'],
		docs: [
			{ lib: 'matplotlib', api: 'axes.Axes.pie' },
			{ lib: 'altair', guide: 'marks/arc' }
		],
		see: ['encoding-ranking', 'coordinates']
	},
	{
		id: 'heat-map',
		term: { en: 'Heat map', de: 'Heatmap' },
		definition: {
			en: 'A grid of cells, one per pair of categories (hour × month), coloured by a value. It shows a pattern across two keys at once; the exact numbers need labels in the cells.',
			de: 'Ein Gitter aus Zellen, eine je Paar von Kategorien (Stunde × Monat), nach einem Wert eingefärbt. Sie zeigt ein Muster über zwei Schlüssel zugleich; für die genauen Zahlen brauchst du Beschriftungen in den Zellen.'
		},
		modules: ['eda/time-patterns', 'eda/multivariate'],
		docs: [
			{ lib: 'seaborn', api: 'heatmap' },
			{ lib: 'plotly', api: 'express.imshow' },
			{ lib: 'altair', guide: 'marks/rect' }
		],
		see: ['sequential-palette', 'colour-bar']
	},
	{
		id: 'histogram-2d',
		term: { en: '2D histogram', de: '2D-Histogramm' },
		definition: {
			en: 'A histogram over two columns: the plane is cut into rectangles (or hexagons), and each is coloured by how many points fall into it. Where points sit on top of each other, it shows how many there are. In matplotlib’s `hist2d` an empty cell gets the colour map’s lowest colour, like a cell with few points, unless `cmin=1` leaves it blank.',
			de: 'Ein Histogramm über zwei Spalten: Die Ebene wird in Rechtecke (oder Sechsecke) geteilt, und jedes wird nach der Zahl der Punkte darin eingefärbt. Wo Punkte übereinander liegen, zeigt es, wie viele es sind. In matplotlibs `hist2d` bekommt eine leere Zelle die unterste Farbe der Farbskala, wie eine Zelle mit wenigen Punkten, außer `cmin=1` lässt sie leer.'
		},
		modules: ['perception/overplotting', 'eda/bivariate'],
		docs: [
			{ lib: 'matplotlib', api: 'axes.Axes.hist2d' },
			{ lib: 'matplotlib', api: 'axes.Axes.hexbin' }
		],
		see: ['overplotting', 'histogram', 'heat-map']
	},
	{
		id: 'pair-plot',
		term: { en: 'Pair plot', de: 'Pairplot' },
		definition: {
			en: 'A grid with a scatter for every pair of numeric columns and each column’s distribution on the diagonal. A first look at many columns at once.',
			de: 'Ein Gitter mit einem Streudiagramm für jedes Paar numerischer Spalten und der Verteilung jeder Spalte auf der Diagonalen. Ein erster Blick auf viele Spalten zugleich.'
		},
		modules: ['eda/multivariate', 'seaborn/figure-level'],
		docs: [{ lib: 'seaborn', api: 'pairplot' }],
		see: ['scatter-plot', 'correlation']
	},

	// Perception
	{
		id: 'marginal-plot',
		term: { en: 'Marginal plot', de: 'Randverteilung (Marginal Plot)' },
		definition: {
			en: 'A scatter plot with the distribution of each column along its edge: a histogram of x on top, one of y on the side. It puts the one-column view back next to the two-column one, so you see how many points each part of the cloud holds and where gaps are. seaborn’s `jointplot` draws one and returns a `JointGrid`.',
			de: 'Ein Streudiagramm mit der Verteilung jeder Spalte an seinem Rand: ein Histogramm von x oben, eins von y an der Seite. Es stellt die Sicht auf eine Spalte neben die auf zwei, sodass du siehst, wie viele Punkte jeder Teil der Wolke enthält und wo Lücken sind. seaborns `jointplot` zeichnet eins und gibt ein `JointGrid` zurück.'
		},
		modules: ['eda/bivariate'],
		docs: [
			{ lib: 'seaborn', api: 'jointplot' },
			{ lib: 'seaborn', api: 'JointGrid' }
		],
		see: ['scatter-plot', 'histogram']
	},
	{
		id: 'encoding-ranking',
		term: { en: 'Ranking of encodings', de: 'Rangfolge der Kodierungen' },
		definition: {
			en: 'Cleveland and McGill (1984) measured how exactly people read values: position on a common scale best, then length, angle and slope, area, and colour last. Put the comparison that matters on the best channel.',
			de: 'Cleveland und McGill (1984) haben gemessen, wie genau Menschen Werte ablesen: Position auf einer gemeinsamen Skala am besten, dann Länge, Winkel und Steigung, Fläche, und Farbe zuletzt. Leg den Vergleich, auf den es ankommt, auf den besten Kanal.'
		},
		modules: ['perception/encoding-ranking'],
		see: ['channel', 'pie-chart']
	},
	{
		id: 'preattentive',
		term: { en: 'Preattentive feature', de: 'Präattentives Merkmal' },
		definition: {
			en: 'A property the eye finds without searching, such as one red dot among grey ones. Colour hue and lightness pop out; a combination of two features (red and round among red squares and blue circles) has to be searched for.',
			de: 'Eine Eigenschaft, die das Auge ohne Suchen findet, etwa ein roter Punkt unter grauen. Farbton und Helligkeit springen ins Auge; eine Kombination zweier Merkmale (rot und rund unter roten Quadraten und blauen Kreisen) musst du suchen.'
		},
		modules: ['perception/preattentive', 'colour/grey-plus-one'],
		see: ['highlight']
	},
	{
		id: 'overplotting',
		term: { en: 'Overplotting', de: 'Overplotting' },
		definition: {
			en: 'Dots drawn on top of dots, so a dense region looks no fuller than a sparse one. Remedies: transparency, smaller marks, jitter for values on a grid, or counting in hexagons or a 2D histogram.',
			de: 'Punkte, die auf Punkte gezeichnet werden, sodass eine dichte Gegend nicht voller aussieht als eine dünne. Abhilfe: Transparenz, kleinere Markierungen, Jitter für Werte auf einem Raster, oder Zählen in Sechsecken oder einem 2D-Histogramm.'
		},
		modules: ['perception/overplotting'],
		docs: [
			{ lib: 'matplotlib', api: 'axes.Axes.hexbin' },
			{ lib: 'matplotlib', api: 'axes.Axes.scatter' }
		],
		see: ['jitter', 'scatter-plot']
	},
	{
		id: 'jitter',
		term: { en: 'Jitter', de: 'Jitter' },
		definition: {
			en: 'A small random shift added to each dot’s position so that equal values no longer sit on top of each other. It changes the picture, not the data; keep it smaller than the gap between the real values.',
			de: 'Eine kleine zufällige Verschiebung der Position jedes Punktes, damit gleiche Werte nicht mehr aufeinander liegen. Sie ändert das Bild, nicht die Daten; halte sie kleiner als den Abstand zwischen den echten Werten.'
		},
		modules: ['perception/overplotting', 'seaborn/categorical'],
		docs: [
			{ lib: 'seaborn', api: 'stripplot' },
			{ lib: 'seaborn', api: 'objects.Jitter' }
		],
		see: ['overplotting', 'strip-plot']
	},
	{
		id: 'aspect-ratio',
		term: { en: 'Aspect ratio and banking', de: 'Seitenverhältnis und Banking' },
		definition: {
			en: 'A chart’s width against its height. The same line looks flat in a wide frame and steep in a tall one. Banking to 45° (Cleveland) picks the shape in which the typical segment of the line has a slope of about 45°, where slopes are compared best.',
			de: 'Breite eines Diagramms im Verhältnis zur Höhe. Dieselbe Linie wirkt in einem breiten Rahmen flach und in einem hohen steil. Banking auf 45° (Cleveland) wählt die Form, in der das typische Stück der Linie etwa 45° steigt, wo du Steigungen am besten vergleichst.'
		},
		modules: ['perception/aspect-ratio'],
		docs: [
			{ lib: 'matplotlib', api: 'axes.Axes.set_box_aspect' },
			{ lib: 'matplotlib', api: 'axes.Axes.set_aspect' }
		],
		see: ['line-chart']
	},

	// Colour
	{
		id: 'categorical-palette',
		term: { en: 'Categorical palette', de: 'Kategoriale Palette' },
		definition: {
			en: 'Colours of about equal weight with no order, one per category: matplotlib’s tab10 and plotly’s default both have 10 colours, after which they start again. Beyond six to eight groups colour stops telling them apart.',
			de: 'Farben von etwa gleichem Gewicht ohne Reihenfolge, eine je Kategorie: matplotlibs tab10 und plotlys Standard haben beide 10 Farben, danach beginnen sie von vorn. Über sechs bis acht Gruppen hinaus unterscheidet Farbe sie nicht mehr.'
		},
		modules: ['colour/palette-types'],
		docs: [
			{ lib: 'seaborn', guide: 'tutorial/color_palettes' },
			{ lib: 'plotly', guide: 'discrete-color' }
		],
		see: ['sequential-palette', 'diverging-palette', 'grey-plus-one']
	},
	{
		id: 'sequential-palette',
		term: { en: 'Sequential palette', de: 'Sequentielle Palette' },
		definition: {
			en: 'Colours that run from light to dark (or the other way) for values from low to high. The lightness carries the order, so it must change in one direction only.',
			de: 'Farben, die von hell nach dunkel (oder umgekehrt) laufen, für Werte von niedrig bis hoch. Die Helligkeit trägt die Reihenfolge, also darf sie sich nur in eine Richtung ändern.'
		},
		modules: ['colour/palette-types', 'colour/perceptual-uniformity'],
		docs: [
			{ lib: 'matplotlib', guide: 'users/explain/colors/colormaps' },
			{ lib: 'plotly', guide: 'colorscales' }
		],
		see: ['perceptual-uniformity', 'diverging-palette']
	},
	{
		id: 'diverging-palette',
		term: { en: 'Diverging palette', de: 'Divergierende Palette' },
		definition: {
			en: 'Two sequential palettes joined at a light middle, for values above and below a meaningful centre (0, the mean). The middle must sit on that centre; matplotlib’s `CenteredNorm` puts it there.',
			de: 'Zwei sequentielle Paletten, an einer hellen Mitte verbunden, für Werte über und unter einem bedeutsamen Zentrum (0, der Mittelwert). Die Mitte muss auf diesem Zentrum liegen; matplotlibs `CenteredNorm` legt sie dorthin.'
		},
		modules: ['colour/palette-types'],
		docs: [
			{ lib: 'matplotlib', api: 'colors.CenteredNorm' },
			{ lib: 'matplotlib', guide: 'users/explain/colors/colormapnorms' }
		],
		see: ['sequential-palette']
	},
	{
		id: 'perceptual-uniformity',
		term: { en: 'Perceptually uniform colour map', de: 'Wahrnehmungsgleichmäßige Farbskala' },
		definition: {
			en: 'A colour map in which equal steps in the data look like equal steps in colour, measured in a colour space such as CIELAB. viridis (matplotlib’s default) is one; jet is not: its lightness goes up and down, so it draws edges that aren’t in the data.',
			de: 'Eine Farbskala, in der gleiche Schritte in den Daten wie gleiche Farbschritte aussehen, gemessen in einem Farbraum wie CIELAB. viridis (matplotlibs Standard) ist eine; jet nicht: Seine Helligkeit geht auf und ab, also zeichnet es Kanten, die nicht in den Daten sind.'
		},
		modules: ['colour/perceptual-uniformity'],
		docs: [{ lib: 'matplotlib', guide: 'users/explain/colors/colormaps' }],
		see: ['sequential-palette', 'colour-vision-deficiency']
	},
	{
		id: 'colour-vision-deficiency',
		term: { en: 'Colour vision deficiency', de: 'Farbsehschwäche' },
		definition: {
			en: 'About 8 % of men and 0.5 % of women see red and green less apart (deuteranomaly and protanomaly are the common forms). A chart that tells groups apart by red against green only loses them; lightness, labels or shapes keep the message.',
			de: 'Etwa 8 % der Männer und 0,5 % der Frauen unterscheiden Rot und Grün schlechter (Deuteranomalie und Protanomalie sind die häufigen Formen). Ein Diagramm, das Gruppen nur durch Rot gegen Grün trennt, verliert sie für sie; Helligkeit, Beschriftungen oder Formen erhalten die Aussage.'
		},
		modules: ['colour/colour-vision-deficiency'],
		see: ['perceptual-uniformity', 'redundant-encoding']
	},
	{
		id: 'redundant-encoding',
		term: { en: 'Redundant encoding', de: 'Redundante Kodierung' },
		definition: {
			en: 'Showing the same column on two channels, such as colour and shape, or colour and a direct label. If one channel fails (in greyscale print, for a colour-blind reader), the other still carries it.',
			de: 'Dieselbe Spalte auf zwei Kanälen zeigen, etwa Farbe und Form, oder Farbe und eine direkte Beschriftung. Fällt ein Kanal aus (im Graustufendruck, für einen farbenblinden Leser), trägt der andere sie weiter.'
		},
		modules: ['colour/colour-vision-deficiency', 'colour/contrast-and-labels'],
		docs: [{ lib: 'altair', api: 'channels/Shape' }],
		see: ['colour-vision-deficiency', 'direct-label']
	},
	{
		id: 'contrast-ratio',
		term: { en: 'Contrast ratio', de: 'Kontrastverhältnis' },
		definition: {
			en: 'The WCAG measure of how far apart two colours are in luminance, from 1:1 to 21:1. Body text needs at least 4.5:1 against its background, large text and chart marks 3:1. Labels inside bars often fail it on the middle of a palette.',
			de: 'Das WCAG-Maß dafür, wie weit zwei Farben in der Leuchtdichte auseinanderliegen, von 1:1 bis 21:1. Fließtext braucht mindestens 4,5:1 zu seinem Hintergrund, große Schrift und Diagrammmarkierungen 3:1. Beschriftungen in Balken scheitern daran oft in der Mitte einer Palette.'
		},
		modules: ['colour/contrast-and-labels'],
		see: ['direct-label']
	},
	{
		id: 'grey-plus-one',
		term: { en: 'Grey plus one', de: 'Grau plus eins' },
		definition: {
			en: 'Draw everything in grey and the one series the question is about in colour. The colour then points to the answer instead of telling twelve groups apart.',
			de: 'Zeichne alles in Grau und die eine Reihe, um die es in der Frage geht, in Farbe. Die Farbe zeigt dann auf die Antwort, statt zwölf Gruppen zu unterscheiden.'
		},
		modules: ['colour/grey-plus-one', 'story/highlight'],
		see: ['highlight', 'preattentive']
	},

	// matplotlib
	{
		id: 'figure',
		term: { en: 'Figure', de: 'Figure' },
		definition: {
			en: 'In matplotlib, the whole picture: the canvas that holds one or more Axes, the title above them and the legend outside. Its size is given in inches (6.4 × 4.8 by default) and becomes pixels through the dpi.',
			de: 'In matplotlib das ganze Bild: die Leinwand, die ein oder mehrere Axes enthält, den Titel darüber und die Legende außerhalb. Ihre Größe wird in Zoll angegeben (standardmäßig 6,4 × 4,8) und über die dpi zu Pixeln.'
		},
		modules: ['matplotlib/figure-and-axes'],
		docs: [
			{ lib: 'matplotlib', guide: 'users/explain/figure/figure_intro' },
			{ lib: 'matplotlib', api: 'pyplot.figure' }
		],
		see: ['axes', 'dpi']
	},
	{
		id: 'axes',
		term: { en: 'Axes', de: 'Axes' },
		definition: {
			en: 'In matplotlib, one plotting area with its x and y axis, its marks, labels and title; not the plural of axis. `fig, ax = plt.subplots()` gives one Figure and one Axes, and the object style calls methods on `ax`.',
			de: 'In matplotlib ein Zeichenbereich mit seiner x- und y-Achse, seinen Markierungen, Beschriftungen und seinem Titel; nicht der Plural von Achse. `fig, ax = plt.subplots()` gibt eine Figure und ein Axes, und der objektorientierte Stil ruft Methoden auf `ax` auf.'
		},
		modules: ['matplotlib/figure-and-axes', 'matplotlib/pyplot-vs-object'],
		docs: [
			{ lib: 'matplotlib', api: 'pyplot.subplots' },
			{ lib: 'matplotlib', guide: 'gallery/showcase/anatomy' }
		],
		see: ['figure', 'artist', 'pyplot']
	},
	{
		id: 'pyplot',
		term: { en: 'pyplot and the object style', de: 'pyplot und der objektorientierte Stil' },
		definition: {
			en: 'matplotlib has two interfaces. `plt.plot`, `plt.title` draw on the "current" Axes that pyplot remembers; `ax.plot`, `ax.set_title` name the Axes. The object style is clearer as soon as a figure has more than one panel.',
			de: 'matplotlib hat zwei Schnittstellen. `plt.plot`, `plt.title` zeichnen auf das „aktuelle“ Axes, das sich pyplot merkt; `ax.plot`, `ax.set_title` nennen das Axes. Der objektorientierte Stil ist klarer, sobald eine Figur mehr als ein Feld hat.'
		},
		modules: ['matplotlib/pyplot-vs-object'],
		docs: [
			{ lib: 'matplotlib', guide: 'users/explain/figure/api_interfaces' },
			{ lib: 'matplotlib', api: 'pyplot.gca' }
		],
		see: ['axes']
	},
	{
		id: 'artist',
		term: { en: 'Artist', de: 'Artist' },
		definition: {
			en: 'Everything matplotlib draws is an Artist: the Figure, each Axes, every line, patch, text and tick. They form a tree, and every property you can set (colour, visibility, z-order) belongs to one of them.',
			de: 'Alles, was matplotlib zeichnet, ist ein Artist: die Figure, jedes Axes, jede Linie, jede Fläche, jeder Text und jeder Tick. Sie bilden einen Baum, und jede Eigenschaft, die du setzen kannst (Farbe, Sichtbarkeit, z-Reihenfolge), gehört einem von ihnen.'
		},
		modules: ['matplotlib/figure-and-axes'],
		docs: [{ lib: 'matplotlib', guide: 'users/explain/artists/artist_intro' }],
		see: ['axes', 'figure']
	},
	{
		id: 'subplot-mosaic',
		term: { en: 'Subplots and mosaic', de: 'Subplots und Mosaik' },
		definition: {
			en: '`plt.subplots(rows, cols)` makes a grid of Axes; `plt.subplot_mosaic` lays out panels of different sizes from a picture of letters. `layout="constrained"` then makes room for labels so nothing overlaps.',
			de: '`plt.subplots(rows, cols)` erzeugt ein Gitter aus Axes; `plt.subplot_mosaic` ordnet Felder verschiedener Größe nach einem Bild aus Buchstaben an. `layout="constrained"` macht dann Platz für Beschriftungen, sodass sich nichts überlappt.'
		},
		modules: ['matplotlib/subplots-layout'],
		docs: [
			{ lib: 'matplotlib', api: 'pyplot.subplot_mosaic' },
			{ lib: 'matplotlib', guide: 'users/explain/axes/constrainedlayout_guide' }
		],
		see: ['axes', 'facet']
	},
	{
		id: 'rcparams',
		term: { en: 'rcParams and style sheets', de: 'rcParams und Stylesheets' },
		definition: {
			en: 'matplotlib’s defaults live in `plt.rcParams`, a dictionary of about 300 settings (font size, colours, line width). A style sheet is a set of them applied at once (`plt.style.use("ggplot")`); seaborn’s `set_theme` changes them too.',
			de: 'matplotlibs Standardwerte stehen in `plt.rcParams`, einem Wörterbuch von etwa 300 Einstellungen (Schriftgröße, Farben, Linienstärke). Ein Stylesheet ist eine Menge davon, auf einmal angewandt (`plt.style.use("ggplot")`); seaborns `set_theme` ändert sie ebenfalls.'
		},
		modules: ['matplotlib/styling-rcparams'],
		docs: [
			{ lib: 'matplotlib', guide: 'users/explain/customizing' },
			{ lib: 'matplotlib', guide: 'gallery/style_sheets/style_sheets_reference' }
		],
		see: ['figure']
	},
	{
		id: 'locator-formatter',
		term: { en: 'Tick locator and formatter', de: 'Tick-Locator und -Formatter' },
		definition: {
			en: 'In matplotlib a locator decides where the ticks go (`MultipleLocator(5)`: every 5 units) and a formatter what their labels say (`PercentFormatter`: 0.25 as 25 %). Each axis has one of each for the major and the minor ticks.',
			de: 'In matplotlib entscheidet ein Locator, wo die Ticks sitzen (`MultipleLocator(5)`: alle 5 Einheiten), und ein Formatter, was ihre Beschriftungen sagen (`PercentFormatter`: 0,25 als 25 %). Jede Achse hat je einen für die Haupt- und die Nebenticks.'
		},
		modules: ['matplotlib/ticks-and-formatters'],
		docs: [
			{ lib: 'matplotlib', guide: 'users/explain/axes/axes_ticks' },
			{ lib: 'matplotlib', api: 'ticker#MultipleLocator' }
		],
		see: ['scale']
	},
	{
		id: 'dpi',
		term: { en: 'dpi and vector formats', de: 'dpi und Vektorformate' },
		definition: {
			en: 'Dots per inch: how many pixels one inch of a figure becomes in a PNG (matplotlib’s default 100, so 6.4 × 4.8 in is 640 × 480 px). SVG and PDF are vector formats: they store the shapes and stay sharp at any size.',
			de: 'Dots per inch: wie viele Pixel ein Zoll einer Figur in einem PNG wird (matplotlibs Standard 100, also sind 6,4 × 4,8 Zoll 640 × 480 px). SVG und PDF sind Vektorformate: Sie speichern die Formen und bleiben in jeder Größe scharf.'
		},
		modules: ['matplotlib/saving'],
		docs: [{ lib: 'matplotlib', api: 'figure.Figure.savefig' }],
		see: ['figure']
	},
	{
		id: 'colour-bar',
		term: { en: 'Colour bar', de: 'Farbleiste (Colorbar)' },
		definition: {
			en: 'The legend of a continuous colour scale: a strip of the colour map with a number axis beside it. Without one a heat map’s colours have no values.',
			de: 'Die Legende einer stetigen Farbskala: ein Streifen der Farbskala mit einer Zahlenachse daneben. Ohne sie haben die Farben einer Heatmap keine Werte.'
		},
		modules: ['colour/palette-types', 'eda/time-patterns'],
		docs: [{ lib: 'matplotlib', api: 'figure.Figure.colorbar' }],
		see: ['legend', 'heat-map']
	},
	{
		id: 'legend',
		term: { en: 'Legend', de: 'Legende' },
		definition: {
			en: 'The key that explains a colour, shape or size scale. Every legend makes the reader look back and forth; a direct label next to the line or bar saves that trip.',
			de: 'Der Schlüssel, der eine Farb-, Form- oder Größenskala erklärt. Jede Legende lässt deinen Leser hin- und herschauen; eine direkte Beschriftung neben der Linie oder dem Balken erspart diesen Weg.'
		},
		modules: ['story/declutter', 'seaborn/relational'],
		docs: [
			{ lib: 'matplotlib', guide: 'users/explain/axes/legend_guide' },
			{ lib: 'seaborn', api: 'move_legend' },
			{ lib: 'plotly', guide: 'legend' }
		],
		see: ['direct-label', 'colour-bar']
	},

	// seaborn
	{
		id: 'hue',
		term: { en: 'hue, size, style', de: 'hue, size, style' },
		definition: {
			en: 'seaborn’s arguments for the colour, size and marker/dash channels: `hue="species"` colours the marks by species and adds a legend. A numeric `hue` gets a sequential palette, a categorical one a categorical palette.',
			de: 'seaborns Argumente für die Kanäle Farbe, Größe und Marker/Strichart: `hue="species"` färbt die Markierungen nach Art und fügt eine Legende hinzu. Ein numerisches `hue` bekommt eine sequentielle Palette, ein kategoriales eine kategoriale.'
		},
		modules: ['seaborn/relational'],
		docs: [
			{ lib: 'seaborn', api: 'scatterplot' },
			{ lib: 'seaborn', guide: 'tutorial/relational' }
		],
		see: ['channel', 'categorical-palette']
	},
	{
		id: 'figure-level',
		term: { en: 'Figure-level and axes-level', de: 'Figure-Level und Axes-Level' },
		definition: {
			en: 'seaborn’s axes-level functions (`scatterplot`, `histplot`) draw on one matplotlib Axes; the figure-level ones (`relplot`, `displot`, `catplot`) make their own figure, can facet with `col=`/`row=` and return a `FacetGrid`.',
			de: 'seaborns Axes-Level-Funktionen (`scatterplot`, `histplot`) zeichnen auf ein matplotlib-Axes; die Figure-Level-Funktionen (`relplot`, `displot`, `catplot`) erzeugen ihre eigene Figur, können mit `col=`/`row=` facettieren und geben ein `FacetGrid` zurück.'
		},
		modules: ['seaborn/figure-level'],
		docs: [
			{ lib: 'seaborn', guide: 'tutorial/function_overview' },
			{ lib: 'seaborn', api: 'FacetGrid' }
		],
		see: ['facet', 'axes']
	},
	{
		id: 'seaborn-objects',
		term: { en: 'seaborn.objects', de: 'seaborn.objects' },
		definition: {
			en: 'seaborn’s grammar-of-graphics interface: `so.Plot(data, x=…, y=…)` plus `.add(mark, stat, move)` for each layer, `.facet`, `.scale` and `.label`. The plot is built lazily and drawn when shown.',
			de: 'seaborns Schnittstelle nach der Grammatik der Grafik: `so.Plot(data, x=…, y=…)` plus `.add(mark, stat, move)` für jede Ebene, `.facet`, `.scale` und `.label`. Der Plot wird verzögert aufgebaut und gezeichnet, wenn er gezeigt wird.'
		},
		modules: ['seaborn/objects-interface'],
		docs: [
			{ lib: 'seaborn', api: 'objects.Plot' },
			{ lib: 'seaborn', guide: 'tutorial/objects_interface' }
		],
		see: ['grammar-of-graphics', 'layer']
	},

	// Interactive
	{
		id: 'trace',
		term: { en: 'Trace (plotly)', de: 'Trace (plotly)' },
		definition: {
			en: 'One series in a plotly figure: a scatter, bar or line with its data and style. plotly express makes one trace per colour group; the figure is a dictionary of traces (`data`) and `layout`, sent to plotly.js as JSON.',
			de: 'Eine Reihe in einer plotly-Figur: ein Scatter, Balken oder eine Linie mit Daten und Stil. plotly express erzeugt einen Trace je Farbgruppe; die Figur ist ein Wörterbuch aus Traces (`data`) und `layout`, als JSON an plotly.js geschickt.'
		},
		modules: ['interactive/plotly-express'],
		docs: [
			{ lib: 'plotly', guide: 'figure-structure' },
			{ lib: 'plotly', api: 'graph_objects.Figure' }
		],
		see: ['tooltip']
	},
	{
		id: 'tooltip',
		term: { en: 'Tooltip (hover label)', de: 'Tooltip (Hover-Label)' },
		definition: {
			en: 'The box that appears when the pointer rests on a mark, with that row’s values. It answers "which one is that?" without labelling every mark; it can’t be seen on paper or by a reader who doesn’t hover.',
			de: 'Das Kästchen, das erscheint, wenn der Zeiger auf einer Markierung ruht, mit den Werten dieser Zeile. Es beantwortet „welcher ist das?“, ohne jede Markierung zu beschriften; auf Papier oder für einen Leser, der nicht darüberfährt, ist es unsichtbar.'
		},
		modules: ['interactive/hover-and-tooltips', 'interactive/when-interactive-helps'],
		docs: [
			{ lib: 'plotly', guide: 'hover-text-and-formatting' },
			{ lib: 'altair', api: 'channels/Tooltip' }
		],
		see: ['trace', 'selection']
	},
	{
		id: 'selection',
		term: { en: 'Selection (Altair)', de: 'Auswahl (Altair)' },
		definition: {
			en: 'A parameter the reader sets by clicking or brushing (`alt.selection_point`, `alt.selection_interval`). Other encodings can depend on it (`alt.when(brush)`), so a brush in one chart filters or highlights another.',
			de: 'Ein Parameter, den dein Leser durch Klicken oder Aufziehen setzt (`alt.selection_point`, `alt.selection_interval`). Andere Kodierungen können davon abhängen (`alt.when(brush)`), sodass ein Bereich in einem Diagramm ein anderes filtert oder hervorhebt.'
		},
		modules: ['interactive/altair-selections'],
		docs: [
			{ lib: 'altair', api: 'api/selection_interval' },
			{ lib: 'altair', guide: 'interactions/parameters' }
		],
		see: ['tooltip']
	},
	{
		id: 'animation-frame',
		term: { en: 'Animation frame', de: 'Animationsbild (Frame)' },
		definition: {
			en: 'In plotly express, `animation_frame="month"` draws one frame per value and a slider to play them. Only one frame is visible at a time, so comparing two months means remembering one; facets show them side by side.',
			de: 'In plotly express zeichnet `animation_frame="month"` ein Bild je Wert und einen Schieberegler zum Abspielen. Es ist immer nur ein Bild sichtbar, zwei Monate vergleichen heißt also, sich einen zu merken; Facetten zeigen sie nebeneinander.'
		},
		modules: ['interactive/plotly-facets-animation'],
		docs: [{ lib: 'plotly', guide: 'animations' }],
		see: ['facet']
	},

	// EDA
	{
		id: 'eda',
		term: { en: 'Exploratory data analysis (EDA)', de: 'Explorative Datenanalyse (EDA)' },
		definition: {
			en: 'Looking at data to find out what is in it before you test or model anything: one column at a time, then pairs, time and place, with an eye for errors. Each chart answers one question and raises the next.',
			de: 'Daten ansehen, um herauszufinden, was in ihnen steckt, bevor du etwas testest oder modellierst: eine Spalte nach der anderen, dann Paare, Zeit und Ort, mit einem Auge für Fehler. Jedes Diagramm beantwortet eine Frage und wirft die nächste auf.'
		},
		modules: ['eda/eda-workflow', 'eda/univariate'],
		docs: [{ lib: 'pandas', api: 'DataFrame.describe' }],
		see: ['outlier', 'heaping']
	},
	{
		id: 'heaping',
		term: { en: 'Heaping (digit preference)', de: 'Heaping (Ziffernpräferenz)' },
		definition: {
			en: 'Values that pile up on round numbers because someone rounded: wings measured to the nearest 5 mm show as a comb in a 1 mm histogram. A count of the last digits finds it.',
			de: 'Werte, die sich auf runden Zahlen häufen, weil jemand gerundet hat: Auf 5 mm genau gemessene Flügel erscheinen in einem 1-mm-Histogramm als Kamm. Eine Zählung der letzten Ziffern findet es.'
		},
		modules: ['eda/quality-by-eye', 'honest/binning-choices'],
		docs: [{ lib: 'pandas', api: 'crosstab' }],
		see: ['eda', 'bin']
	},
	{
		id: 'simpsons-paradox',
		term: { en: 'Simpson’s paradox', de: 'Simpson-Paradoxon' },
		definition: {
			en: 'A trend that holds within every group and reverses (or vanishes) when the groups are pooled, because the groups differ in size or level. Colour or facet by the group before you read a trend off a mixed cloud.',
			de: 'Ein Trend, der in jeder Gruppe gilt und sich umkehrt (oder verschwindet), wenn du die Gruppen zusammenlegst, weil sie sich in Größe oder Niveau unterscheiden. Färbe oder facettiere nach der Gruppe, bevor du einen Trend aus einer gemischten Wolke liest.'
		},
		modules: ['choosing/relationship', 'eda/from-patterns-to-questions'],
		see: ['correlation', 'facet']
	},

	// Story
	{
		id: 'title-states-finding',
		term: { en: 'Title that states the finding', de: 'Titel, der den Befund nennt' },
		definition: {
			en: 'A chart title that says what the chart shows ("The reed nets catch most per hour") instead of what it contains ("Captures per net-hour by habitat"). The reader knows what to look for, and the chart proves it.',
			de: 'Ein Diagrammtitel, der sagt, was das Diagramm zeigt („Die Schilfnetze fangen pro Stunde am meisten“), statt was es enthält („Fänge je Netzstunde nach Lebensraum“). Dein Leser weiß, wonach er suchen soll, und das Diagramm belegt es.'
		},
		modules: ['story/title-states-finding', 'story/makeover'],
		docs: [
			{ lib: 'matplotlib', api: 'axes.Axes.set_title' },
			{ lib: 'altair', api: 'core/TitleParams' }
		],
		see: ['annotation']
	},
	{
		id: 'declutter',
		term: { en: 'Declutter (data-ink)', de: 'Entrümpeln (Data-Ink)' },
		definition: {
			en: 'Removing what carries no data: heavy grids, boxes, the top and right spines, a legend that repeats the axis. Tufte called the share of ink that shows data the data-ink ratio; what is left is easier to read.',
			de: 'Entfernen, was keine Daten trägt: kräftige Gitter, Rahmen, die obere und rechte Achsenlinie, eine Legende, die die Achse wiederholt. Tufte nannte den Anteil der Tinte, der Daten zeigt, Data-Ink-Ratio; was übrig bleibt, liest sich leichter.'
		},
		modules: ['story/declutter'],
		docs: [
			{ lib: 'seaborn', api: 'despine' },
			{ lib: 'matplotlib', guide: 'gallery/spines/spines' }
		],
		see: ['direct-label', 'legend']
	},
	{
		id: 'direct-label',
		term: { en: 'Direct label', de: 'Direkte Beschriftung' },
		definition: {
			en: 'A label written next to the line, bar or dot it names, instead of a legend. The eye doesn’t travel, and the chart doesn’t depend on telling colours apart.',
			de: 'Eine Beschriftung neben der Linie, dem Balken oder dem Punkt, den sie benennt, statt einer Legende. Das Auge muss nicht wandern, und das Diagramm hängt nicht davon ab, Farben zu unterscheiden.'
		},
		modules: ['story/declutter', 'colour/contrast-and-labels'],
		docs: [
			{ lib: 'matplotlib', api: 'axes.Axes.text' },
			{ lib: 'matplotlib', api: 'axes.Axes.bar_label' }
		],
		see: ['legend', 'annotation', 'redundant-encoding']
	},
	{
		id: 'annotation',
		term: { en: 'Annotation', de: 'Annotation' },
		definition: {
			en: 'A note on the chart, often with an arrow, that explains one mark: why the spike, what changed here. It puts the answer where the question comes up.',
			de: 'Eine Notiz im Diagramm, oft mit einem Pfeil, die eine Markierung erklärt: warum die Spitze, was sich hier geändert hat. Sie setzt die Antwort dorthin, wo die Frage aufkommt.'
		},
		modules: ['story/annotate'],
		docs: [
			{ lib: 'matplotlib', api: 'axes.Axes.annotate' },
			{ lib: 'plotly', api: 'graph_objects.Figure#add_annotation' },
			{ lib: 'plotly', guide: 'text-and-annotations' }
		],
		see: ['title-states-finding', 'direct-label']
	},
	{
		id: 'highlight',
		term: { en: 'Highlight', de: 'Hervorhebung' },
		definition: {
			en: 'Making the part of the chart the question is about stand out, with colour, weight or a shaded span, while the rest stays as context in grey.',
			de: 'Den Teil des Diagramms hervortreten lassen, um den es in der Frage geht, mit Farbe, Strichstärke oder einem schattierten Bereich, während der Rest als Kontext grau bleibt.'
		},
		modules: ['story/highlight', 'colour/grey-plus-one'],
		docs: [
			{ lib: 'matplotlib', api: 'axes.Axes.axvspan' },
			{ lib: 'plotly', api: 'graph_objects.Figure#add_vrect' }
		],
		see: ['grey-plus-one', 'preattentive']
	},

	// Honest charts
	{
		id: 'truncated-axis',
		term: { en: 'Truncated axis', de: 'Abgeschnittene Achse' },
		definition: {
			en: 'An axis that starts above zero. For bars it lies, because the bars’ lengths no longer stand for the values; for a line or dots, whose position is read, a range that fits the data is fine.',
			de: 'Eine Achse, die über null beginnt. Für Balken lügt sie, weil die Balkenlängen nicht mehr für die Werte stehen; für eine Linie oder Punkte, deren Position du abliest, ist ein Bereich, der zu den Daten passt, in Ordnung.'
		},
		modules: ['honest/truncated-axes', 'perception/bars-start-at-zero'],
		docs: [{ lib: 'matplotlib', api: 'axes.Axes.set_ylim' }],
		see: ['domain', 'bar-chart']
	},
	{
		id: 'dual-axis',
		term: { en: 'Dual axis', de: 'Doppelte y-Achse' },
		definition: {
			en: 'Two y scales on one chart, one left and one right (`ax.twinx()`). Both scales are free, so where the two lines cross, and whether one seems to follow the other, is the chart maker’s choice. Two panels or a scatter of one against the other say it honestly.',
			de: 'Zwei y-Skalen in einem Diagramm, eine links und eine rechts (`ax.twinx()`). Beide Skalen sind frei, also entscheidet, wer das Diagramm macht, wo sich die Linien kreuzen und ob die eine der anderen zu folgen scheint. Zwei Felder oder ein Streudiagramm der einen gegen die andere sagen es ehrlich.'
		},
		modules: ['honest/dual-axes'],
		docs: [
			{ lib: 'matplotlib', api: 'axes.Axes.twinx' },
			{ lib: 'altair', guide: 'scale_resolve' }
		],
		see: ['layer', 'shared-axes']
	},
	{
		id: 'normalise',
		term: { en: 'Normalise (rate)', de: 'Normieren (Rate)' },
		definition: {
			en: 'Divide a count by what it depends on, such as captures by net-hours. A net that stood open twice as long catches more; only the rate says which net catches best. Name the denominator on the axis.',
			de: 'Eine Anzahl durch das teilen, wovon sie abhängt, etwa Fänge durch Netzstunden. Ein Netz, das doppelt so lange offen stand, fängt mehr; erst die Rate sagt, welches Netz am besten fängt. Nenn den Nenner an der Achse.'
		},
		modules: ['honest/normalise-first', 'eda/from-patterns-to-questions'],
		docs: [{ lib: 'pandas', api: 'DataFrame.div' }],
		see: ['bar-chart']
	},
	{
		id: 'cherry-picking',
		term: { en: 'Cherry-picked range', de: 'Herausgepickter Zeitraum' },
		definition: {
			en: 'A time window chosen because it shows the story you want: start at a low, end at a peak, and any series "grows". Show the whole period, with the window marked if it matters.',
			de: 'Ein Zeitfenster, gewählt, weil es die gewünschte Geschichte zeigt: Beginn an einem Tief, Ende an einem Gipfel, und jede Reihe „wächst“. Zeig den ganzen Zeitraum, mit dem Fenster markiert, wenn es darauf ankommt.'
		},
		modules: ['honest/cherry-picked-ranges'],
		docs: [{ lib: 'matplotlib', api: 'axes.Axes.axvspan' }],
		see: ['highlight', 'line-chart']
	}
];
