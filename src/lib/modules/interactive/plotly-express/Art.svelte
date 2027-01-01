<!--
	Tile illustration, 4 phases: one grey cloud of captures; px colours it into three traces; the
	legend appears; a click on one legend entry isolates that trace and the others dim.
-->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 4);
	const p = $derived(art.phase);
	// [x, y, trace]
	const PTS: [number, number, number][] = [
		[24, 90, 0],
		[34, 82, 0],
		[42, 92, 0],
		[50, 78, 0],
		[58, 86, 0],
		[48, 64, 1],
		[60, 70, 1],
		[72, 56, 1],
		[80, 66, 1],
		[92, 50, 1],
		[84, 40, 1],
		[104, 44, 2],
		[112, 30, 2],
		[122, 38, 2],
		[132, 22, 2],
		[120, 16, 2],
		[100, 28, 2]
	];
	const TRACES = [1, 3, 4];
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<path class="axis" d="M14,104 H148 M14,104 V10" />
	{#each PTS as [x, y, k] (x + ':' + y)}
		<circle
			class="dot t"
			class:c1={k === 0}
			class:c3={k === 1}
			class:c4={k === 2}
			cx={x}
			cy={y}
			r="4.5"
			style:fill={p >= 1 ? undefined : 'var(--axis)'}
			style:opacity={p >= 3 && k !== 1 ? 0.12 : 1}
		/>
	{/each}
	{#each TRACES as c, k (c)}
		<g
			class="t"
			class:c1={k === 0}
			class:c3={k === 1}
			class:c4={k === 2}
			style:opacity={p >= 2 ? (p >= 3 && k !== 1 ? 0.3 : 1) : 0}
			style:transform={p >= 2 ? 'none' : 'translateX(-10px)'}
		>
			<circle class="fill" cx="172" cy={34 + k * 22} r="6" />
			<rect class="soft" x="184" y={30 + k * 22} width="34" height="8" rx="4" />
		</g>
	{/each}
	<rect
		class="ghost c2 t oc"
		x="164"
		y="44"
		width="62"
		height="20"
		rx="5"
		style:opacity={p >= 3 ? 1 : 0}
	/>
</svg>
