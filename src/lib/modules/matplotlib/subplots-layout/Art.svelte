<!--
	Tile illustration, 2 phases: a 2 x 2 grid at fixed fractions, where the lower titles run into the
	tick labels of the panels above (red); a layout engine shrinks the panels and the text fits.
-->
<script lang="ts">
	import { ART_H, ART_W, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 2);
	const p = $derived(art.phase);
	const X = [20, 128];
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	{#each X as x, c (c)}
		<g class="c{c + 1}">
			<!-- top row -->
			<rect
				class="t otop soft"
				{x}
				y="12"
				width="92"
				height="38"
				rx="3"
				style:transform={p >= 1 ? 'scaleY(0.75)' : 'none'}
			/>
			<g class="t" style:transform={p >= 1 ? 'translateY(-9px)' : 'none'}>
				<rect class="fill" x={x + 10} y="53" width="20" height="4" rx="2" />
				<rect class="fill" x={x + 40} y="53" width="20" height="4" rx="2" />
			</g>
			<!-- bottom row -->
			<rect
				class="t soft"
				{x}
				y="62"
				width="92"
				height="38"
				rx="3"
				style:transform-origin="50% 100%"
				style:transform={p >= 1 ? 'scaleY(0.75)' : 'none'}
			/>
			<rect
				class="t fill"
				class:bad={p === 0}
				x={x + 20}
				y="55"
				width="52"
				height="5"
				rx="2.5"
				style:transform={p >= 1 ? 'translateY(8px)' : 'none'}
			/>
			{#each range(2) as i (i)}
				<rect class="fill" x={x + 10 + i * 30} y="103" width="20" height="4" rx="2" />
			{/each}
		</g>
	{/each}
</svg>
