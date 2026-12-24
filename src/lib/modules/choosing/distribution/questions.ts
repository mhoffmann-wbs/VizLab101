// Four questions about one distribution (the whitethroats' wings) and what each of the five charts says
// to each of them. `right` lists the charts that answer the question; `reads` is what a chart shows (or
// fails to show) for it. distribution.test.ts pins every number in these texts.
import type { Localized } from '#lib/i18n/langs.ts';

export const VIEWS = ['strip', 'histogram', 'density', 'box', 'ecdf'] as const;
export type View = (typeof VIEWS)[number];

export const VIEW_NAMES: Record<View, Localized> = {
	strip: { en: 'Strip plot', de: 'Streifendiagramm' },
	histogram: { en: 'Histogram', de: 'Histogramm' },
	density: { en: 'Density curve', de: 'Dichtekurve' },
	box: { en: 'Box plot', de: 'Boxplot' },
	ecdf: { en: 'ECDF', de: 'ECDF' }
};

export const KINDS = ['typical', 'groups', 'share', 'each'] as const;
export type Kind = (typeof KINDS)[number];

export interface Question {
	kind: Kind;
	label: Localized;
	question: Localized;
	right: View[];
	reads: Record<View, Localized>;
}

export const QUESTIONS: Question[] = [
	{
		kind: 'typical',
		label: { en: 'Typical value', de: 'Typischer Wert' },
		question: {
			en: 'What is a typical wing length, and how much do the wings vary?',
			de: 'Was ist eine typische Flügellänge, und wie stark schwanken die Flügel?'
		},
		right: ['box'],
		reads: {
			strip: {
				en: 'You see the range, 59 to 78 mm, but not where the middle is.',
				de: 'Du siehst die Spannweite, 59 bis 78 mm, aber nicht, wo die Mitte liegt.'
			},
			histogram: {
				en: 'You could guess a middle, but two humps make it hard to say which.',
				de: 'Du könntest eine Mitte schätzen, aber bei zwei Gipfeln ist schwer zu sagen, welche.'
			},
			density: {
				en: 'Two peaks: which of them is typical?',
				de: 'Zwei Gipfel: Welcher davon ist typisch?'
			},
			box: {
				en: 'Median 70 mm; the middle half of the birds lies between 65 and 73 mm; the whiskers run from 59 to 78 mm.',
				de: 'Median 70 mm; die mittlere Hälfte der Vögel liegt zwischen 65 und 73 mm; die Whisker reichen von 59 bis 78 mm.'
			},
			ecdf: {
				en: 'Readable: the median is where the curve crosses 0.5, at 70 mm. The box plot says it at a glance.',
				de: 'Ablesbar: Der Median liegt dort, wo die Kurve 0,5 kreuzt, bei 70 mm. Der Boxplot zeigt es auf einen Blick.'
			}
		}
	},
	{
		kind: 'groups',
		label: { en: 'One group or two', de: 'Eine Gruppe oder zwei' },
		question: {
			en: 'Is this one group of birds, or two?',
			de: 'Ist das eine Gruppe von Vögeln oder sind es zwei?'
		},
		right: ['histogram', 'density'],
		reads: {
			strip: {
				en: 'The dots thin out a little around 68 mm, but it is hard to be sure.',
				de: 'Um 68 mm werden die Punkte etwas dünner, aber sicher bist du dir nicht.'
			},
			histogram: {
				en: 'Two humps, around 65 and 73 mm, with a dip at 68 mm (7 birds): two groups.',
				de: 'Zwei Gipfel, um 65 und 73 mm, mit einer Senke bei 68 mm (7 Vögel): zwei Gruppen.'
			},
			density: {
				en: 'Two peaks, at 65.0 and 72.6 mm: two groups.',
				de: 'Zwei Gipfel, bei 65,0 und 72,6 mm: zwei Gruppen.'
			},
			box: {
				en: 'One box. Nothing in it says that there are two groups.',
				de: 'Eine Box. Nichts darin verrät, dass es zwei Gruppen sind.'
			},
			ecdf: {
				en: 'Two steep stretches with a flatter one between: there, but hard to see.',
				de: 'Zwei steile Abschnitte mit einem flacheren dazwischen: vorhanden, aber schwer zu sehen.'
			}
		}
	},
	{
		kind: 'share',
		label: { en: 'Share below', de: 'Anteil darunter' },
		question: {
			en: 'What share of the birds has wings shorter than 68 mm?',
			de: 'Welcher Anteil der Vögel hat Flügel unter 68 mm?'
		},
		right: ['ecdf'],
		reads: {
			strip: {
				en: 'You would have to count the dots.',
				de: 'Du müsstest die Punkte zählen.'
			},
			histogram: {
				en: 'You would have to add up nine bars (108 birds) and divide by 265.',
				de: 'Du müsstest neun Balken addieren (108 Vögel) und durch 265 teilen.'
			},
			density: {
				en: 'It is the area left of 68 mm, and an area is hard to read.',
				de: 'Es ist die Fläche links von 68 mm, und eine Fläche liest sich schlecht.'
			},
			box: {
				en: 'Only for its five numbers: 25 % below 65 mm, 50 % below 70 mm.',
				de: 'Nur für seine fünf Zahlen: 25 % unter 65 mm, 50 % unter 70 mm.'
			},
			ecdf: {
				en: 'Read the curve just left of 68 mm: 0.41, so 41 % of the birds.',
				de: 'Lies die Kurve knapp links von 68 mm ab: 0,41, also 41 % der Vögel.'
			}
		}
	},
	{
		kind: 'each',
		label: { en: 'Every bird', de: 'Jeder Vogel' },
		question: {
			en: 'Where does each single bird lie?',
			de: 'Wo liegt jeder einzelne Vogel?'
		},
		right: ['strip'],
		reads: {
			strip: {
				en: 'One dot per bird, 265 dots. They stand in columns: wings are measured in whole millimetres.',
				de: 'Ein Punkt pro Vogel, 265 Punkte. Sie stehen in Spalten: Flügel werden in ganzen Millimetern gemessen.'
			},
			histogram: {
				en: 'Counts per millimetre, not birds: close, but each bird is gone.',
				de: 'Anzahlen pro Millimeter, keine Vögel: nah dran, aber der einzelne Vogel ist weg.'
			},
			density: {
				en: 'A smooth curve: the single birds are smoothed away.',
				de: 'Eine glatte Kurve: Die einzelnen Vögel sind weggeglättet.'
			},
			box: {
				en: 'Five numbers. A bird shows up only when it is an outlier, and here there are none.',
				de: 'Fünf Zahlen. Ein Vogel taucht nur auf, wenn er ein Ausreißer ist, und hier gibt es keine.'
			},
			ecdf: {
				en: 'Every bird is a step, but the steps of birds with the same wing length merge.',
				de: 'Jeder Vogel ist eine Stufe, aber die Stufen gleich langer Flügel verschmelzen.'
			}
		}
	}
];
