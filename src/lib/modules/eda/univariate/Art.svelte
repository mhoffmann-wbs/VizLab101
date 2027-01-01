<!--
	Tile illustration, 3 phases: a grey histogram with two humps; it splits into one narrow curve
	per species; each species leaves a band of ticks on the axis.
-->
<script lang="ts">
	import { ART_H, ART_W, BASE, bell } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);
	const BARS = Array.from({ length: 24 }, (_, i) => {
		const x = 20 + i * 8.5;
		const v =
			62 * Math.exp(-0.5 * ((x - 84) / 16) ** 2) + 50 * Math.exp(-0.5 * ((x - 150) / 17) ** 2);
		return [x, v + 2] as const;
	});
	const TICKS_A = [72, 78, 82, 86, 90, 96];
	const TICKS_B = [138, 144, 149, 153, 158, 164];
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	{#each BARS as [x, v] (x)}
		<rect
			class="t fill"
			{x}
			y={BASE - v}
			width="7"
			height={v}
			rx="1.5"
			style="--c: var(--axis)"
			style:opacity={p === 0 ? 0.8 : 0.15}
		/>
	{/each}
	<path
		class="t soft c1"
		d={bell(84, 13, 64, 40, 128, { closed: true })}
		style:opacity={p >= 1 ? 1 : 0}
	/>
	<path class="t line c1" d={bell(84, 13, 64, 40, 128)} style:opacity={p >= 1 ? 1 : 0} />
	<path
		class="t soft c2"
		d={bell(150, 14, 52, 100, 200, { closed: true })}
		style:opacity={p >= 1 ? 1 : 0}
	/>
	<path class="t line c2" d={bell(150, 14, 52, 100, 200)} style:opacity={p >= 1 ? 1 : 0} />
	<path class="axis" d="M14,100 H226" />
	{#each TICKS_A as x (x)}
		<rect
			class="t fill c1"
			x={x - 1}
			y="104"
			width="2.5"
			height="9"
			rx="1"
			style:opacity={p >= 2 ? 1 : 0}
		/>
	{/each}
	{#each TICKS_B as x (x)}
		<rect
			class="t fill c2"
			x={x - 1}
			y="104"
			width="2.5"
			height="9"
			rx="1"
			style:opacity={p >= 2 ? 1 : 0}
		/>
	{/each}
</svg>
