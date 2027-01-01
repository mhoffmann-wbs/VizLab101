<!--
	Tile illustration, 4 phases: points on a plot; colour splits them by sex; one line layer is added
	(it takes the males' colour); colour moved up to the Plot, so the line splits too.
-->
<script lang="ts">
	import { ART_H, ART_W, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 4);
	const p = $derived(art.phase);
	// [x, y offset from its group line, group 0 or 1]
	const NOISE = [5, -6, 3, -2, 7, -4, 2, -7, 4, -1];
	const pts = range(20).map((i) => {
		const g = i % 2;
		const x = 22 + i * 10;
		const base = g ? 78 - (x - 22) * 0.32 : 92 - (x - 22) * 0.3;
		return { x, y: base + NOISE[(i * 3) % 10], g };
	});
	const A = 'M22,76 C80,62 140,50 200,30';
	const MID = 'M22,83 C80,71 140,58 200,41';
	const B = 'M22,90 C80,80 140,66 200,52';
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<path class="axis" d="M14,100 H226 M14,100 V10" />
	{#each pts as d, i (i)}
		<circle
			class="t dot"
			class:c1={p >= 1 && d.g === 0}
			class:c2={p >= 1 && d.g === 1}
			style:--c={p === 0 ? 'var(--axis)' : undefined}
			cx={d.x}
			cy={d.y}
			r="4"
		/>
	{/each}
	<path
		class="t line c1 wire"
		pathLength="1"
		d={MID}
		style:stroke-dashoffset={p >= 2 ? 0 : 1}
		style:opacity={p >= 3 ? 0 : 1}
	/>
	<path class="t line c1 wire" pathLength="1" d={A} style:stroke-dashoffset={p >= 3 ? 0 : 1} />
	<path class="t line c2 wire" pathLength="1" d={B} style:stroke-dashoffset={p >= 3 ? 0 : 1} />
</svg>
