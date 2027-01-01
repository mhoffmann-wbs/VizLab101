<!--
	Tile illustration, 3 phases: eighteen goldcrests as loose dots; the dots fall into six bins and stack;
	the stacks turn into bars of counts, the table now has six rows.
-->
<script lang="ts">
	import { ART_H, ART_W, BASE, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);

	const COUNTS = [1, 3, 5, 4, 3, 2];
	const BW = 32;
	const X0 = 24;
	const R = 6;
	const STEP = 13;
	// each dot: its bin, its place in the stack, and a loose start position (hand-written offsets)
	const JX = [-9, 6, -13, 10, 3, -6, 12, -10, 8, -2, 11, -12, 4, -8, 9, -4, 13, -11];
	const JY = [
		-28, -44, -20, -52, -36, -14, -48, -30, -22, -56, -40, -18, -50, -34, -26, -46, -16, -38
	];
	const dots = COUNTS.flatMap((n, b) => range(n).map((k) => ({ b, k }))).map((d, i) => ({
		...d,
		x: X0 + d.b * BW + BW / 2,
		y: BASE - R - 2 - d.k * STEP,
		jx: JX[i],
		jy: JY[i]
	}));
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<path class="axis" d="M{X0 - 6},{BASE} H{X0 + 6 * BW + 6}" />
	{#each COUNTS as n, b (b)}
		<rect
			class="t fill c1"
			x={X0 + b * BW + 3}
			y={BASE - n * STEP - 2}
			width={BW - 6}
			height={n * STEP + 2}
			rx="3"
			style:transform-origin="50% 100%"
			style:transform={p >= 2 ? 'none' : 'scaleY(0)'}
			style:opacity="0.85"
		/>
	{/each}
	{#each dots as d, i (i)}
		<circle
			class="t dot c2"
			cx={d.x}
			cy={d.y}
			r={R}
			style:transform={p >= 1 ? 'none' : `translate(${d.jx * 1.6}px, ${d.jy}px)`}
			style:opacity={p >= 2 ? 0 : 1}
		/>
	{/each}
</svg>
