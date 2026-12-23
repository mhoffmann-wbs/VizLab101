// Where matplotlib puts axis limits and ticks, ported from matplotlib 3.10 (`ticker.MaxNLocator`, which
// `AutoLocator` is with steps [1, 2, 2.5, 5, 10], and `Axes.autoscale_view` with its 5 % margins), so a
// hand-built axis can show the ticks `plt.plot` would. Pinned against .venv in ticks.test.ts.
//
// Vega-Lite (Altair) uses d3's ticks instead: `scale.ticks(count)` from a d3 scale, with
// `vegaTickCount(px)` ticks. plotly.js has its own rule, computed in the browser only.

/** Python's float `divmod` (floor division; the remainder takes the divisor's sign), as NumPy too. */
export function pyDivmod(x: number, y: number): [number, number] {
	let mod = x % y;
	let div = (x - mod) / y;
	if (mod) {
		if (y < 0 !== mod < 0) {
			mod += y;
			div -= 1;
		}
	} else mod = Math.sign(y) * 0;
	let floordiv: number;
	if (div) {
		floordiv = Math.floor(div);
		if (div - floordiv > 0.5) floordiv += 1;
	} else floordiv = 0;
	return [floordiv, mod];
}

const floorDiv = (x: number, y: number) => pyDivmod(x, y)[0];

/** `matplotlib.transforms.nonsingular(vmin, vmax, expander=1e-13, tiny=1e-14)` as MaxNLocator calls it. */
function nonsingular(vmin: number, vmax: number, expander = 1e-13, tiny = 1e-14): [number, number] {
	if (!Number.isFinite(vmin) || !Number.isFinite(vmax)) return [-expander, expander];
	if (vmax < vmin) [vmin, vmax] = [vmax, vmin];
	const maxabs = Math.max(Math.abs(vmin), Math.abs(vmax));
	if (maxabs < (1e6 / tiny) * 2.2250738585072014e-308) return [-expander, expander];
	if (vmax - vmin <= maxabs * tiny) {
		if (vmax === 0 && vmin === 0) return [-expander, expander];
		return [vmin - expander * Math.abs(vmin), vmax + expander * Math.abs(vmax)];
	}
	return [vmin, vmax];
}

function scaleRange(vmin: number, vmax: number, n: number, threshold = 100): [number, number] {
	const dv = Math.abs(vmax - vmin);
	const meanv = (vmax + vmin) / 2;
	const offset =
		Math.abs(meanv) / dv < threshold
			? 0
			: Math.sign(meanv) * 10 ** floorDiv(Math.log10(Math.abs(meanv)), 1);
	return [10 ** floorDiv(Math.log10(dv / n), 1), offset];
}

/** `_Edge_integer`: n·step ≤ x (le) and n·step ≥ x (ge), with a tolerance for float error. */
function edgeInteger(step: number, offset: number) {
	const off = Math.abs(offset);
	const tol =
		off > 0 ? Math.min(0.4999, Math.max(1e-10, 10 ** (Math.log10(off / step) - 12))) : 1e-10;
	const closeto = (ms: number, edge: number) => Math.abs(ms - edge) < tol;
	return {
		le(x: number) {
			const [d, m] = pyDivmod(x, step);
			return closeto(m / step, 1) ? d + 1 : d;
		},
		ge(x: number) {
			const [d, m] = pyDivmod(x, step);
			return closeto(m / step, 0) ? d : d + 1;
		}
	};
}

export interface LocatorOptions {
	/** Most intervals between ticks; matplotlib's default figure gets 9 (see `mplTickSpace`). */
	nbins?: number;
	/** Allowed steps within a decade; AutoLocator's are [1, 2, 2.5, 5, 10]. */
	steps?: number[];
	/** Ticks on whole numbers only (`MaxNLocator(integer=True)`). */
	integer?: boolean;
	minNTicks?: number;
}

/**
 * `MaxNLocator(nbins, steps).tick_values(vmin, vmax)`: the candidate ticks, including the one just past
 * each end (matplotlib draws only those inside the view; `mplTicks` filters them).
 */
export function maxNLocator(vmin: number, vmax: number, opts: LocatorOptions = {}): number[] {
	const { nbins = 9, steps: rawSteps = [1, 2, 2.5, 5, 10], integer = false, minNTicks = 2 } = opts;
	let steps = [...rawSteps];
	if (steps[0] !== 1) steps.unshift(1);
	if (steps.at(-1) !== 10) steps.push(10);
	steps = [...steps.slice(0, -1).map((s) => 0.1 * s), ...steps, 10 * steps[1]];

	[vmin, vmax] = nonsingular(vmin, vmax);
	const [scale, offset] = scaleRange(vmin, vmax, nbins);
	const lo = vmin - offset;
	const hi = vmax - offset;
	let scaled = steps.map((s) => s * scale);
	if (integer) scaled = scaled.filter((s) => s < 1 || Math.abs(s - Math.round(s)) < 0.001);
	const rawStep = (hi - lo) / nbins;
	let istep = scaled.findIndex((s) => s >= rawStep);
	if (istep < 0) istep = scaled.length - 1;

	let ticks: number[] = [];
	for (let i = istep; i >= 0; i--) {
		let step = scaled[i];
		if (integer && Math.floor(hi) - Math.ceil(lo) >= minNTicks - 1) step = Math.max(1, step);
		const bestVmin = floorDiv(lo, step) * step;
		const edge = edgeInteger(step, offset);
		const low = edge.le(lo - bestVmin);
		const high = edge.ge(hi - bestVmin);
		ticks = [];
		for (let k = low; k < high + 1; k++) ticks.push(k * step + bestVmin);
		if (ticks.filter((t) => t <= hi && t >= lo).length >= minNTicks) break;
	}
	return ticks.map((t) => t + offset);
}

export interface LimitOptions {
	/** Fraction of the data range added on each side (`axes.xmargin`/`ymargin`, default 0.05). */
	margin?: number;
	/**
	 * Values the margin may not cross (matplotlib's sticky edges): bars and histograms put one at 0, so a
	 * bar chart's value axis starts exactly at 0.
	 */
	sticky?: number[];
}

/** The view limits `Axes.autoscale_view` picks for data from `min` to `max` (linear scale). */
export function mplLimits(
	min: number,
	max: number,
	{ margin = 0.05, sticky = [] }: LimitOptions = {}
): [number, number] {
	// A single value gets ±5 % around it (`Locator.nonsingular`), 0 gets ±0.05.
	[min, max] = nonsingular(min, max, 0.05, 1e-15);
	// The nearest sticky edge at or past each end of the data (with a small tolerance) bounds the margin.
	const tol = 1e-5 * Math.abs(max - min);
	const lowBound = Math.max(-Infinity, ...sticky.filter((s) => s < min + tol));
	const highBound = Math.min(Infinity, ...sticky.filter((s) => s >= max - tol));
	const delta = (max - min) * margin;
	return [Math.max(min - delta, lowBound), Math.min(max + delta, highBound)];
}

/** The ticks matplotlib draws on an axis with view limits `lo`…`hi` (AutoLocator, inside the view). */
export function mplTicks(lo: number, hi: number, opts: LocatorOptions = {}): number[] {
	const eps = 1e-10 * Math.abs(hi - lo);
	return maxNLocator(lo, hi, opts).filter((t) => t >= lo - eps && t <= hi + eps);
}

/**
 * `Axis.get_tick_space()`: how many tick labels fit along an axis of `lengthInches` at `fontsize` pt
 * (three font sizes per label on x, two on y); AutoLocator clips it to 1…9. A default 6.4 × 4.8 in
 * figure gets 11 (x) and 13 (y), so 9 on both.
 */
export function mplTickSpace(lengthInches: number, axis: 'x' | 'y', fontsize = 10): number {
	return Math.floor((lengthInches * 72) / (fontsize * (axis === 'x' ? 3 : 2)));
}

/** AutoLocator's `nbins` for an axis of that length: the tick space clipped to 1…9. */
export function mplNbins(lengthInches: number, axis: 'x' | 'y', fontsize = 10): number {
	return Math.min(9, Math.max(1, mplTickSpace(lengthInches, axis, fontsize)));
}

/** Vega-Lite's default tick count for a continuous axis `px` long: `ceil(px / 40)`. */
export function vegaTickCount(px: number): number {
	return Math.ceil(px / 40);
}
