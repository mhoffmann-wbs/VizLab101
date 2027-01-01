<!--
	Tile illustration, 3 phases: a cloud of points on two axes; a fitted line is drawn over it; a soft band
	around the line is added as a third layer, beneath the points.
-->
<script lang="ts">
	import { ART_H, ART_W, BASE } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);

	// hand-written scatter around y = 84 - 0.5 (x - 20)
	const OFF = [10, -8, 14, -4, -12, 6, 16, -10, 2, -16, 8, -6, 12, -2, -14, 4, 10, -8, 6, -12];
	const PTS = OFF.map((o, i) => {
		const x = 24 + i * 9.5;
		return [x, 84 - 0.5 * (x - 20) + o * 0.9] as [number, number];
	});
	const line = (x: number) => 84 - 0.5 * (x - 20);
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<path class="axis" d="M16,{BASE} H224 M16,{BASE} V10" />
	<path
		class="soft c2 t"
		d="M20,{line(20) - 15}L210,{line(210) - 15}L210,{line(210) + 15}L20,{line(20) + 15}Z"
		style:opacity={p >= 2 ? 1 : 0}
	/>
	{#each PTS as [x, y], i (i)}
		<circle class="dot c1" cx={x} cy={y} r="4.5" />
	{/each}
	<path
		class="line c2 wire t"
		d="M20,{line(20)}L210,{line(210)}"
		pathLength="1"
		style:stroke-dashoffset={p >= 1 ? 0 : 1}
		style:stroke-width="3.5"
	/>
</svg>
