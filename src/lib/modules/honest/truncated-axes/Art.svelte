<!--
	Tile illustration, 3 phases: April and July as bars from zero in °C, °F and K (ratios 2, 1.3, 1.03);
	the axes cut, and all three pairs suddenly look alike (red); bars fade and the same line, which needs no
	zero, crosses all three panels unchanged.
-->
<script lang="ts">
	import { ART_H, ART_W, BASE, polyline } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);
	const CX = [52, 120, 188];
	const RATIO = [0.5, 0.77, 0.97];
	const H = 64;
	const line = polyline([
		[-22, 76],
		[-11, 60],
		[0, 46],
		[11, 56],
		[22, 70]
	]);
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	{#each CX as cx, u (u)}
		<rect
			class="t fill"
			style:--c={p === 1 ? 'var(--critical)' : 'var(--series-1)'}
			x={cx - 20}
			y={BASE - H}
			width="16"
			height={H}
			rx="2"
			style:transform-origin="50% 100%"
			style:transform="scaleY({p === 1 ? 0.5 : RATIO[u]})"
			style:opacity={p >= 2 ? 0 : 1}
		/>
		<rect
			class="t fill"
			style:--c={p === 1 ? 'var(--critical)' : 'var(--series-2)'}
			x={cx + 4}
			y={BASE - H}
			width="16"
			height={H}
			rx="2"
			style:transform-origin="50% 100%"
			style:transform="scaleY(1)"
			style:opacity={p >= 2 ? 0 : 1}
		/>
		<path
			class="t wire line c3"
			d={line}
			transform="translate({cx},0)"
			pathLength="1"
			style:stroke-dashoffset={p >= 2 ? 0 : 1}
		/>
	{/each}
	<path class="axis" d="M14,{BASE} H226" />
</svg>
