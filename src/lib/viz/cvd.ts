// Colour as people with a colour vision deficiency see it, and how far apart two colours look.
// Simulation: Machado, Oliveira & Fernandes (2009), "A Physiologically-based Model for Simulation of
// Color Vision Deficiency" (doi:10.1109/TVCG.2009.113), severity 1.0 (dichromacy: one kind of cone
// missing), applied to linear sRGB as colorspacious does ("sRGB1+CVD"). Difference: CIEDE2000 between
// CIELAB colours (D65), the formula and test data of Sharma, Wu & Dalal (2005). cvd.test.ts pins both.

export type Vision = 'normal' | 'protanopia' | 'deuteranopia';
export const VISIONS: Vision[] = ['normal', 'protanopia', 'deuteranopia'];

/**
 * Machado et al.'s matrices at severity 1.0 (colorspacious' `MACHADO_ET_AL_MATRICES[...][100]`):
 * protanopia (no long-wave, "red" cones), deuteranopia (no medium-wave, "green" cones).
 */
export const CVD_MATRICES: Record<Exclude<Vision, 'normal'>, number[][]> = {
	protanopia: [
		[0.152286, 1.052583, -0.204868],
		[0.114503, 0.786281, 0.099216],
		[-0.003882, -0.048116, 1.051998]
	],
	deuteranopia: [
		[0.367322, 0.860646, -0.227968],
		[0.280085, 0.672501, 0.047413],
		[-0.01182, 0.04294, 0.968881]
	]
};

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const fromLinear = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const clip = (c: number) => Math.min(1, Math.max(0, c));

/** '#rrggbb' → linear red, green, blue (0–1). */
function linearRgb(hex: string): number[] {
	return [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255));
}

/** The colour as someone with this kind of vision sees it, as an 8-bit colour ('#rrggbb'). */
export function simulate(hex: string, vision: Vision): string {
	if (vision === 'normal') return hex.toLowerCase();
	const lin = linearRgb(hex);
	const m = CVD_MATRICES[vision];
	return (
		'#' +
		m
			.map((row) => {
				const v = row[0] * lin[0] + row[1] * lin[1] + row[2] * lin[2];
				return Math.round(clip(fromLinear(clip(v))) * 255)
					.toString(16)
					.padStart(2, '0');
			})
			.join('')
	);
}

/** CIELAB L*, a*, b* of an sRGB colour (D65 white). L* is palettes.ts' `lightness`. */
export function lab(hex: string): [number, number, number] {
	const [r, g, b] = linearRgb(hex);
	const x = (0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047;
	const y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b;
	const z = (0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883;
	const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116);
	return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
}

const deg = (r: number) => (r * 180) / Math.PI;
const rad = (d: number) => (d * Math.PI) / 180;

/**
 * CIEDE2000 colour difference of two CIELAB colours: about 1 is the smallest difference people
 * notice side by side; it weighs lightness, chroma and hue as the eye does better than plain distance
 * in Lab (CIE76).
 */
export function deltaE2000(
	[l1, a1, b1]: [number, number, number],
	[l2, a2, b2]: [number, number, number]
): number {
	const c7 = (c: number) => c ** 7 / (c ** 7 + 25 ** 7);
	const cBar = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2;
	const g = 0.5 * (1 - Math.sqrt(c7(cBar)));
	const a1p = (1 + g) * a1;
	const a2p = (1 + g) * a2;
	const c1p = Math.hypot(a1p, b1);
	const c2p = Math.hypot(a2p, b2);
	const hue = (b: number, a: number) =>
		a === 0 && b === 0 ? 0 : (deg(Math.atan2(b, a)) + 360) % 360;
	const h1 = hue(b1, a1p);
	const h2 = hue(b2, a2p);

	const dL = l2 - l1;
	const dC = c2p - c1p;
	let dh = 0;
	if (c1p * c2p !== 0) {
		dh = h2 - h1;
		if (dh > 180) dh -= 360;
		else if (dh < -180) dh += 360;
	}
	const dH = 2 * Math.sqrt(c1p * c2p) * Math.sin(rad(dh / 2));

	const lBar = (l1 + l2) / 2;
	const cBarP = (c1p + c2p) / 2;
	let hBar = h1 + h2;
	if (c1p * c2p !== 0) {
		if (Math.abs(h1 - h2) <= 180) hBar = (h1 + h2) / 2;
		else hBar = h1 + h2 < 360 ? (h1 + h2 + 360) / 2 : (h1 + h2 - 360) / 2;
	}
	const t =
		1 -
		0.17 * Math.cos(rad(hBar - 30)) +
		0.24 * Math.cos(rad(2 * hBar)) +
		0.32 * Math.cos(rad(3 * hBar + 6)) -
		0.2 * Math.cos(rad(4 * hBar - 63));
	const dTheta = 30 * Math.exp(-(((hBar - 275) / 25) ** 2));
	const rC = 2 * Math.sqrt(c7(cBarP));
	const sL = 1 + (0.015 * (lBar - 50) ** 2) / Math.sqrt(20 + (lBar - 50) ** 2);
	const sC = 1 + 0.045 * cBarP;
	const sH = 1 + 0.015 * cBarP * t;
	const rT = -Math.sin(rad(2 * dTheta)) * rC;
	return Math.sqrt((dL / sL) ** 2 + (dC / sC) ** 2 + (dH / sH) ** 2 + rT * (dC / sC) * (dH / sH));
}

/** How far apart two sRGB colours look (CIEDE2000). */
export const difference = (a: string, b: string) => deltaE2000(lab(a), lab(b));
