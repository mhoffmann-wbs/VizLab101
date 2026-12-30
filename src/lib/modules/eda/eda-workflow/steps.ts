// The EDA loop on the captures table, four turns: a question, the chart that answers it, what you see
// in it (three statements, one of them true of the chart), and the next question that raises. Each
// finding goes into the log. The specs are drawn by the grammar engine and crosschecked in all four
// libraries; eda-workflow.test.ts pins every number the texts state.
import type { ChartSpec } from '#lib/gg/spec.ts';
import type { Localized } from '#lib/i18n/langs.ts';

export interface Statement {
	text: Localized;
	/** Why it is or isn't what the chart shows. */
	why: Localized;
}

export interface Step {
	id: string;
	question: Localized;
	spec: ChartSpec;
	statements: Statement[];
	/** Index of the statement the chart supports. */
	right: number;
	/** What goes into the log, with the numbers. */
	finding: Localized;
}

const oct = (from: number, to: number) => ({
	derive: [
		{ as: 'month', month: 'date' },
		{ as: 'day_of_month', dayOfMonth: 'date' }
	],
	filter: [
		{ field: 'month', oneOf: [10] },
		{ field: 'day_of_month', gt: from - 1 },
		{ field: 'day_of_month', lt: to + 1 }
	]
});

export const STEPS: Step[] = [
	{
		id: 'days',
		question: {
			en: 'How many birds were caught on each day of the season?',
			de: 'Wie viele Vögel wurden an jedem Tag der Saison gefangen?'
		},
		spec: {
			table: 'captures',
			derive: { as: 'day', day: 'caught_at' },
			mark: 'line',
			x: { field: 'day', type: 'temporal' },
			y: { aggregate: 'count', type: 'quantitative', title: 'captures' }
		},
		statements: [
			{
				text: {
					en: 'About the same number every day.',
					de: 'Jeden Tag ungefähr gleich viele.'
				},
				why: {
					en: 'The line climbs and falls: busy weeks in spring and autumn, quiet ones in summer.',
					de: 'Die Linie steigt und fällt: volle Wochen im Frühjahr und Herbst, ruhige im Sommer.'
				}
			},
			{
				text: {
					en: 'A busy spring, a busier autumn, and one day in October far above all others.',
					de: 'Ein volles Frühjahr, ein noch vollerer Herbst, und ein Tag im Oktober weit über allen anderen.'
				},
				why: {
					en: 'Yes: most days stay below 40 birds, and one October day goes up to 286.',
					de: 'Ja: Die meisten Tage bleiben unter 40 Vögeln, und ein Oktobertag geht auf 286.'
				}
			},
			{
				text: {
					en: 'Steadily more birds from March to November.',
					de: 'Von März bis November stetig mehr Vögel.'
				},
				why: {
					en: 'The summer dip breaks any steady rise, and November is quiet again.',
					de: 'Das Sommertief bricht jeden stetigen Anstieg, und der November ist wieder ruhig.'
				}
			}
		],
		right: 1,
		finding: {
			en: '14 October: 286 birds. A median day has 14.',
			de: '14. Oktober: 286 Vögel. Ein Tag im Median hat 14.'
		}
	},
	{
		id: 'fall',
		question: {
			en: 'Is 14 October an error, a batch typed in twice or under the wrong date?',
			de: 'Ist der 14. Oktober ein Fehler, ein Stapel doppelt eingetippt oder unter falschem Datum?'
		},
		spec: {
			table: 'captures',
			lookup: { table: 'species', on: 'species', key: 'code', field: 'strategy' },
			derive: [
				{ as: 'month', month: 'caught_at' },
				{ as: 'day_of_month', dayOfMonth: 'caught_at' }
			],
			filter: [
				{ field: 'month', oneOf: [10] },
				{ field: 'day_of_month', oneOf: [14] }
			],
			mark: 'bar',
			x: { field: 'species', type: 'nominal' },
			y: { aggregate: 'count', type: 'quantitative', title: 'captures' },
			color: { field: 'strategy', type: 'nominal' }
		},
		statements: [
			{
				text: {
					en: 'One species, entered over and over.',
					de: 'Eine Art, immer wieder eingetragen.'
				},
				why: {
					en: 'There are 11 species, and no single one makes even a quarter of the day.',
					de: 'Es sind 11 Arten, und keine einzelne macht auch nur ein Viertel des Tages aus.'
				}
			},
			{
				text: {
					en: 'Birds of every season mixed together: the date must be wrong.',
					de: 'Vögel aller Jahreszeiten durcheinander: Das Datum muss falsch sein.'
				},
				why: {
					en: 'Almost all of them are short-distance migrants, the birds of October. A wrong date would bring May’s long-distance migrants too.',
					de: 'Fast alle sind Kurzstreckenzieher, die Vögel des Oktobers. Ein falsches Datum brächte auch die Langstreckenzieher des Mai mit.'
				}
			},
			{
				text: {
					en: 'Robins, redwings, goldcrests: October migrants, many species at once. A real arrival.',
					de: 'Rotkehlchen, Rotdrosseln, Wintergoldhähnchen: Oktoberzieher, viele Arten auf einmal. Eine echte Ankunft.'
				},
				why: {
					en: 'Yes: 11 species, and 278 of the 286 birds are short-distance migrants. Birders call such a day a “fall”.',
					de: 'Ja: 11 Arten, und 278 der 286 Vögel sind Kurzstreckenzieher. So einen Tag nennen Vogelkundler einen „Fall“.'
				}
			}
		],
		right: 2,
		finding: {
			en: 'Not an error: 11 species, 278 of 286 short-distance migrants, led by 62 robins.',
			de: 'Kein Fehler: 11 Arten, 278 von 286 Kurzstreckenzieher, vorneweg 62 Rotkehlchen.'
		}
	},
	{
		id: 'weather',
		question: {
			en: 'What brought them down on that day?',
			de: 'Was hat sie an diesem Tag heruntergeholt?'
		},
		spec: {
			table: 'weather',
			...oct(8, 16),
			mark: 'bar',
			x: { field: 'day_of_month', type: 'ordinal', title: 'October' },
			y: { field: 'visibility_km', type: 'quantitative', aggregate: 'sum', title: 'visibility_km' },
			color: { field: 'wind_dir', type: 'nominal' }
		} as ChartSpec,
		statements: [
			{
				text: {
					en: 'A storm on the 14th.',
					de: 'Ein Sturm am 14.'
				},
				why: {
					en: 'The 14th was the calmest day of the week: 6 knots. In a storm the nets stay closed.',
					de: 'Der 14. war der ruhigste Tag der Woche: 6 Knoten. Bei Sturm bleiben die Netze zu.'
				}
			},
			{
				text: {
					en: 'Easterly wind for days, then a murky morning on the 14th.',
					de: 'Tagelang Ostwind, dann ein trüber Morgen am 14.'
				},
				why: {
					en: 'Yes: east wind on the 12th, 13th and 14th, and on the 14th the visibility drops to 3 km. Migrants carried west over the sea land on the first coast they see.',
					de: 'Ja: Ostwind am 12., 13. und 14., und am 14. fällt die Sicht auf 3 km. Zieher, die übers Meer nach Westen getragen wurden, landen an der ersten Küste, die sie sehen.'
				}
			},
			{
				text: {
					en: 'The same weather all week.',
					de: 'Die ganze Woche dasselbe Wetter.'
				},
				why: {
					en: 'The wind turns from south through east to west, and the visibility goes from 20 km down to 3.',
					de: 'Der Wind dreht von Süd über Ost nach West, und die Sicht fällt von 20 km auf 3.'
				}
			}
		],
		right: 1,
		finding: {
			en: 'East wind on 12–14 October, then 3 km visibility and 6 knots on the 14th.',
			de: 'Ostwind am 12.–14. Oktober, dann 3 km Sicht und 6 Knoten am 14.'
		}
	},
	{
		id: 'season',
		question: {
			en: 'And the rest of the year: which birds make the busy months?',
			de: 'Und der Rest des Jahres: Welche Vögel machen die vollen Monate?'
		},
		spec: {
			table: 'captures',
			lookup: { table: 'species', on: 'species', key: 'code', field: 'strategy' },
			derive: { as: 'month', month: 'caught_at' },
			mark: 'line',
			x: { field: 'month', type: 'quantitative' },
			y: { aggregate: 'count', type: 'quantitative', title: 'captures' },
			color: { field: 'strategy', type: 'nominal' }
		},
		statements: [
			{
				text: {
					en: 'All birds come and go together.',
					de: 'Alle Vögel kommen und gehen gemeinsam.'
				},
				why: {
					en: 'The lines peak in different months: the long-distance migrants in May and August, the short-distance ones in April and October.',
					de: 'Die Linien haben ihre Gipfel in verschiedenen Monaten: die Langstreckenzieher im Mai und August, die Kurzstreckenzieher im April und Oktober.'
				}
			},
			{
				text: {
					en: 'Residents make the summer peak.',
					de: 'Standvögel machen den Sommergipfel.'
				},
				why: {
					en: 'The residents stay below 100 birds a month all year; there is no summer peak.',
					de: 'Die Standvögel bleiben das ganze Jahr unter 100 Vögeln im Monat; einen Sommergipfel gibt es nicht.'
				}
			},
			{
				text: {
					en: 'Long-distance migrants peak in May and August, short-distance ones in April and October.',
					de: 'Langstreckenzieher haben ihre Gipfel im Mai und August, Kurzstreckenzieher im April und Oktober.'
				},
				why: {
					en: 'Yes: the long-distance migrants come late in spring and leave early, the short-distance ones arrive first and leave last.',
					de: 'Ja: Die Langstreckenzieher kommen spät im Frühjahr und ziehen früh weg, die Kurzstreckenzieher kommen zuerst und ziehen zuletzt.'
				}
			}
		],
		right: 2,
		finding: {
			en: 'Two migrations: long-distance in May (356) and August (601), short-distance in April (444) and October (1,338).',
			de: 'Zwei Zugwellen: Langstrecke im Mai (356) und August (601), Kurzstrecke im April (444) und Oktober (1.338).'
		}
	}
];

/** What the log ends with: questions the four turns raised, for the next modules. */
export const OPEN: Localized[] = [
	{
		en: 'Does east wind bring more birds on other days too, or was 14 October a one-off?',
		de: 'Bringt Ostwind auch an anderen Tagen mehr Vögel, oder war der 14. Oktober ein Einzelfall?'
	},
	{
		en: 'The 14th had fewer net-hours than most days (54 against a median of 69). How many birds per net-hour?',
		de: 'Der 14. hatte weniger Netzstunden als die meisten Tage (54 gegen einen Median von 69). Wie viele Vögel pro Netzstunde?'
	}
];
