<!--
	Tile illustration, 3 phases: seven values on a linear axis, bunched at the left; lines carry each value
	down to a log axis; there the dots are evenly spread, and 0 has no place (a cross at the left edge).
-->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);

	const V = [1, 3, 10, 30, 100, 300, 1000];
	const X0 = 24;
	const W = 192;
	const lin = (v: number) => X0 + (W * v) / 1000;
	const log = (v: number) => X0 + (W * Math.log10(v)) / 3;
	const YT = 30;
	const YB = 88;
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<path class="axis" d="M{X0 - 8},{YT + 10} H{X0 + W + 8}" />
	<path class="axis t" d="M{X0 - 8},{YB + 10} H{X0 + W + 8}" style:opacity={p >= 1 ? 1 : 0} />
	{#each V as v (v)}
		<path
			class="guide wire t"
			d="M{lin(v)},{YT}L{log(v)},{YB}"
			pathLength="1"
			style:stroke-dashoffset={p >= 1 ? 0 : 1}
			style:stroke-dasharray="1"
			style:opacity="0.6"
		/>
		<circle class="dot c1" cx={lin(v)} cy={YT} r="5" />
		<circle
			class="dot c2 t oc"
			cx={log(v)}
			cy={YB}
			r="5.5"
			style:transform={p >= 2 ? 'none' : 'scale(0)'}
		/>
	{/each}
	<g class="t oc bad" style:opacity={p >= 2 ? 1 : 0}>
		<path class="line" d="M{X0 - 9},{YB - 6} l-8,12 M{X0 - 17},{YB - 6} l8,12" />
	</g>
</svg>
