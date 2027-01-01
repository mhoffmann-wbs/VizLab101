<!--
	Tile illustration, 3 phases: the eight rows of describe(); the same column as a histogram that grows;
	a dashed line at the mean lands in the valley between two humps: the number covers up the shape.
-->
<script lang="ts">
	import { ART_H, ART_W, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);
	// two humps, twelve bins
	const H = [8, 22, 40, 30, 12, 4, 10, 26, 44, 30, 12, 5];
	const BX = (i: number) => 104 + i * 10.5;
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	{#each range(8) as i (i)}
		<g class="t c1" style:opacity={p >= 1 ? 0.35 : 1}>
			<rect class="cell" x="16" y={14 + i * 11} width="22" height="7" rx="2" />
			<rect class="cell" x="42" y={14 + i * 11} width="34" height="7" rx="2" />
		</g>
	{/each}
	{#each H as h, i (i)}
		<rect
			class="t fill c1"
			x={BX(i)}
			y={100 - h * 1.6}
			width="9.5"
			height={h * 1.6}
			rx="1.5"
			style:transform-origin="50% 100%"
			style:transform={p >= 1 ? 'none' : 'scaleY(0)'}
		/>
	{/each}
	<path class="axis" d="M98,100 H232" />
	<path class="guide t" d="M{BX(6) - 0.5},10 V100" style:opacity={p >= 2 ? 1 : 0} />
	<circle class="dot t c2" cx={BX(6) - 0.5} cy="10" r="4.5" style:opacity={p >= 2 ? 1 : 0} />
</svg>
