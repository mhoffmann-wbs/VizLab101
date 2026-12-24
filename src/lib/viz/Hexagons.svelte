<script lang="ts">
	import type { Hex } from './hexbin.ts';
	import type { ContinuousScale } from './types';

	// Hexagon mark: hexbin counts (hexbin.ts), one polygon per hexagon in data units, as matplotlib
	// draws them (regular only when the two axes are scaled alike).
	let {
		hexes,
		polygon,
		xScale,
		yScale,
		fill
	}: {
		hexes: Hex[];
		/** The six vertices around a centre, in data units (hexbin.ts's `polygon`). */
		polygon: [number, number][];
		xScale: ContinuousScale;
		yScale: ContinuousScale;
		/** Colour of a hexagon by its count. */
		fill: (count: number) => string;
	} = $props();

	const shape = $derived((h: Hex) =>
		polygon
			.map(([dx, dy]) => `${xScale(h.x + dx).toFixed(2)},${yScale(h.y + dy).toFixed(2)}`)
			.join(' ')
	);
</script>

<g class="hexagons">
	{#each hexes as h, i (i)}
		<polygon points={shape(h)} fill={fill(h.count)} />
	{/each}
</g>
