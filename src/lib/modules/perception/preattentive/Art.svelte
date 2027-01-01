<!--
	Tile illustration, 3 phases: two grids of identical dots; on the left one dot turns a different colour
	and pops out; on the right the target is a colour and a shape at once, and the other dots share one
	or the other: you have to look bird by bird.
-->
<script lang="ts">
	import { ART_H, ART_W, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);
	const CELLS = range(5).flatMap((j) => range(5).map((i) => ({ i, j })));
	const LEFT_T = { i: 3, j: 1 };
	const RIGHT_T = { i: 1, j: 3 };
	const sq = (i: number, j: number) => (i + j) % 2 === 0 && !(i === RIGHT_T.i && j === RIGHT_T.j);
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	{#each CELLS as { i, j } (`${i}-${j}`)}
		<circle
			class="dot t c{i === LEFT_T.i && j === LEFT_T.j && p >= 1 ? 2 : 1}"
			cx={24 + i * 16}
			cy={20 + j * 16}
			r="5.5"
		/>
		<circle
			class="dot t c{i === RIGHT_T.i && j === RIGHT_T.j && p >= 2 ? 2 : 1}"
			cx={142 + i * 16}
			cy={20 + j * 16}
			r="5.5"
			style:opacity={p >= 2 && sq(i, j) ? 0 : 1}
		/>
		<rect
			class="fill t c2"
			x={142 + i * 16 - 5}
			y={20 + j * 16 - 5}
			width="10"
			height="10"
			rx="1.5"
			style:opacity={p >= 2 && sq(i, j) ? 1 : 0}
		/>
	{/each}
</svg>
