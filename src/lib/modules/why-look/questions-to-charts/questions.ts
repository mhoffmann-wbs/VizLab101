// Five questions about the station, one of each kind chapter 1 covers, and three candidate charts per
// question. Every candidate is a sound chart: it just answers a different question, and `answers` says
// which. The specs are drawn by the grammar engine (render → GGChart), the same engine that writes the
// code in the Python panel. questions-to-charts.test.ts pins every fact the texts state.
import type { Localized } from '#lib/i18n/langs.ts';
import type { ChartSpec } from '#lib/gg/spec.ts';

export const KINDS = [
	'comparison',
	'distribution',
	'relationship',
	'composition',
	'change'
] as const;
export type Kind = (typeof KINDS)[number];

export interface Candidate {
	spec: ChartSpec;
	/** The question this chart answers, and what it shows. */
	answers: Localized;
}

export interface Question {
	kind: Kind;
	question: Localized;
	candidates: Candidate[];
	/** Index of the candidate that answers `question`. */
	right: number;
}

const TWO = ['BLACA', 'CHIFF'];

const charts = {
	capturesPerNet: {
		spec: {
			table: 'captures',
			mark: 'bar',
			x: { field: 'net_id', type: 'nominal' },
			y: { aggregate: 'count', type: 'quantitative' }
		},
		answers: {
			en: 'Which net caught the most birds? N01, with 851 captures.',
			de: 'Welches Netz hat die meisten Vögel gefangen? N01, mit 851 Fängen.'
		}
	},
	hoursPerNet: {
		spec: {
			table: 'effort',
			mark: 'bar',
			x: { field: 'net_id', type: 'nominal' },
			y: { field: 'net_hours', type: 'quantitative', aggregate: 'sum' }
		},
		answers: {
			en: 'Which net was open longest? N01 again, 2,310 net-hours. Open time is not catch.',
			de: 'Welches Netz war am längsten offen? Wieder N01, 2.310 Netzstunden. Offenzeit ist kein Fang.'
		}
	},
	netByRinger: {
		spec: {
			table: 'captures',
			mark: 'rect',
			x: { field: 'net_id', type: 'nominal' },
			y: { field: 'ringer', type: 'nominal' },
			color: { aggregate: 'count', type: 'quantitative' }
		},
		answers: {
			en: 'Who ringed how many birds at which net? To compare nets you would have to add up a column of shades.',
			de: 'Wer hat an welchem Netz wie viele Vögel beringt? Um Netze zu vergleichen, müsstest du eine Spalte von Farbtönen addieren.'
		}
	},
	wingHistogram: {
		spec: {
			table: 'captures',
			filter: { field: 'species', oneOf: TWO },
			mark: 'bar',
			x: { field: 'wing_mm', type: 'quantitative', bin: { step: 1 } },
			y: { aggregate: 'count', type: 'quantitative' }
		},
		answers: {
			en: 'How are the wing lengths of chiffchaffs and blackcaps spread? In two humps, 53–65 mm and 69–80 mm, with nothing in between.',
			de: 'Wie verteilen sich die Flügellängen von Zilpzalpen und Mönchsgrasmücken? In zwei Gipfeln, 53–65 mm und 69–80 mm, mit nichts dazwischen.'
		}
	},
	wingMean: {
		spec: {
			table: 'captures',
			filter: { field: 'species', oneOf: TWO },
			mark: 'bar',
			x: { field: 'species', type: 'nominal' },
			y: { field: 'wing_mm', type: 'quantitative', aggregate: 'mean' }
		},
		answers: {
			en: 'Which species has the longer wings on average? The blackcap: 74.3 mm against 58.7 mm. One number per species, no spread.',
			de: 'Welche Art hat im Mittel die längeren Flügel? Die Mönchsgrasmücke: 74,3 mm gegen 58,7 mm. Eine Zahl pro Art, keine Streuung.'
		}
	},
	wingMassTwo: {
		spec: {
			table: 'captures',
			filter: { field: 'species', oneOf: TWO },
			mark: 'point',
			x: { field: 'wing_mm', type: 'quantitative', scale: { zero: false } },
			y: { field: 'mass_g', type: 'quantitative', scale: { zero: false } },
			color: { field: 'species', type: 'nominal' }
		},
		answers: {
			en: 'Do longer-winged birds of these two species weigh more? Yes: two clouds, the blackcaps up and to the right.',
			de: 'Wiegen Vögel dieser beiden Arten mit längeren Flügeln mehr? Ja: zwei Wolken, die Mönchsgrasmücken rechts oben.'
		}
	},
	wingMass: {
		spec: {
			table: 'captures',
			mark: 'point',
			x: { field: 'wing_mm', type: 'quantitative' },
			y: { field: 'mass_g', type: 'quantitative' }
		},
		answers: {
			en: 'Do birds with longer wings weigh more? Yes, strongly (r = 0.94), with a few points far off: errors to check.',
			de: 'Wiegen Vögel mit längeren Flügeln mehr? Ja, deutlich (r = 0,94), mit ein paar Punkten weit abseits: Fehler, die du prüfen solltest.'
		}
	},
	ringerAge: {
		spec: {
			table: 'captures',
			mark: 'bar',
			x: { field: 'ringer', type: 'nominal' },
			y: { aggregate: 'count', type: 'quantitative' },
			color: { field: 'age', type: 'nominal' }
		},
		answers: {
			en: 'How are each ringer’s birds made up by age? Mostly first-years, except for JM, who ringed more adults than first-years.',
			de: 'Wie setzen sich die Vögel jeder Beringerin und jedes Beringers nach Alter zusammen? Meist Diesjährige, außer bei JM, mit mehr Altvögeln als Diesjährigen.'
		}
	},
	hoursPerDay: {
		spec: {
			table: 'effort',
			mark: 'line',
			x: { field: 'date', type: 'temporal' },
			y: { field: 'net_hours', type: 'quantitative', aggregate: 'sum' }
		},
		answers: {
			en: 'How did the ringing effort change through the season? It is highest from May to August and falls off in October and November.',
			de: 'Wie hat sich der Beringungsaufwand über die Saison verändert? Er ist von Mai bis August am höchsten und fällt im Oktober und November ab.'
		}
	},
	temperature: {
		spec: {
			table: 'weather',
			mark: 'line',
			x: { field: 'date', type: 'temporal' },
			y: { field: 'temp_c', type: 'quantitative' }
		},
		answers: {
			en: 'How did the temperature change over the year? A change over time too, but of the weather, not of the ringing.',
			de: 'Wie hat sich die Temperatur über das Jahr verändert? Auch ein Verlauf, aber des Wetters, nicht der Beringung.'
		}
	}
} satisfies Record<string, Candidate>;

export const CHARTS: Record<keyof typeof charts, Candidate> = charts;

export const QUESTIONS: Question[] = [
	{
		kind: 'comparison',
		question: {
			en: 'Which net caught the most birds?',
			de: 'Welches Netz hat die meisten Vögel gefangen?'
		},
		candidates: [charts.hoursPerNet, charts.netByRinger, charts.capturesPerNet],
		right: 2
	},
	{
		kind: 'distribution',
		question: {
			en: 'How are the wing lengths of chiffchaffs and blackcaps spread?',
			de: 'Wie verteilen sich die Flügellängen von Zilpzalpen und Mönchsgrasmücken?'
		},
		candidates: [charts.wingMean, charts.wingHistogram, charts.wingMassTwo],
		right: 1
	},
	{
		kind: 'relationship',
		question: {
			en: 'Do birds with longer wings weigh more?',
			de: 'Wiegen Vögel mit längeren Flügeln mehr?'
		},
		candidates: [charts.wingMass, charts.wingMean, charts.wingHistogram],
		right: 0
	},
	{
		kind: 'composition',
		question: {
			en: 'How are each ringer’s birds made up by age?',
			de: 'Wie setzen sich die Vögel jeder Beringerin und jedes Beringers nach Alter zusammen?'
		},
		candidates: [charts.capturesPerNet, charts.ringerAge, charts.netByRinger],
		right: 1
	},
	{
		kind: 'change',
		question: {
			en: 'How did the ringing effort change through the season?',
			de: 'Wie hat sich der Beringungsaufwand über die Saison verändert?'
		},
		candidates: [charts.temperature, charts.hoursPerNet, charts.hoursPerDay],
		right: 2
	}
];

/** The chart the Python panels draw: the answer to the change-over-time question, with a title. */
export const answerSpec: ChartSpec = { ...CHARTS.hoursPerDay.spec, title: 'Net-hours per day' };
