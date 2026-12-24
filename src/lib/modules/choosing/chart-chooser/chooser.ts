// The chart chooser: pick one or two columns of the captures table, and their kinds (number, category,
// date) decide which charts can show them. Each kind of column pair has two or three candidate charts,
// each answering a different kind of question (the five of chapter 1). Every candidate is a grammar
// engine spec, so the lesson draws it with GGChart and chart-chooser.test.ts runs it in all four
// libraries (gg/crosscheck.ts).
import type { Localized } from '#lib/i18n/langs.ts';
import type { ChartSpec } from '#lib/gg/spec.ts';

export type ColumnKind = 'number' | 'category' | 'date';

export interface Column {
	field: string;
	kind: ColumnKind;
	/** Distinct values (categories) or range, as shown next to the name. */
	note: Localized;
}

export const COLUMNS: Column[] = [
	{ field: 'wing_mm', kind: 'number', note: { en: '8–153 mm', de: '8–153 mm' } },
	{ field: 'mass_g', kind: 'number', note: { en: '4.8–192 g', de: '4,8–192 g' } },
	{ field: 'net_id', kind: 'category', note: { en: '12 nets', de: '12 Netze' } },
	{
		field: 'strategy',
		kind: 'category',
		note: { en: '3 strategies, from species', de: '3 Strategien, aus species' }
	},
	{
		field: 'caught_at',
		kind: 'date',
		note: { en: '15 Mar – 15 Nov', de: '15. März – 15. Nov.' }
	}
];

export const KIND_NAMES: Record<ColumnKind, Localized> = {
	number: { en: 'number', de: 'Zahl' },
	category: { en: 'category', de: 'Kategorie' },
	date: { en: 'date', de: 'Datum' }
};

export const QUESTION_KINDS = [
	'comparison',
	'distribution',
	'relationship',
	'composition',
	'change'
] as const;
export type QuestionKind = (typeof QUESTION_KINDS)[number];

export const QUESTION_NAMES: Record<QuestionKind, Localized> = {
	comparison: { en: 'comparison', de: 'Vergleich' },
	distribution: { en: 'distribution', de: 'Verteilung' },
	relationship: { en: 'relationship', de: 'Zusammenhang' },
	composition: { en: 'composition', de: 'Zusammensetzung' },
	change: { en: 'change over time', de: 'Verlauf über die Zeit' }
};

export interface Candidate {
	/** Unique across all column choices, e.g. `histogram:wing_mm`. */
	id: string;
	name: Localized;
	answers: QuestionKind;
	spec: ChartSpec;
	/** The question it answers, in words. */
	shows: Localized;
	/** What to watch out for. */
	watch: Localized;
}

const kindOf = (field: string) => COLUMNS.find((c) => c.field === field)!.kind;

/** The table, plus the lookup or derived column the fields need. */
function base(
	fields: string[],
	derive?: 'day' | 'month'
): Pick<ChartSpec, 'table' | 'lookup' | 'derive'> {
	return {
		table: 'captures',
		...(fields.includes('strategy')
			? { lookup: { table: 'species', on: 'species', key: 'code', field: 'strategy' } }
			: {}),
		...(derive === 'day'
			? { derive: { as: 'day', day: 'caught_at' } }
			: derive === 'month'
				? { derive: { as: 'month', month: 'caught_at' } }
				: {})
	};
}

const count = { aggregate: 'count', type: 'quantitative' } as const;
const q = (field: string) => ({ field, type: 'quantitative' }) as const;
const n = (field: string) => ({ field, type: 'nominal' }) as const;
const day = { field: 'day', type: 'temporal' } as const;
const month = { field: 'month', type: 'ordinal' } as const;

function oneNumber(f: string): Candidate[] {
	return [
		{
			id: `histogram:${f}`,
			name: { en: 'Histogram', de: 'Histogramm' },
			answers: 'distribution',
			spec: { ...base([f]), mark: 'bar', x: { ...q(f), bin: { step: 5 } }, y: count },
			shows: {
				en: 'Where do the values pile up? Humps, gaps, a long tail.',
				de: 'Wo häufen sich die Werte? Gipfel, Lücken, ein langer Ausläufer.'
			},
			watch: {
				en: 'The bin width is your choice, and it changes the picture (here 5 units).',
				de: 'Die Klassenbreite wählst du, und sie verändert das Bild (hier 5 Einheiten).'
			}
		},
		{
			id: `density:${f}`,
			name: { en: 'Density curve', de: 'Dichtekurve' },
			answers: 'distribution',
			spec: { ...base([f]), mark: 'density', x: q(f), y: { type: 'quantitative' } },
			shows: {
				en: 'The same shape as a smooth curve, without bin edges.',
				de: 'Dieselbe Form als glatte Kurve, ohne Klassengrenzen.'
			},
			watch: {
				en: 'It smooths over gaps and runs past the smallest and largest value.',
				de: 'Sie glättet über Lücken hinweg und läuft über den kleinsten und größten Wert hinaus.'
			}
		},
		{
			id: `ecdf:${f}`,
			name: { en: 'ECDF', de: 'ECDF' },
			answers: 'distribution',
			spec: { ...base([f]), mark: 'ecdf', x: q(f), y: { type: 'quantitative' } },
			shows: {
				en: 'What share of the birds lies below any value? Read off the median at 0.5.',
				de: 'Welcher Anteil der Vögel liegt unter einem Wert? Den Median liest du bei 0,5 ab.'
			},
			watch: {
				en: 'Humps show only as steeper stretches: harder to see than in a histogram.',
				de: 'Gipfel zeigen sich nur als steilere Abschnitte: schwerer zu sehen als im Histogramm.'
			}
		}
	];
}

function oneCategory(f: string): Candidate[] {
	return [
		{
			id: `bars:${f}`,
			name: { en: 'Bars, sorted', de: 'Balken, sortiert' },
			answers: 'comparison',
			spec: { ...base([f]), mark: 'bar', x: { ...n(f), sort: 'descending' }, y: count },
			shows: {
				en: 'Which group has the most rows, and how do the others rank?',
				de: 'Welche Gruppe hat die meisten Zeilen, und wie ordnen sich die anderen ein?'
			},
			watch:
				f === 'net_id'
					? {
							en: 'A count is not a rate: a net that is open longer catches more.',
							de: 'Eine Anzahl ist keine Rate: Ein Netz, das länger offen ist, fängt mehr.'
						}
					: {
							en: 'It counts birds, not species: one common species can make a group big.',
							de: 'Gezählt werden Vögel, nicht Arten: Eine häufige Art kann eine Gruppe groß machen.'
						}
		},
		{
			id: `barh:${f}`,
			name: { en: 'Horizontal bars, sorted', de: 'Liegende Balken, sortiert' },
			answers: 'comparison',
			spec: { ...base([f]), mark: 'bar', x: count, y: { ...n(f), sort: 'descending' } },
			shows: {
				en: 'The same ranking, with room for long or many labels.',
				de: 'Dieselbe Rangfolge, mit Platz für lange oder viele Beschriftungen.'
			},
			watch: {
				en: 'Bars start at zero: their length is the value.',
				de: 'Balken beginnen bei null: Ihre Länge ist der Wert.'
			}
		}
	];
}

function oneDate(): Candidate[] {
	return [
		{
			id: 'line:day',
			name: { en: 'Line per day', de: 'Linie pro Tag' },
			answers: 'change',
			spec: { ...base([], 'day'), mark: 'line', x: day, y: count },
			shows: {
				en: 'How does the count rise and fall through the season? Single days stand out.',
				de: 'Wie steigt und fällt die Anzahl über die Saison? Einzelne Tage fallen auf.'
			},
			watch: {
				en: 'Days without a row have no point: the line runs straight across them.',
				de: 'Tage ohne Zeile haben keinen Punkt: Die Linie läuft gerade darüber hinweg.'
			}
		},
		{
			id: 'bars:month',
			name: { en: 'Bars per month', de: 'Balken pro Monat' },
			answers: 'change',
			spec: { ...base([], 'month'), mark: 'bar', x: month, y: count },
			shows: {
				en: 'The season in nine steps: which months are busy?',
				de: 'Die Saison in neun Schritten: Welche Monate sind stark?'
			},
			watch: {
				en: 'March and November are half months here (the season runs 15 to 15).',
				de: 'März und November sind hier halbe Monate (die Saison läuft vom 15. bis zum 15.).'
			}
		}
	];
}

function twoNumbers(): Candidate[] {
	const xy = { x: { ...q('wing_mm'), scale: { zero: false } } };
	return [
		{
			id: 'scatter',
			name: { en: 'Scatter plot', de: 'Streudiagramm' },
			answers: 'relationship',
			spec: { ...base([]), mark: 'point', ...xy, y: { ...q('mass_g'), scale: { zero: false } } },
			shows: {
				en: 'Do heavier birds have longer wings? Every bird is a point.',
				de: 'Haben schwerere Vögel längere Flügel? Jeder Vogel ist ein Punkt.'
			},
			watch: {
				en: 'With 4,499 points they cover each other (chapter 2, overplotting).',
				de: 'Bei 4.499 Punkten verdecken sie einander (Kapitel 2, Überplotten).'
			}
		},
		{
			id: 'scatter:log',
			name: { en: 'Scatter plot, log mass', de: 'Streudiagramm, Masse logarithmisch' },
			answers: 'relationship',
			spec: { ...base([]), mark: 'point', ...xy, y: { ...q('mass_g'), scale: { type: 'log' } } },
			shows: {
				en: 'The same birds with mass on a log axis: the small birds spread out.',
				de: 'Dieselben Vögel mit der Masse auf einer Log-Achse: Die kleinen Vögel ziehen sich auseinander.'
			},
			watch: {
				en: 'Equal steps on the axis are equal factors (×2), not equal grams.',
				de: 'Gleiche Schritte auf der Achse sind gleiche Faktoren (×2), keine gleichen Gramm.'
			}
		}
	];
}

function categoryNumber(c: string, f: string): Candidate[] {
	const out: Candidate[] = [
		{
			id: `boxplot:${c}:${f}`,
			name: { en: 'Box plots', de: 'Boxplots' },
			answers: 'distribution',
			spec: { ...base([c, f]), mark: 'boxplot', x: q(f), y: n(c) },
			shows: {
				en: 'How are the values spread within each group? Median, quartiles, outliers.',
				de: 'Wie streuen die Werte innerhalb jeder Gruppe? Median, Quartile, Ausreißer.'
			},
			watch: {
				en: 'A box hides humps: two species in one group look like one wide spread.',
				de: 'Eine Box verbirgt Gipfel: Zwei Arten in einer Gruppe sehen aus wie eine breite Streuung.'
			}
		},
		{
			id: `mean:${c}:${f}`,
			name: { en: 'Bars of the mean', de: 'Balken des Mittelwerts' },
			answers: 'comparison',
			spec: {
				...base([c, f]),
				mark: 'bar',
				x: { ...n(c), sort: 'descending' },
				y: { ...q(f), aggregate: 'mean' }
			},
			shows: {
				en: 'Which group is heavier or longer-winged on average?',
				de: 'Welche Gruppe ist im Mittel schwerer oder langflügliger?'
			},
			watch: {
				en: 'One number per group: no spread, and a few outliers can move it.',
				de: 'Eine Zahl pro Gruppe: keine Streuung, und wenige Ausreißer können sie verschieben.'
			}
		}
	];
	// Small multiples only for few groups: three panels, not twelve.
	if (c === 'strategy')
		out.push({
			id: `facets:${c}:${f}`,
			name: { en: 'Histograms side by side', de: 'Histogramme nebeneinander' },
			answers: 'distribution',
			spec: {
				...base([c, f]),
				mark: 'bar',
				x: { ...q(f), bin: { step: 5 } },
				y: count,
				column: n(c)
			},
			shows: {
				en: 'The whole shape of each group, humps included, on one shared axis.',
				de: 'Die ganze Form jeder Gruppe, Gipfel eingeschlossen, auf einer gemeinsamen Achse.'
			},
			watch: {
				en: 'Groups of very different size: the small one looks flat on a shared count axis.',
				de: 'Gruppen sehr verschiedener Größe: Die kleine wirkt auf einer gemeinsamen Zählachse flach.'
			}
		});
	return out;
}

function twoCategories(): Candidate[] {
	const b = base(['strategy']);
	const color = n('strategy');
	return [
		{
			id: 'stacked',
			name: { en: 'Stacked bars', de: 'Gestapelte Balken' },
			answers: 'composition',
			spec: { ...b, mark: 'bar', x: n('net_id'), y: count, color },
			shows: {
				en: 'How many birds did each net catch, and what were they made of?',
				de: 'Wie viele Vögel hat jedes Netz gefangen, und woraus bestanden sie?'
			},
			watch: {
				en: 'Only the bottom segment starts at zero; the others are hard to compare.',
				de: 'Nur das unterste Segment beginnt bei null; die anderen lassen sich schlecht vergleichen.'
			}
		},
		{
			id: 'stacked:fill',
			name: { en: '100 % stacked bars', de: '100-%-gestapelte Balken' },
			answers: 'composition',
			spec: {
				...b,
				mark: 'bar',
				x: n('net_id'),
				y: { ...count, stack: 'normalize' },
				color
			},
			shows: {
				en: 'Which share of each net’s catch was long-distance, short-distance, resident?',
				de: 'Welcher Anteil des Fangs jedes Netzes war Langstrecke, Kurzstrecke, Standvogel?'
			},
			watch: {
				en: 'Every bar has the same height: the totals are gone.',
				de: 'Alle Balken sind gleich hoch: Die Summen sind weg.'
			}
		},
		{
			id: 'heatmap',
			name: { en: 'Heat map', de: 'Heatmap' },
			answers: 'comparison',
			spec: { ...b, mark: 'rect', x: n('net_id'), y: n('strategy'), color: count },
			shows: {
				en: 'Which combination of net and strategy is common? Every pair is a cell.',
				de: 'Welche Kombination aus Netz und Strategie ist häufig? Jedes Paar ist eine Zelle.'
			},
			watch: {
				en: 'Shades are read less precisely than lengths: for patterns, not exact values.',
				de: 'Farbtöne liest du ungenauer als Längen: für Muster, nicht für genaue Werte.'
			}
		}
	];
}

function dateNumber(f: string): Candidate[] {
	return [
		{
			id: `line:mean:${f}`,
			name: { en: 'Line of the daily mean', de: 'Linie des Tagesmittels' },
			answers: 'change',
			spec: { ...base([f], 'day'), mark: 'line', x: day, y: { ...q(f), aggregate: 'mean' } },
			shows: {
				en: 'How does the typical bird of the day change through the season?',
				de: 'Wie verändert sich der typische Vogel des Tages über die Saison?'
			},
			watch: {
				en: 'The mean follows the mix of species: it rises when thrushes pass, not because birds grow.',
				de: 'Das Mittel folgt der Mischung der Arten: Es steigt, wenn Drosseln durchziehen, nicht weil Vögel wachsen.'
			}
		},
		{
			id: `points:time:${f}`,
			name: { en: 'Every bird over time', de: 'Jeder Vogel über die Zeit' },
			answers: 'distribution',
			spec: { ...base([f]), mark: 'point', x: { field: 'caught_at', type: 'temporal' }, y: q(f) },
			shows: {
				en: 'The spread on each day: when do the small and the large birds come?',
				de: 'Die Streuung an jedem Tag: Wann kommen die kleinen, wann die großen Vögel?'
			},
			watch: {
				en: 'Busy days turn into solid columns; the outliers stand out, though.',
				de: 'Starke Tage werden zu dichten Säulen; die Ausreißer fallen aber auf.'
			}
		}
	];
}

function dateCategory(c: string): Candidate[] {
	const color = n(c);
	const out: Candidate[] = [
		{
			id: `lines:${c}`,
			name: { en: 'One line per group', de: 'Eine Linie pro Gruppe' },
			answers: 'change',
			spec: { ...base([c], 'day'), mark: 'line', x: day, y: count, color },
			shows: {
				en: 'Does each group have its own season? Peaks of the parts, side by side.',
				de: 'Hat jede Gruppe ihre eigene Saison? Die Gipfel der Teile nebeneinander.'
			},
			watch: {
				en:
					c === 'net_id'
						? 'Twelve lines tangle into spaghetti: too many groups for one chart.'
						: 'Daily counts are noisy; a rolling mean shows the course (previous module).',
				de:
					c === 'net_id'
						? 'Zwölf Linien verknäueln sich zu Spaghetti: zu viele Gruppen für ein Diagramm.'
						: 'Tageszahlen rauschen; ein gleitendes Mittel zeigt den Verlauf (vorheriges Modul).'
			}
		},
		{
			id: `months:${c}`,
			name: { en: 'Stacked bars per month', de: 'Gestapelte Balken pro Monat' },
			answers: 'composition',
			spec: { ...base([c], 'month'), mark: 'bar', x: month, y: count, color },
			shows: {
				en: 'How big was each month, and what was it made of?',
				de: 'Wie groß war jeder Monat, und woraus bestand er?'
			},
			watch: {
				en: 'A month hides the days within it.',
				de: 'Ein Monat verbirgt die Tage darin.'
			}
		}
	];
	return out;
}

/** The candidates for one column, or a pair (in either order); empty for the same column twice. */
export function candidates(a: string, b?: string): Candidate[] {
	if (!b || a === b) {
		const k = kindOf(a);
		return k === 'number' ? oneNumber(a) : k === 'category' ? oneCategory(a) : oneDate();
	}
	const byKind = (k: ColumnKind) => [a, b].find((f) => kindOf(f) === k)!;
	const kinds = [kindOf(a), kindOf(b)].sort().join('+');
	switch (kinds) {
		case 'number+number':
			return twoNumbers();
		case 'category+number':
			return categoryNumber(byKind('category'), byKind('number'));
		case 'category+category':
			return twoCategories();
		case 'date+number':
			return dateNumber(byKind('number'));
		case 'category+date':
			return dateCategory(byKind('category'));
	}
	return [];
}

/** Every distinct candidate the chooser can show, by id. */
export const ALL: Record<string, Candidate> = (() => {
	const out: Record<string, Candidate> = {};
	const fields = COLUMNS.map((c) => c.field);
	for (const a of fields)
		for (const b of [undefined, ...fields]) for (const c of candidates(a, b)) out[c.id] = c;
	return out;
})();

/** The four-library panel: the heat map of nets and strategies, with a title. */
export const heatmapSpec: ChartSpec = {
	...ALL.heatmap.spec,
	title: 'Captures per net and strategy'
};

/** What a kind of question needs among your columns, as a test over their kinds, and in words. */
export const NEEDS: Record<
	QuestionKind,
	{ test: (kinds: ColumnKind[]) => boolean; text: Localized }
> = {
	comparison: {
		// With a date beside it, groups compared over time become a change (one line per group).
		test: (k) => k.includes('category') && !k.includes('date'),
		text: {
			en: 'a category to compare across (with a date beside it, it becomes a change over time)',
			de: 'eine Kategorie, über die du vergleichst (mit einem Datum daneben wird daraus ein Verlauf)'
		}
	},
	distribution: {
		// Two numbers together make a relationship; look at each one's spread on its own.
		test: (k) => k.includes('number') && !(k.length === 2 && k[0] === k[1]),
		text: {
			en: 'one number whose spread you look at, alone or split by a category or a date',
			de: 'eine Zahl, deren Streuung du ansiehst, allein oder aufgeteilt nach einer Kategorie oder einem Datum'
		}
	},
	relationship: {
		test: (k) => k.length === 2 && k.every((x) => x === 'number'),
		text: { en: 'two numbers', de: 'zwei Zahlen' }
	},
	composition: {
		test: (k) => k.length === 2 && k.includes('category') && (k[0] === k[1] || k.includes('date')),
		text: {
			en: 'two categories, or a category and a date (the parts and the wholes)',
			de: 'zwei Kategorien oder eine Kategorie und ein Datum (die Teile und die Ganzen)'
		}
	},
	change: {
		test: (k) => k.includes('date'),
		text: { en: 'a date', de: 'ein Datum' }
	}
};

/** The kinds of the chosen columns (one, or two different ones). */
export const kindsOf = (a: string, b?: string): ColumnKind[] =>
	(b && b !== a ? [a, b] : [a]).map(kindOf);
