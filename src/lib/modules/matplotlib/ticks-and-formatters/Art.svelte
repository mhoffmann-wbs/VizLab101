<!--
	Tile illustration, 3 phases: a line that peaks at the fourth tick with a coloured label under each
	tick; set_xticklabels moves the labels one tick to the right; the peak now sits under the wrong name.
-->
<script lang="ts">
	import { ART_H, ART_W, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);
	const STEP = 34;
	const X0 = 34;
	const Y = [70, 62, 54, 24, 46, 58];
	const line = 'M' + Y.map((y, i) => `${X0 + i * STEP},${y}`).join('L');
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<path class="axis" d="M14,84 H226" />
	<path class="line c4" d={line} />
	{#each range(6) as i (i)}
		<path class="axis" d="M{X0 + i * STEP},84 v5" />
	{/each}
	<circle
		class="t dot c2"
		cx={X0 + 3 * STEP}
		cy="24"
		r="6"
		style:transform={p >= 2 ? 'scale(1.5)' : 'none'}
	/>
	{#each range(6) as i (i)}
		<rect
			class="t fill c{i + 1}"
			class:bad={p >= 2 && i === 2}
			x={X0 + i * STEP - 9}
			y="96"
			width="18"
			height="8"
			rx="4"
			style:transform={p >= 1 ? `translateX(${STEP}px)` : 'none'}
			style:opacity={p >= 1 && i === 5 ? 0 : 1}
		/>
	{/each}
</svg>
