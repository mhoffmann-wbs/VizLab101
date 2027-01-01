<!--
	Tile illustration, 4 phases: a smooth histogram in wide bins; the same wings in 1 mm bins are a
	comb; the tall teeth sit on 0 and 5 (orange); the median slides from 73 to 70.
-->
<script lang="ts">
	import { ART_H, ART_W, BASE, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 4);
	const p = $derived(art.phase);
	const N = 30;
	const W = 6;
	const X0 = 24;
	const env = (i: number) => Math.exp(-0.5 * ((i - 14) / 6) ** 2);
	const tooth = (i: number) => i % 5 === 0;
	const h = (i: number) => (tooth(i) ? 5 + 72 * env(i) : 3);
	// wide bins of 5 narrow ones
	const wide = range(N / 5).map((k) => 0.2 * range(5).reduce((a, j) => a + h(k * 5 + j), 0) + 6);
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	{#each wide as hh, k (k)}
		<rect
			class="t soft c1"
			x={X0 + k * 5 * W + 1}
			y={BASE - hh}
			width={5 * W - 2}
			height={hh}
			rx="2"
			style:opacity={p === 0 ? 1 : 0}
		/>
	{/each}
	{#each range(N) as i (i)}
		<rect
			class="t fill otop"
			class:c1={p < 2 || !tooth(i)}
			class:c2={p >= 2 && tooth(i)}
			x={X0 + i * W + 1}
			y={BASE - h(i)}
			width={W - 2}
			height={h(i)}
			rx="1.5"
			style:transform-origin="50% 100%"
			style:opacity={p >= 1 ? 1 : 0}
			style:transform={p >= 1 ? 'none' : 'scaleY(0.1)'}
		/>
	{/each}
	<path class="axis" d="M16,100 H224" />
	<g
		class="t"
		style:opacity={p >= 3 ? 1 : 0}
		style:transform={p >= 3 ? 'none' : 'translateX(18px)'}
	>
		<path class="guide" d="M100,8 V100" />
	</g>
	<path class="guide" d="M118,8 V100" style:opacity={p >= 3 ? 0.35 : 0} />
</svg>
