<!--
	Tile illustration, 4 phases: a calendar of days; the days after an easterly turn orange; asked
	loosely the two averages are nearly equal; asked precisely (wrong months and the fall left out)
	the orange days stand well above the rest.
-->
<script lang="ts">
	import { ART_H, ART_W, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 4);
	const p = $derived(art.phase);
	const COLS = 7;
	const ROWS = 5;
	const E = new Set([3, 8, 10, 15, 19, 22, 24, 30]);
	// days outside the migrants' months (first rows) drop out in the last phase
	const OUT = (i: number) => i < 10 || i % 7 === 6;
	const x = (i: number) => 12 + (i % COLS) * 15;
	const y = (i: number) => 16 + Math.floor(i / COLS) * 15;
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	{#each range(COLS * ROWS) as i (i)}
		<rect
			class="t cell"
			class:hot={p >= 1 && E.has(i)}
			x={x(i)}
			y={y(i)}
			width="12"
			height="12"
			rx="3"
			style:opacity={p >= 3 && OUT(i) ? 0.25 : 1}
		/>
	{/each}
	<path class="axis" d="M132,100 H228" />
	<!-- mean of the other days, mean of the days after an easterly -->
	<rect
		class="t fill c1"
		x="146"
		y="50"
		width="28"
		height="50"
		rx="3"
		style:transform-origin="50% 100%"
	/>
	<rect
		class="t fill c2"
		x="186"
		y="40"
		width="28"
		height="60"
		rx="3"
		style:transform-origin="50% 100%"
		style:opacity={p >= 2 ? 1 : 0}
		style:transform={p >= 3 ? 'scaleY(1.57)' : p >= 2 ? 'scaleY(1.09)' : 'scaleY(0.1)'}
	/>
	<path class="guide" d="M132,50 H228" style:opacity={p >= 2 ? 1 : 0} />
</svg>
