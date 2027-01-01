<!--
	Tile illustration, 3 phases: a figure with an Axes and a legend placed outside it; savefig crops to
	the figure's edge (dashed frame); the part of the legend beyond the edge is missing from the file.
-->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<rect class="ink" x="14" y="12" width="150" height="92" rx="4" />
	<path class="axis" d="M28,90 H124 M28,90 V24" />
	<path class="line c1" d="M32,78 L54,62 L76,68 L98,40 L120,46" />
	<path class="line c2" d="M32,84 L54,80 L76,72 L98,74 L120,60" />
	{#each [0, 1] as i (i)}
		<g class="c{i + 1}">
			<rect class="fill" x="148" y={38 + i * 16} width="12" height="8" rx="2" />
			<rect
				class="t fill"
				x="166"
				y={40 + i * 16}
				width="44"
				height="4"
				rx="2"
				style:opacity={p >= 2 ? 0.15 : 1}
			/>
		</g>
	{/each}
	<path class="t guide" d="M164,4 V112" style:opacity={p >= 1 ? 1 : 0} />
	<path class="t line bad" d="M170,76 L206,100 M206,76 L170,100" style:opacity={p >= 2 ? 1 : 0} />
</svg>
