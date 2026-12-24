// The year's temperature as a calendar (one row per month, one cell per day, 365 days): a smooth
// rise from 1 °C at the end of February to 17.8 °C on 3 August and back. Drawn with jet, the
// rainbow map, it shows bands that aren't in the data, and in grey its warmest day looks like a
// winter one; viridis rises in lightness all the way. Colours are matplotlib's (`cmap(norm(v))`
// with the default Normalize: the coldest day to the warmest); lightness is CIELAB L*
// (palettes.ts). perceptual-uniformity.test.ts pins every number here against pandas and matplotlib.
import { column } from '#lib/data/index.ts';
import type { ChartSpec } from '#lib/gg/spec.ts';
import { JET, VIRIDIS, lightness, sampleColormap } from '#lib/viz/palettes.ts';

export type MapName = 'viridis' | 'jet';
export const MAPS: Record<MapName, string[]> = { viridis: VIRIDIS, jet: JET };

export interface Day {
	date: string;
	month: number;
	day: number;
	temp: number;
}

export const DAYS: Day[] = (() => {
	const dates = column('weather', 'date') as string[];
	const temps = column('weather', 'temp_c') as number[];
	return dates.map((date, i) => ({
		date,
		month: Number(date.slice(5, 7)),
		day: Number(date.slice(8, 10)),
		temp: temps[i]
	}));
})();

export const LO = Math.min(...DAYS.map((d) => d.temp));
export const HI = Math.max(...DAYS.map((d) => d.temp));

/** Where a temperature sits on the colour scale, 0–1 (matplotlib's default Normalize). */
export const position = (temp: number) => (temp - LO) / (HI - LO);
/** The colormap entry a temperature gets (matplotlib bins t into 256 entries, no blending). */
export const entry = (temp: number) => Math.min(255, Math.max(0, Math.floor(position(temp) * 256)));
export const colour = (map: MapName, temp: number) => sampleColormap(MAPS[map], position(temp));

/** L* of each of a map's 256 entries. */
export const LIGHTNESS: Record<MapName, number[]> = {
	viridis: VIRIDIS.map(lightness),
	jet: JET.map(lightness)
};
/** The lightness a day gets: its colour's L*. */
export const dayLightness = (map: MapName, temp: number) => LIGHTNESS[map][entry(temp)];

/** A grey of the same lightness (what a greyscale print or copy keeps of the colour). */
export function grey(l: number): string {
	// Invert L* → relative luminance Y, then Y → sRGB, the same value in all three channels.
	const y = l > 8 ? ((l + 16) / 116) ** 3 : l / (24389 / 27);
	const c = y <= 0.0031308 ? 12.92 * y : 1.055 * y ** (1 / 2.4) - 0.055;
	const h = Math.round(Math.min(1, Math.max(0, c)) * 255)
		.toString(16)
		.padStart(2, '0');
	return `#${h}${h}${h}`;
}

/** The days at a temperature (the data has one decimal). */
export const near = (temp: number) => DAYS.filter((d) => Math.abs(d.temp - temp) < 0.05);

/** How far apart two days must be, and how close in lightness, to count as lookalikes in grey. */
export const APART = 5;
export const ALIKE = 2;
/** Days at least APART °C away whose colour is within ALIKE of this temperature's lightness. */
export function lookalikes(map: MapName, temp: number): Day[] {
	const l = dayLightness(map, temp);
	return DAYS.filter(
		(d) => Math.abs(d.temp - temp) >= APART && Math.abs(dayLightness(map, d.temp) - l) <= ALIKE
	);
}

/** The temperature at a map entry's centre: the x of the lightness profile. */
export const entryTemp = (i: number) => LO + ((i + 0.5) / 256) * (HI - LO);

/** The four-library panel: the same calendar, mean temp_c per cell (one day each), in viridis. */
export const spec: ChartSpec = {
	table: 'weather',
	derive: [
		{ as: 'month', month: 'date' },
		{ as: 'day', dayOfMonth: 'date' }
	],
	mark: 'rect',
	x: { field: 'day', type: 'ordinal' },
	y: { field: 'month', type: 'ordinal' },
	color: { field: 'temp_c', type: 'quantitative', aggregate: 'mean', title: 'temp_c' },
	title: 'Temperature 2026'
};
