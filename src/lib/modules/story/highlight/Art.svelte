<!--
	Tile illustration, 3 phases: one bar chart of species, grey; the question changes and the
	highlight follows it: the top bar, three scattered bars, the four shortest.
-->
<script lang="ts">
	import { ART_H, ART_W, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);
	const W = [196, 172, 150, 128, 104, 78, 52, 34];
	const PICK = [[0], [2, 4, 6], [4, 5, 6, 7]];
	const COLOUR = ['var(--series-2)', 'var(--series-3)', 'var(--series-4)'];
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<path class="axis" d="M22,8 V112" />
	{#each range(8) as i (i)}
		<rect
			class="t fill"
			x="22"
			y={10 + i * 13}
			width={W[i]}
			height="9"
			rx="3"
			style:--c={PICK[p].includes(i) ? COLOUR[p] : 'var(--axis)'}
		/>
	{/each}
</svg>
