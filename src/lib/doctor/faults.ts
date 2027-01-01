// The Chart Doctor's fixed list of faults. Every case has some of them; you tick the ones you see,
// then fix the chart in code. A fault with a detector is found in a figure's figspec (python/figspec.ts),
// so a fix is checked for it in every library: the broken chart must trip the detector, the fixed one
// must not (doctor.test.ts pins both on real figures). A fault without one is a question of the numbers
// (the wrong measure, the wrong window): the comparison with the reference figure catches it.
import type { Localized } from '#lib/i18n/langs.ts';
import type { FigMark, FigSpec } from '#lib/python/figspec.ts';
import { lightness } from '#lib/viz/palettes.ts';

export const FAULT_IDS = [
	'truncated-axis',
	'unsorted',
	'dual-axis',
	'rainbow',
	'pie',
	'raw-counts',
	'overplotting',
	'too-many-colours',
	'cherry-picked'
] as const;
export type FaultId = (typeof FAULT_IDS)[number];

export interface Fault {
	id: FaultId;
	/** The name on the checkbox. */
	name: Localized;
	/** What it does to a reader, one or two sentences (shown once the diagnosis is in). */
	why: Localized;
	/** The module that teaches it: '<chapter>/<slug>'. */
	module: string;
	/** True when a figure still has the fault. */
	detect?: (fs: FigSpec) => boolean;
}

type Bar = NonNullable<FigMark['bars']>[number];
const categoryBars = (m: FigMark): Bar[] =>
	m.kind === 'bar' && m.bars?.length && !Array.isArray(m.bars[0][0]) ? m.bars : [];

/** The axis bars grow along: the one that isn't the category axis. */
const valueAxis = (fs: FigSpec) =>
	fs.x.scale === 'band' ? fs.y : fs.y.scale === 'band' ? fs.x : undefined;

function truncated(fs: FigSpec): boolean {
	const axis = valueAxis(fs);
	if (!axis?.domain || !fs.panels.some((p) => p.marks.some((m) => categoryBars(m).length)))
		return false;
	return Math.min(...axis.domain) > 0;
}

/** Bars on categories that neither rise nor fall along the axis (one bar per category only). */
function unsorted(fs: FigSpec): boolean {
	const band = fs.x.scale === 'band' ? fs.x : fs.y.scale === 'band' ? fs.y : undefined;
	if (!band?.categories) return false;
	return fs.panels.some((p) =>
		p.marks.some((m) => {
			const bars = categoryBars(m).filter((b) => b[2] - b[1] !== 0);
			const cats = bars.map((b) => String(b[0]));
			if (bars.length < 3 || new Set(cats).size !== cats.length) return false;
			const h = band
				.categories!.filter((c) => cats.includes(c))
				.map((c) => {
					const b = bars.find((x) => String(x[0]) === c)!;
					return b[2] - b[1];
				});
			const up = h.every((v, i) => i === 0 || v >= h[i - 1]);
			const down = h.every((v, i) => i === 0 || v <= h[i - 1]);
			return !up && !down;
		})
	);
}

/** A colour bar whose lightness goes up and down: a rainbow (jet, hsv, turbo…), not a sequence. */
function rainbow(fs: FigSpec): boolean {
	const cs = fs.colorbar?.colors?.filter((c): c is string => !!c);
	if (!cs || cs.length < 3) return false;
	const l = cs.map(lightness);
	const steps = l.slice(1).map((v, i) => v - l[i]);
	return steps.some((s) => s > 5) && steps.some((s) => s < -5);
}

export const FAULTS: Fault[] = [
	{
		id: 'truncated-axis',
		name: {
			en: 'Bars on an axis that doesn’t start at zero',
			de: 'Balken auf einer Achse, die nicht bei null beginnt'
		},
		why: {
			en: 'A bar is read by its length from the axis. Cut the axis and short bars shrink to nothing: the ratios between them are wrong.',
			de: 'Einen Balken liest man an seiner Länge ab der Achse. Schneidest du die Achse ab, schrumpfen kurze Balken zu nichts: Die Verhältnisse zwischen ihnen stimmen nicht mehr.'
		},
		module: 'perception/bars-start-at-zero',
		detect: truncated
	},
	{
		id: 'unsorted',
		name: { en: 'Bars in no useful order', de: 'Balken ohne sinnvolle Reihenfolge' },
		why: {
			en: 'Categories without an order of their own (habitats, nets, species) read best sorted by value. In A–Z order your eye has to hunt for the biggest and compare across gaps.',
			de: 'Kategorien ohne eigene Reihenfolge (Lebensräume, Netze, Arten) liest man am besten nach Wert sortiert. In der Reihenfolge A–Z muss dein Auge das Größte suchen und über Lücken hinweg vergleichen.'
		},
		module: 'choosing/comparison',
		detect: unsorted
	},
	{
		id: 'dual-axis',
		name: { en: 'Two y axes on one chart', de: 'Zwei y-Achsen in einem Diagramm' },
		why: {
			en: 'Each axis has its own scale, so where the lines cross and how steep they look is a choice of limits, not a fact of the data.',
			de: 'Jede Achse hat ihre eigene Skala, also ist, wo sich die Linien kreuzen und wie steil sie wirken, eine Wahl der Grenzen, keine Tatsache der Daten.'
		},
		module: 'honest/dual-axes',
		detect: (fs) => fs.dualY === true
	},
	{
		id: 'rainbow',
		name: { en: 'A rainbow colour scale', de: 'Eine Regenbogen-Farbskala' },
		why: {
			en: 'A rainbow’s lightness goes up and down, so it draws bands and edges that aren’t in the data, and readers with a colour vision deficiency lose the order.',
			de: 'Die Helligkeit eines Regenbogens steigt und fällt, also zeichnet er Bänder und Kanten, die nicht in den Daten sind, und wer eine Farbsehschwäche hat, verliert die Reihenfolge.'
		},
		module: 'colour/perceptual-uniformity',
		detect: rainbow
	},
	{
		id: 'pie',
		name: { en: 'A pie for a comparison', de: 'Eine Torte für einen Vergleich' },
		why: {
			en: 'Angles are hard to compare, and close shares look the same. Bars on one scale show the ranking at a glance.',
			de: 'Winkel lassen sich schlecht vergleichen, und ähnliche Anteile sehen gleich aus. Balken auf einer Skala zeigen die Rangfolge auf einen Blick.'
		},
		module: 'honest/pies-and-3d',
		detect: (fs) => fs.panels.some((p) => p.marks.some((m) => m.kind === 'arc'))
	},
	{
		id: 'raw-counts',
		name: { en: 'Raw counts where a rate is needed', de: 'Rohe Zählungen, wo eine Rate nötig ist' },
		why: {
			en: 'A count grows with the effort behind it. Compare nets, days or ringers only after dividing by the hours they worked.',
			de: 'Eine Zählung wächst mit dem Aufwand dahinter. Vergleiche Netze, Tage oder Beringer erst, nachdem du durch ihre Arbeitsstunden geteilt hast.'
		},
		module: 'honest/normalise-first'
	},
	{
		id: 'overplotting',
		name: {
			en: 'Thousands of solid points on top of each other',
			de: 'Tausende deckende Punkte übereinander'
		},
		why: {
			en: 'Where points pile up, one dot looks like a hundred: the dense middle turns into a blob and the chart shows the outline, not where the data is.',
			de: 'Wo sich Punkte stapeln, sieht ein Punkt aus wie hundert: Die dichte Mitte wird zum Klecks, und das Diagramm zeigt den Umriss, nicht, wo die Daten liegen.'
		},
		module: 'perception/overplotting',
		detect: (fs) =>
			fs.panels.some((p) =>
				p.marks.some((m) => m.kind === 'point' && (m.n ?? 0) > 1000 && (m.opacity ?? 1) > 0.5)
			)
	},
	{
		id: 'too-many-colours',
		name: {
			en: 'More colours than anyone can tell apart',
			de: 'Mehr Farben, als jemand unterscheiden kann'
		},
		why: {
			en: 'Past six to eight, colours repeat or blur into each other, and the reader matches legend and marks by guesswork.',
			de: 'Ab sechs bis acht wiederholen sich Farben oder verschwimmen, und wer liest, ordnet Legende und Marken durch Raten zu.'
		},
		module: 'colour/palette-types',
		detect: (fs) => (fs.legend?.entries.length ?? 0) > 8
	},
	{
		id: 'cherry-picked',
		name: {
			en: 'A window picked to tell the story',
			de: 'Ein Zeitfenster, das die Geschichte erzählen soll'
		},
		why: {
			en: 'Start and end decide a change. Cut the series to the window you want and any trend appears; the whole series shows what came before and after.',
			de: 'Anfang und Ende bestimmen eine Veränderung. Schneide die Reihe auf das Fenster zu, das du willst, und jeder Trend erscheint; die ganze Reihe zeigt, was davor und danach kam.'
		},
		module: 'honest/cherry-picked-ranges'
	}
];

export const faultOf = (id: FaultId) => FAULTS.find((f) => f.id === id)!;

/** The faults a figure trips, in list order. */
export const detected = (fs: FigSpec): FaultId[] =>
	FAULTS.filter((f) => f.detect?.(fs)).map((f) => f.id);
