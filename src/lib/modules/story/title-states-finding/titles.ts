// One chart, six titles. The chart is captures per month by migration strategy (the counts of
// choosing/composition, from the grammar engine); each title is a label, a finding the chart shows,
// a cause it can't show or a reading it contradicts. title-states-finding.test.ts pins every number
// a verdict states against MONTHS and against pandas in .venv.
import type { Localized } from '#lib/i18n/langs.ts';
import {
	MONTHS,
	STRATEGIES,
	YEAR_TOTAL,
	byMonth,
	type Strategy
} from '../../choosing/composition/months.ts';

export { MONTHS, STRATEGIES, YEAR_TOTAL, byMonth, type Strategy };

export type Verdict = 'label' | 'finding' | 'not-shown' | 'contradicted';

export interface Title {
	id: string;
	verdict: Verdict;
	text: Localized;
	/** What the chart says about the title, numbers included. */
	why: Localized;
}

/** The label: what the chart is. With a finding as the title it becomes the subtitle. */
export const LABEL: Localized = {
	en: 'Captures per month by migration strategy, Skerryholm 2026',
	de: 'Fänge pro Monat nach Zugstrategie, Skerryholm 2026'
};

const oct = byMonth(10);
const pct = (a: number, b: number) => Math.round((100 * a) / b);
const migrants = (m: number) => byMonth(m).n['long-distance'] + byMonth(m).n['short-distance'];

/** Numbers the verdicts state (pinned in the test). */
export const FACTS = {
	octTotal: oct.total,
	octShort: oct.n['short-distance'],
	octShareOfYear: pct(oct.total, YEAR_TOTAL),
	octShortShare: pct(oct.n['short-distance'], oct.total),
	longMay: byMonth(5).n['long-distance'],
	longAug: byMonth(8).n['long-distance'],
	longJun: byMonth(6).n['long-distance'],
	residentsJun: byMonth(6).n.resident,
	migrantsJun: migrants(6),
	residentsJul: byMonth(7).n.resident,
	migrantsJul: migrants(7),
	mayTotal: byMonth(5).total,
	junTotal: byMonth(6).total,
	novTotal: byMonth(11).total
};

const f = (n: number, lang: 'en' | 'de') => n.toLocaleString(lang === 'en' ? 'en-GB' : 'de-DE');
const both = (make: (lang: 'en' | 'de') => string): Localized => ({
	en: make('en'),
	de: make('de')
});

export const TITLES: Title[] = [
	{
		id: 'label',
		verdict: 'label',
		text: LABEL,
		why: both((l) =>
			l === 'en'
				? 'This title says what the chart is, not what it shows. The reader has to find the point alone, and may find another one or none. Move it to the subtitle: what, where and when still belong on the chart.'
				: 'Dieser Titel sagt, was das Diagramm ist, nicht, was es zeigt. Die Aussage muss der Leser allein finden, und er findet vielleicht eine andere oder keine. Schieb ihn in den Untertitel: Was, wo und wann gehören weiter aufs Diagramm.'
		)
	},
	{
		id: 'october',
		verdict: 'finding',
		text: {
			en: 'Short-distance migrants make October the busiest month',
			de: 'Kurzstreckenzieher machen den Oktober zum stärksten Monat'
		},
		why: both((l) =>
			l === 'en'
				? `The chart shows it: October has ${f(FACTS.octTotal, l)} captures, ${FACTS.octShareOfYear} % of the year, and ${f(FACTS.octShort, l)} of them (${FACTS.octShortShare} %) are short-distance migrants. The reader now looks at the October peak of one line first.`
				: `Das Diagramm zeigt es: Der Oktober hat ${f(FACTS.octTotal, l)} Fänge, ${FACTS.octShareOfYear} % des Jahres, und ${f(FACTS.octShort, l)} davon (${FACTS.octShortShare} %) sind Kurzstreckenzieher. Der Leser schaut jetzt zuerst auf die Oktoberspitze einer Linie.`
		)
	},
	{
		id: 'twice',
		verdict: 'finding',
		text: {
			en: 'Long-distance migrants pass twice: in May and in August',
			de: 'Langstreckenzieher kommen zweimal: im Mai und im August'
		},
		why: both((l) =>
			l === 'en'
				? `The chart shows it: the long-distance line has two peaks, ${FACTS.longMay} birds in May and ${FACTS.longAug} in August, with ${FACTS.longJun} in June between them. Same chart, other finding: the title picks which one the reader sees.`
				: `Das Diagramm zeigt es: Die Linie der Langstreckenzieher hat zwei Spitzen, ${FACTS.longMay} Vögel im Mai und ${FACTS.longAug} im August, dazwischen ${FACTS.longJun} im Juni. Dasselbe Diagramm, eine andere Aussage: Der Titel wählt, welche der Leser sieht.`
		)
	},
	{
		id: 'summer',
		verdict: 'finding',
		text: {
			en: 'In June and July, residents outnumber the migrants',
			de: 'Im Juni und Juli sind die Standvögel in der Überzahl'
		},
		why: both((l) =>
			l === 'en'
				? `The chart shows it, if you look closely: ${FACTS.residentsJun} residents against ${FACTS.migrantsJun} migrants in June, ${FACTS.residentsJul} against ${FACTS.migrantsJul} in July. A true finding about the quietest months: the lines are close to the axis there, so a title that sends the eye to them is doing real work.`
				: `Das Diagramm zeigt es, wenn du genau hinsiehst: ${FACTS.residentsJun} Standvögel gegen ${FACTS.migrantsJun} Zugvögel im Juni, ${FACTS.residentsJul} gegen ${FACTS.migrantsJul} im Juli. Eine richtige Aussage über die ruhigsten Monate: Die Linien liegen dort nah an der Achse, ein Titel, der den Blick dorthin schickt, leistet also etwas.`
		)
	},
	{
		id: 'wind',
		verdict: 'not-shown',
		text: {
			en: 'Easterly winds bring the October rush',
			de: 'Ostwind bringt den Ansturm im Oktober'
		},
		why: both((l) =>
			l === 'en'
				? 'The chart can’t show this: it has no wind in it. The title states a cause, and the reader will believe the chart proves it. Whether easterlies bring migrants is a question for a chart that has the wind on an axis (Guided EDA, “From patterns to questions”).'
				: 'Das kann das Diagramm nicht zeigen: Wind kommt darin nicht vor. Der Titel nennt eine Ursache, und der Leser glaubt, das Diagramm beweise sie. Ob Ostwind Zugvögel bringt, ist eine Frage für ein Diagramm mit dem Wind auf einer Achse (Geführte EDA, „Von Mustern zu Fragen“).'
		)
	},
	{
		id: 'rising',
		verdict: 'contradicted',
		text: {
			en: 'Captures rise through the year',
			de: 'Die Fänge steigen übers Jahr'
		},
		why: both((l) =>
			l === 'en'
				? `The chart says otherwise: ${f(FACTS.mayTotal, l)} captures in May fall to ${FACTS.junTotal} in June, and ${f(FACTS.octTotal, l)} in October to ${FACTS.novTotal} in November. The year has two seasons of passage, not a trend. A reader who trusts the title reads the lines wrongly.`
				: `Das Diagramm sagt etwas anderes: ${f(FACTS.mayTotal, l)} Fänge im Mai fallen auf ${FACTS.junTotal} im Juni, ${f(FACTS.octTotal, l)} im Oktober auf ${FACTS.novTotal} im November. Das Jahr hat zwei Zugzeiten, keinen Trend. Wer dem Titel glaubt, liest die Linien falsch.`
		)
	}
];

/** The title the Python panels use. */
export const PYTHON_TITLE = TITLES[1].text.en;
export const PYTHON_SUBTITLE = LABEL.en;
