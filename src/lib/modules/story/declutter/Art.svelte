<!--
	Tile illustration, 4 phases: six bars in a frame with a grid, a legend and a colour each; the grid
	goes, then the frame and the legend, then the colours collapse to one. The bars stay.
-->
<script lang="ts">
	import { ART_H, ART_W, BASE, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 4);
	const p = $derived(art.phase);
	const H = [72, 60, 52, 44, 32, 22];
	const x = (i: number) => 22 + i * 25;
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	{#each [28, 52, 76] as y (y)}
		<path class="t guide" d="M14,{y} H186" style:opacity={p < 1 ? 0.5 : 0} />
	{/each}
	{#each range(6) as i (i)}
		<path class="t guide" d="M{x(i) + 8},10 V{BASE}" style:opacity={p < 1 ? 0.5 : 0} />
	{/each}
	<rect class="t axis" x="14" y="10" width="172" height={BASE - 10} style:opacity={p < 2 ? 1 : 0} />
	{#each range(6) as i (i)}
		<rect
			class="t fill c{p >= 3 ? 1 : i + 1}"
			x={x(i)}
			y={BASE - H[i]}
			width="16"
			height={H[i]}
			rx="2"
		/>
		<g class="t" style:opacity={p < 2 ? 1 : 0}>
			<rect
				class="fill c{p >= 3 ? 1 : i + 1}"
				x="198"
				y={14 + i * 14}
				width="8"
				height="8"
				rx="2"
			/>
			<rect
				class="fill"
				style="--c: var(--axis)"
				x="210"
				y={16 + i * 14}
				width="20"
				height="4"
				rx="2"
			/>
		</g>
	{/each}
	<path class="axis" d="M14,{BASE} H186" />
</svg>
