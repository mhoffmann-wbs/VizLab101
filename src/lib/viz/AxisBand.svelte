<script lang="ts">
	import type { BandScale } from './scales.ts';

	// Axis for categories: a label under (bottom) or beside (left) each band's centre.
	let {
		scale,
		orient = 'bottom',
		innerHeight = 0,
		format = (v: string) => v,
		label,
		rotate = false,
		labelOffset = 40
	}: {
		scale: BandScale;
		orient?: 'bottom' | 'left';
		/** Needed for `orient="bottom"`. */
		innerHeight?: number;
		format?: (v: string) => string;
		label?: string;
		/** Tilt bottom labels by 40° when they are long. */
		rotate?: boolean;
		/** Left axis: how far left of the axis the title sits (px). */
		labelOffset?: number;
	} = $props();

	const [r0, r1] = $derived(scale.range());
	const half = $derived(scale.bandwidth() / 2);
</script>

{#if orient === 'bottom'}
	<g class="axis" transform="translate(0,{innerHeight})">
		<line x1={r0} x2={r1} class="baseline" />
		{#each scale.domain() as v (v)}
			{@const x = (scale(v) ?? 0) + half}
			<line x1={x} x2={x} y2={5} class="tick" />
			{#if rotate}
				<text transform="translate({x},14) rotate(-40)" text-anchor="end">{format(v)}</text>
			{:else}
				<text {x} y={18} text-anchor="middle">{format(v)}</text>
			{/if}
		{/each}
		{#if label}
			<text class="label" x={(r0 + r1) / 2} y={38} text-anchor="middle">{label}</text>
		{/if}
	</g>
{:else}
	<g class="axis">
		{#each scale.domain() as v (v)}
			<text x={-8} y={(scale(v) ?? 0) + half} dy="0.32em" text-anchor="end">{format(v)}</text>
		{/each}
		{#if label}
			<text
				class="label"
				transform="translate({-labelOffset},{(r0 + r1) / 2}) rotate(-90)"
				text-anchor="middle"
			>
				{label}
			</text>
		{/if}
	</g>
{/if}

<style>
	.baseline,
	.tick {
		stroke: var(--axis);
	}
	text {
		fill: var(--muted);
		font-size: 12px;
	}
	.label {
		fill: var(--ink-2);
		font-size: 13px;
	}
</style>
