<!--
	Tile illustration, 3 phases: a wide figure with six tick labels; the figure shrinks while the
	labels keep their size, so they collide; the locator thins the ticks and the labels fit again.
-->
<script lang="ts">
	import { ART_H, ART_W, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);
	const STEP = 32;
	// data line (x relative to the figure's left edge at 20)
	const DATA = 'M34,72 L66,56 L98,64 L130,36 L162,48 L194,28';
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<g class="t ox" style:transform={p >= 1 ? 'scaleX(0.5)' : 'none'}>
		<rect class="ink" x="20" y="8" width="200" height="104" rx="4" />
		<path class="axis" d="M30,84 H210 M30,84 V16" />
		<path class="line c2" d={DATA} transform="translate(-4,0)" vector-effect="non-scaling-stroke" />
	</g>
	{#each range(6) as i (i)}
		{@const x = 34 + i * (p >= 1 ? STEP / 2 : STEP)}
		<g class="t" style:opacity={p >= 2 && i % 2 ? 0 : 1}>
			<path class="axis" d="M{x},84 v4" />
			<rect
				class="t fill"
				class:bad={p === 1}
				class:c1={p !== 1}
				x={x - 6}
				y="92"
				width="12"
				height="5"
				rx="2"
			/>
		</g>
	{/each}
</svg>
