<!--
	Tile illustration, 5 phases: default grouped bars with a grid; the young birds as a share of all
	(adult bars gone); the grid and frame removed; a reference line and the autumn highlighted; a title bar.
-->
<script lang="ts">
	import { ART_H, ART_W, BASE, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 5);
	const p = $derived(art.phase);
	const COUNT = [0.2, 0.35, 0.7, 0.85, 0.5];
	const ADULT = [0.6, 0.7, 0.4, 0.2, 0.15];
	const SHARE = [0.3, 0.45, 0.8, 0.85, 0.8];
	const x = (i: number) => 30 + i * 40;
	const H = 66;
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	{#each [34, 56, 78] as y (y)}
		<path class="t guide" d="M20,{y} H228" style:opacity={p < 2 ? 0.45 : 0} />
	{/each}
	{#each range(5) as i (i)}
		<rect
			class="t fill"
			style:--c="var(--series-2)"
			x={x(i) + 16}
			y={BASE - H}
			width="14"
			height={H}
			rx="2"
			style:transform-origin="50% 100%"
			style:transform="scaleY({ADULT[i]})"
			style:opacity={p >= 1 ? 0 : 1}
		/>
		<rect
			class="t fill"
			x={x(i)}
			y={BASE - H}
			width="14"
			height={H}
			rx="2"
			style:--c={p >= 3 && i < 2 ? 'var(--axis)' : p >= 3 ? 'var(--series-2)' : 'var(--series-1)'}
			style:transform-origin="50% 100%"
			style:transform="translate({p >= 1 ? 8 : 0}px, 0px) scaleY({p >= 1 ? SHARE[i] : COUNT[i]})"
		/>
	{/each}
	<rect class="t axis" x="20" y="28" width="208" height={BASE - 28} style:opacity={p < 2 ? 1 : 0} />
	<path class="axis" d="M20,{BASE} H228" />
	<path class="t guide" d="M20,{BASE - H * 0.5} H228" style:opacity={p >= 3 ? 1 : 0} />
	<rect
		class="t fill"
		style="--c: var(--ink)"
		x="20"
		y="8"
		width="120"
		height="8"
		rx="4"
		style:opacity={p >= 4 ? 1 : 0}
	/>
	<rect
		class="t fill"
		style="--c: var(--axis)"
		x="20"
		y="19"
		width="70"
		height="5"
		rx="2.5"
		style:opacity={p >= 4 ? 1 : 0}
	/>
</svg>
