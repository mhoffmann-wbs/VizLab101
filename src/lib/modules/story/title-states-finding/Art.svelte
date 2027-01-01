<!--
	Tile illustration, 3 phases: a bar chart under a short label; a title that names the spring bars
	and lights them; a different title names the autumn peak and lights that, the label a subtitle.
-->
<script lang="ts">
	import { ART_H, ART_W, BASE, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);
	const H = [10, 14, 26, 36, 30, 24, 28, 44, 58, 46, 22, 12];
	const lit = (i: number) => (p === 1 ? i >= 2 && i <= 4 : p === 2 ? i >= 7 && i <= 9 : false);
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<rect
		class="t fill"
		style="--c: var(--axis)"
		x="20"
		y="10"
		width="44"
		height="6"
		rx="3"
		style:opacity={p === 0 ? 1 : 0}
	/>
	<g class="t" style:opacity={p >= 1 ? 1 : 0} style:transform="translate(0, {p >= 2 ? 0 : 3}px)">
		<rect
			class="fill"
			style="--c: var(--ink)"
			x="20"
			y="8"
			width={p >= 2 ? 150 : 104}
			height="8"
			rx="4"
		/>
	</g>
	<rect
		class="t fill"
		style="--c: var(--axis)"
		x="20"
		y="20"
		width="44"
		height="5"
		rx="2.5"
		style:opacity={p === 2 ? 1 : 0}
	/>
	{#each range(12) as i (i)}
		<rect
			class="t fill"
			x={20 + i * 17}
			y={BASE - H[i]}
			width="12"
			height={H[i]}
			rx="2"
			style:--c={lit(i) ? (p === 1 ? 'var(--series-3)' : 'var(--series-2)') : 'var(--series-1)'}
			style:opacity={p >= 1 && !lit(i) ? 0.4 : 1}
		/>
	{/each}
	<path class="axis" d="M14,{BASE} H226" />
</svg>
