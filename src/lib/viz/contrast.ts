// Text on a coloured background: WCAG 2 relative luminance and contrast ratio, and the rules the
// libraries use to pick a label's colour on a heatmap cell. seaborn (`heatmap(annot=True)`) and
// plotly.js (`imshow(text_auto=True)`) pick it themselves, each by its own rule; with matplotlib and
// Altair you write one. contrast.test.ts pins seaborn's rule against seaborn in .venv and plotly.js's
// against its source (plotly.js 4.4, src/components/color: `isDark`, `contrast`).

/** A colour as '#rrggbb' ('#rgb') or as sRGB channels [r, g, b], 0–1 (a colormap's floats). */
export type Colour = string | readonly [number, number, number];

/** sRGB channels 0–1. */
function channels(c: Colour): [number, number, number] {
	if (typeof c !== 'string') return [c[0], c[1], c[2]];
	const h = c.length === 4 ? `#${[...c.slice(1)].map((d) => d + d).join('')}` : c;
	return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];
}

/**
 * Relative luminance (WCAG 2): 0 for black, 1 for white; the channels made linear first, as sRGB
 * defines it (threshold 0.04045; seaborn's older 0.03928 differs only between 10 and 11 of 255).
 */
export function luminance(colour: Colour): number {
	const [r, g, b] = channels(colour).map((c) =>
		c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
	);
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contrast ratio (WCAG 2): 1 (the same colour) to 21 (black on white). Order doesn't matter. */
export function contrastRatio(a: Colour, b: Colour): number {
	const [lo, hi] = [luminance(a), luminance(b)].sort((p, q) => p - q);
	return (hi + 0.05) / (lo + 0.05);
}

/** WCAG's minimum for normal text (AA, 1.4.3); 3:1 is the one for large text and graphics. */
export const AA_TEXT = 4.5;
export const AA_LARGE = 3;

/**
 * The background luminance at which black and white text contrast equally: √(1.05 · 0.05) − 0.05.
 * Above it black wins, below it white; at it both reach √21 ≈ 4.58, so the better of the two
 * always passes 4.5:1.
 */
export const BLACK_WHITE_SWITCH = Math.sqrt(1.05 * 0.05) - 0.05;

/** seaborn's dark annotation colour: matplotlib's grey ".15". */
export const SEABORN_DARK = '#262626';
/** seaborn switches to dark text above this luminance (`relative_luminance(color) > .408`). */
export const SEABORN_SWITCH = 0.408;
/** plotly.js's dark text: `defaultLine`. */
export const PLOTLY_DARK = '#444444';

export type TextRule = 'black' | 'white' | 'seaborn' | 'plotly' | 'best';
export const TEXT_RULES: TextRule[] = ['black', 'white', 'seaborn', 'plotly', 'best'];

/** The colour a rule gives a label on the background `bg`. */
export function textColor(rule: TextRule, bg: Colour): string {
	switch (rule) {
		case 'black':
			return '#000000';
		case 'white':
			return '#ffffff';
		case 'seaborn':
			return luminance(bg) > SEABORN_SWITCH ? SEABORN_DARK : '#ffffff';
		case 'plotly':
			// Color.contrast: white on a "dark" colour, one that contrasts more with white than with #444.
			return contrastRatio(bg, '#ffffff') > contrastRatio(bg, PLOTLY_DARK)
				? '#ffffff'
				: PLOTLY_DARK;
		case 'best':
			return luminance(bg) > BLACK_WHITE_SWITCH ? '#000000' : '#ffffff';
	}
}

/**
 * The luminance at which a rule turns from white to dark text (where it has one). plotly's: where
 * white and #444 contrast equally.
 */
export function switchLuminance(rule: TextRule): number | undefined {
	if (rule === 'best') return BLACK_WHITE_SWITCH;
	if (rule === 'seaborn') return SEABORN_SWITCH;
	if (rule === 'plotly') return Math.sqrt(1.05 * (luminance(PLOTLY_DARK) + 0.05)) - 0.05;
	return undefined;
}

/** '#rrggbb' of [r, g, b] (0–1), rounded as matplotlib's `to_hex` does. */
export const toHex = (rgb: readonly [number, number, number]) =>
	'#' +
	rgb
		.map((v) =>
			Math.round(v * 255)
				.toString(16)
				.padStart(2, '0')
		)
		.join('');
