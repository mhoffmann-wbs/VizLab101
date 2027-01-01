<!--
	Tile illustration, 4 phases: the island; the nets on it (the garden net largest, the dunes in
	the west small); spring birds found to the north-east; autumn birds found to the south-west.
-->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 4);
	const p = $derived(art.phase);
	// [x, y, radius]
	const NETS: [number, number, number][] = [
		[96, 62, 3],
		[106, 56, 4],
		[118, 66, 5],
		[128, 52, 7],
		[138, 64, 4],
		[112, 72, 4]
	];
	const SPRING: [number, number][] = [
		[170, 30],
		[184, 20],
		[196, 34],
		[208, 16],
		[216, 28]
	];
	const AUTUMN: [number, number][] = [
		[70, 86],
		[56, 96],
		[42, 84],
		[30, 100],
		[20, 90]
	];
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<path
		class="soft c3"
		d="M90,64 C92,50 108,44 124,42 C142,40 152,52 148,64 C144,76 128,80 112,78 C98,76 88,72 90,64 Z"
	/>
	{#each NETS as [x, y, r], i (i)}
		<circle
			class="dot t oc"
			class:c3={i !== 3}
			class:c2={i === 3}
			cx={x}
			cy={y}
			{r}
			style:transform={p >= 1 ? 'none' : 'scale(0)'}
		/>
	{/each}
	<path
		class="line wire c1"
		d="M150,50 C160,42 168,36 180,28"
		pathLength="1"
		style:stroke-dashoffset={p >= 2 ? 0 : 1}
	/>
	{#each SPRING as [x, y], i (i)}
		<circle
			class="dot c1 t oc"
			cx={x}
			cy={y}
			r="4"
			style:transform={p >= 2 ? 'none' : 'scale(0)'}
			style:transition-delay="{i * 50}ms"
		/>
	{/each}
	<path
		class="line wire c2"
		d="M90,76 C80,84 72,88 62,92"
		pathLength="1"
		style:stroke-dashoffset={p >= 3 ? 0 : 1}
	/>
	{#each AUTUMN as [x, y], i (i)}
		<circle
			class="dot c4 t oc"
			cx={x}
			cy={y}
			r="4"
			style:transform={p >= 3 ? 'none' : 'scale(0)'}
			style:transition-delay="{i * 50}ms"
		/>
	{/each}
</svg>
