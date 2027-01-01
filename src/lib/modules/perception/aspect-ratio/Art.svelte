<!--
	Tile illustration, 3 phases: one season (slow build-up, fast end) in a tall narrow frame, where both
	flanks look like cliffs; in a wide frame everything goes flat; in the banked frame you see that the
	end is steeper than the build-up.
-->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);
	const SX = [0.3, 1.6, 1];
	const NS = 'vector-effect: non-scaling-stroke';
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<g
		class="t"
		style:transform-box="view-box"
		style:transform-origin="120px 100px"
		style:transform="scale({SX[p]}, 1)"
	>
		<path class="axis" style={NS} d="M50,10 V100 H190" />
		<path
			class="line t"
			class:bad={p < 2}
			class:c3={p >= 2}
			style={NS}
			d="M62,92 L137,34 L167,92"
		/>
	</g>
</svg>
