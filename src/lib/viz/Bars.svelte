<script lang="ts" module>
	export interface BarDatum {
		/** The category (its band). */
		key: string;
		value: number;
		/** Where the bar starts (stacking); default 0. */
		base?: number;
		color?: string;
	}
</script>

<script lang="ts">
	import type { BandScale } from './scales.ts';
	import type { ContinuousScale } from './types';

	// Bar mark: one rect per category, from `base` to `value` along the value scale.
	let {
		data,
		band,
		scale,
		horizontal = false,
		color = 'var(--series-1)'
	}: {
		data: BarDatum[];
		/** Category axis (x for vertical bars, y for horizontal ones). */
		band: BandScale;
		/** Value axis. */
		scale: ContinuousScale;
		horizontal?: boolean;
		color?: string;
	} = $props();

	function rect(d: BarDatum) {
		const b0 = band(d.key) ?? NaN;
		const v0 = scale(d.base ?? 0);
		const v1 = scale(d.value);
		const lo = Math.min(v0, v1);
		const len = Math.abs(v1 - v0);
		return horizontal
			? { x: lo, y: b0, width: len, height: band.bandwidth() }
			: { x: b0, y: lo, width: band.bandwidth(), height: len };
	}
</script>

<g class="bars">
	{#each data as d, i (i)}
		<rect {...rect(d)} fill={d.color ?? color} />
	{/each}
</g>
