import type { TableDef } from './types.ts';

/*
 * The warden's puzzle (why-look/same-stats): four nets A–D, eleven mornings each, wind speed at dawn
 * and birds caught per 10 net-hours. Not generated and not part of the year's ringing data: the numbers
 * are Anscombe's quartet (F. J. Anscombe, "Graphs in Statistical Analysis", The American Statistician
 * 27, 1973), put on Skerryholm. The four sets share their means, standard deviations, correlation and
 * regression line to two decimals, and look nothing alike. Written as `quartet.csv` next to the six
 * tables, in long form (one row per net and morning), so seaborn and Altair can facet by `net`.
 */

const X = [10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5];

export const QUARTET: Record<'A' | 'B' | 'C' | 'D', { x: number[]; y: number[] }> = {
	A: { x: X, y: [8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68] },
	B: { x: X, y: [9.14, 8.14, 8.74, 8.77, 9.26, 8.1, 6.13, 3.1, 9.13, 7.26, 4.74] },
	C: { x: X, y: [7.46, 6.77, 12.74, 7.11, 7.81, 8.84, 6.08, 5.39, 8.15, 6.42, 5.73] },
	D: {
		x: [8, 8, 8, 8, 8, 8, 8, 19, 8, 8, 8],
		y: [6.58, 5.76, 7.71, 8.84, 8.47, 7.04, 5.25, 12.5, 5.56, 7.91, 6.89]
	}
};

export const quartet: TableDef = {
	name: 'quartet',
	description: {
		en: 'The warden’s puzzle: four nets, eleven mornings each, wind at dawn and birds per 10 net-hours (Anscombe’s quartet, 1973).',
		de: 'Das Rätsel der Stationsleitung: vier Netze, je elf Morgen, Wind bei Sonnenaufgang und Vögel pro 10 Netzstunden (Anscombes Quartett, 1973).'
	},
	primaryKey: ['net', 'morning'],
	columns: [
		{ name: 'net', type: 'text' },
		{ name: 'morning', type: 'int' },
		{ name: 'wind_kn', type: 'int' },
		{ name: 'birds', type: 'float' }
	],
	rows: Object.entries(QUARTET).flatMap(([net, { x, y }]) =>
		x.map((xi, i) => [net, i + 1, xi, y[i]])
	)
};
