<!--
	Tile illustration, 3 phases: a bar chart of captures per day above a scatter of grey birds; a
	brush frames a few bars; the birds of those days light up in the scatter below.
-->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);
	const BARS = [10, 14, 12, 20, 26, 18, 13, 9, 15, 11, 8, 12];
	const BX = (i: number) => 28 + i * 15;
	// scatter points: [x, y, bar index they belong to]
	const PTS: [number, number, number][] = [
		[36, 88, 0],
		[52, 80, 1],
		[70, 92, 2],
		[82, 70, 3],
		[96, 76, 3],
		[104, 62, 4],
		[118, 68, 4],
		[126, 58, 5],
		[150, 86, 7],
		[164, 78, 8],
		[178, 90, 9],
		[194, 82, 10],
		[204, 72, 11]
	];
	const IN = (b: number) => b >= 3 && b <= 5;
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	{#each BARS as h, i (i)}
		<rect
			class="fill c1 t"
			x={BX(i)}
			y={40 - h}
			width="11"
			height={h}
			rx="2"
			style:opacity={p >= 1 && !IN(i) ? 0.4 : 1}
		/>
	{/each}
	<path class="axis" d="M22,40 H212" />
	<rect
		class="ghost c2 t oc"
		x={BX(3) - 3}
		y="8"
		width="50"
		height="36"
		rx="3"
		style:opacity={p >= 1 ? 1 : 0}
		style:transform={p >= 1 ? 'none' : 'scaleX(0.2)'}
	/>
	{#each PTS as [x, y, b] (x)}
		<circle
			class="dot t"
			class:c2={p >= 2 && IN(b)}
			cx={x}
			cy={y}
			r="4"
			style:opacity={p >= 2 && !IN(b) ? 0.3 : 1}
			style:fill={p >= 2 ? undefined : 'var(--axis)'}
		/>
	{/each}
	<path class="axis" d="M22,104 H212 M22,104 V52" />
</svg>
