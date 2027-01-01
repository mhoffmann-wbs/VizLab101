<!--
	Tile illustration, 4 phases: three weeks of daily counts with one tall day; folded into
	weekdays, Wednesday towers; the tall part is that one day (orange); without it the weekdays are
	level.
-->
<script lang="ts">
	import { ART_H, ART_W, BASE, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 4);
	const p = $derived(art.phase);
	const DAILY = [6, 8, 7, 9, 6, 8, 7, 7, 9, 8, 30, 7, 8, 6, 9, 7, 8, 6, 8, 9, 7];
	const SPIKE = 10;
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<!-- daily strip -->
	{#each DAILY as d, i (i)}
		<rect
			class="t fill"
			class:c1={!(p >= 2 && i === SPIKE)}
			class:c2={p >= 2 && i === SPIKE}
			x={16 + i * 10}
			y={48 - d}
			width="7"
			height={d}
			rx="1.5"
		/>
	{/each}
	<path class="axis" d="M12,48 H224" />
	<!-- weekday bars -->
	<g
		class="t"
		style:opacity={p >= 1 ? 1 : 0}
		style:transform={p >= 1 ? 'none' : 'translateY(-14px)'}
	>
		{#each range(7) as d (d)}
			<rect class="fill c1" x={34 + d * 24} y={BASE - 26} width="16" height="26" rx="2" />
		{/each}
		<rect
			class="t otop"
			class:fill={true}
			class:c1={p < 2}
			class:c2={p >= 2}
			x={34 + 2 * 24}
			y={BASE - 56}
			width="16"
			height="30"
			rx="2"
			style:transform-origin="50% 100%"
			style:opacity={p >= 3 ? 0 : 1}
			style:transform={p >= 3 ? 'scaleY(0.1)' : 'none'}
		/>
	</g>
	<path class="axis" d="M20,100 H220" />
</svg>
