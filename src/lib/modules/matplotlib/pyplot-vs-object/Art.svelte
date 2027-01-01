<!--
	Tile illustration, 3 phases: two panels with a title slot over each; a blue and an orange title
	bar appear over their own panels; pyplot only knows the current Axes, so both land on the right one.
-->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<rect class="ink" x="14" y="34" width="100" height="66" rx="4" />
	<rect class="ink t" class:lit={p >= 2} x="126" y="34" width="100" height="66" rx="4" />
	<path class="line c4" d="M30,86 L52,72 L74,78 L98,52" />
	<path class="line c4" d="M142,86 L164,72 L186,78 L210,52" />
	<rect
		class="ghost c1 t"
		x="34"
		y="14"
		width="60"
		height="9"
		rx="4"
		style:opacity={p === 0 ? 1 : 0}
	/>
	<rect
		class="ghost c2 t"
		x="146"
		y="14"
		width="60"
		height="9"
		rx="4"
		style:opacity={p === 0 ? 1 : 0}
	/>
	<rect
		class="t fill c1"
		x="34"
		y="14"
		width="60"
		height="9"
		rx="4"
		style:opacity={p >= 1 ? 1 : 0}
		style:transform={p >= 2 ? 'translate(112px, 36px)' : 'none'}
	/>
	<rect
		class="t fill c2"
		x="146"
		y="14"
		width="60"
		height="9"
		rx="4"
		style:opacity={p >= 1 ? 1 : 0}
		style:transform={p >= 2 ? 'translate(-14px, 36px)' : 'none'}
	/>
</svg>
