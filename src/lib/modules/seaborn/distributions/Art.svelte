<!--
	Tile illustration, 3 phases: the common histogram of a big and a small species (default bins leave a
	red gap that is not in the data); the rare species hardly shows; common_norm=False lifts it to its own size.
-->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);
	const BIG = [6, 14, 30, 52, 0, 58, 36, 16, 5];
	const SMALL = [0, 1, 3, 6, 0, 6, 4, 1, 0];
	const W = 22;
	const X0 = 20;
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<path class="axis" d="M14,100 H226" />
	{#each BIG as h, i (i)}
		{#if h > 0}
			<rect
				class="fill c1"
				style="opacity: 0.85"
				x={X0 + i * W + 1}
				y={100 - h}
				width={W - 2}
				height={h}
				rx="2"
			/>
		{:else}
			<rect
				class="t ghost bad"
				x={X0 + i * W + 1}
				y="60"
				width={W - 2}
				height="40"
				rx="2"
				style:opacity={p === 0 ? 1 : 0}
			/>
		{/if}
	{/each}
	{#each SMALL as h, i (i)}
		{#if h > 0}
			<rect
				class="t oc fill c2"
				style:transform-origin="50% 100%"
				style:transform={p >= 2 ? 'scaleY(8)' : p >= 1 ? 'none' : 'scaleY(0)'}
				x={X0 + i * W + 5}
				y={100 - h}
				width={W - 10}
				height={h}
				rx="1"
			/>
		{/if}
	{/each}
</svg>
