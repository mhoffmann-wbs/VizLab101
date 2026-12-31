// The season by day (choosing/change-over-time's DAYS: 246 days, 4,499 captures) and the three
// annotations the lesson puts on it: a note with an arrow at the fall of 14 October, the median day as
// a reference line, October as a shaded span. The context of the note (two days of east wind, poor visibility on
// the day) comes from the weather table. annotate.test.ts pins every number against pandas in .venv.
import { EAST_WIND_DAYS, FALL_DAY, skerryholm } from '#lib/data/skerryholm.ts';
import { median as med } from '#lib/viz/stats.ts';
import { DAYS, MONTH_STARTS, dayOf, monthLabel } from '../../choosing/change-over-time/days.ts';

export { DAYS, MONTH_STARTS, monthLabel };

export const KINDS = ['point', 'line', 'span'] as const;
export type Kind = (typeof KINDS)[number];

export const TOTAL = DAYS.reduce((a, d) => a + d.total, 0);
export const FALL = dayOf(FALL_DAY);
export const MEDIAN = med(DAYS.map((d) => d.total));

export const OCTOBER = DAYS.filter((d) => d.date.slice(5, 7) === '10');
export const OCTOBER_TOTAL = OCTOBER.reduce((a, d) => a + d.total, 0);
export const OCTOBER_SHARE = Math.round((100 * OCTOBER_TOTAL) / TOTAL);
/** The span's first and last day (day indices). */
export const OCTOBER_SPAN: [number, number] = [OCTOBER[0].i, OCTOBER.at(-1)!.i];

/** How many times the median day the fall caught. */
export const FALL_TIMES_MEDIAN = Math.round(FALL.total / MEDIAN);

interface WeatherDay {
	date: string;
	windDir: string;
	windKn: number;
	visibilityKm: number;
}
const weather = skerryholm.find((t) => t.name === 'weather')!;
const col = (name: string) => weather.columns.findIndex((c) => c.name === name);
const weatherOf = (date: string): WeatherDay => {
	const r = weather.rows.find((row) => row[col('date')] === date)!;
	return {
		date,
		windDir: String(r[col('wind_dir')]),
		windKn: Number(r[col('wind_kn')]),
		visibilityKm: Number(r[col('visibility_km')])
	};
};

/** The two days before the fall and the day itself. */
export const CONTEXT = [...EAST_WIND_DAYS, FALL_DAY].map(weatherOf);
