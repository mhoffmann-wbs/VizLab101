<!--
	Tile illustration, 3 phases: two bars from zero, the second 18 % taller; the axis is cut and the
	second bar towers over the first (red); the bars give way to two dots that sit close together.
-->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);
	const BARS = [
		{ x: 62, h: 60, cut: 4 },
		{ x: 134, h: 71, cut: 24 }
	];
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<path class="axis" d="M26,10 V100 H222" />
	{#each BARS as b, i (i)}
		<rect
			class="fill t"
			class:bad={p === 1}
			x={b.x}
			y={100 - b.h}
			width="44"
			height={b.h}
			rx="3"
			style:transform-origin="50% 100%"
			style:transform={p === 1 ? `scaleY(${b.cut / b.h})` : 'none'}
			style:opacity={p >= 2 ? 0 : 1}
		/>
		<circle
			class="dot t c1"
			cx={b.x + 22}
			cy={100 - b.h + 3}
			r="8"
			style:opacity={p >= 2 ? 1 : 0}
			style:transform={p >= 2 ? 'none' : 'scale(0)'}
		/>
		<path class="guide t" d="M26,{100 - b.h + 3} H{b.x + 14}" style:opacity={p >= 2 ? 1 : 0} />
	{/each}
	<path
		class="axis t"
		d="M18,96 l8,-5 l8,10 l8,-5"
		style:opacity={p === 1 ? 1 : 0}
		style:stroke="var(--critical)"
	/>
</svg>
