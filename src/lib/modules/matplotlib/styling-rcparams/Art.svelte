<!--
	Tile illustration, 3 phases: an Axes drawn with the defaults; a style sheet (three colour chips)
	is applied; only the Axes made after it takes the style, the first one keeps the defaults.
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
	<g>
		<rect class="ink" x="12" y="30" width="100" height="70" rx="3" />
		<path class="line c1" d="M24,86 L46,64 L68,72 L96,46" />
	</g>
	<g
		class="t"
		style:opacity={p >= 1 ? 1 : 0}
		style:transform={p >= 1 ? 'none' : 'translateY(-8px)'}
	>
		<rect class="fill c5" x="82" y="8" width="18" height="10" rx="3" />
		<rect class="fill c2" x="104" y="8" width="18" height="10" rx="3" />
		<rect class="fill c3" x="126" y="8" width="18" height="10" rx="3" />
	</g>
	<g class="t oc" style:opacity={p >= 2 ? 1 : 0} style:transform={p >= 2 ? 'none' : 'scale(0.85)'}>
		<rect
			x="128"
			y="30"
			width="100"
			height="70"
			rx="3"
			fill="color-mix(in srgb, var(--series-5) 22%, var(--surface))"
			stroke="var(--series-5)"
			stroke-width="3"
		/>
		<path class="line c2" d="M140,86 L162,64 L184,72 L212,46" style="stroke-width: 4.5" />
	</g>
	<path class="t guide" d="M120,26 V104" style:opacity={p >= 2 ? 1 : 0} />
</svg>
