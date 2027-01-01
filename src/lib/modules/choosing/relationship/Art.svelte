<!--
	Tile illustration, 3 phases: a scatter of two species in one colour; one trend line through all birds
	falls; coloured by species, each group rises on its own line.
-->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);
	const A: [number, number][] = [
		[40, 52],
		[52, 44],
		[62, 48],
		[72, 38],
		[84, 36],
		[96, 28]
	];
	const B: [number, number][] = [
		[130, 94],
		[142, 84],
		[154, 88],
		[166, 76],
		[180, 72],
		[194, 62]
	];
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<path class="axis" d="M20,10 V100 H228" />
	{#each [A, B] as group, g (g)}
		{#each group as [x, y], i (i)}
			<circle class="dot t c{g === 1 && p >= 2 ? 2 : 1}" cx={x} cy={y} r="5" />
		{/each}
	{/each}
	<path
		class="line wire t bad"
		pathLength="1"
		d="M34,34 L204,80"
		style:stroke-dashoffset={p === 1 ? 0 : 1}
		style:opacity={p === 1 ? 1 : 0}
	/>
	<path
		class="line wire t c1"
		pathLength="1"
		d="M34,58 L104,26"
		style:stroke-dashoffset={p >= 2 ? 0 : 1}
	/>
	<path
		class="line wire t c2"
		pathLength="1"
		d="M124,98 L200,58"
		style:stroke-dashoffset={p >= 2 ? 0 : 1}
	/>
</svg>
