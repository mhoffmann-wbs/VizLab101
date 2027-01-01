<!--
	Tile illustration, 4 phases: three migration lines in blue, orange and green; as a protanope sees them
	orange and green collapse into one olive; end tags and a dashed line tell them apart; a colour-blind-safe
	palette keeps them apart for good.
-->
<script lang="ts">
	import { ART_H, ART_W, polyline, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 4);
	const p = $derived(art.phase);

	const X = (i: number) => 16 + i * 18;
	const YS = [
		[84, 78, 66, 52, 40, 34, 36, 44, 58, 70, 76],
		[30, 36, 46, 56, 62, 60, 52, 44, 36, 30, 26],
		[92, 90, 86, 84, 80, 76, 74, 70, 66, 62, 58]
	];
	const paths = YS.map((ys) => polyline(ys.map((y, i) => [X(i), y])));
	const olive = 'color-mix(in srgb, var(--series-2) 50%, var(--series-3))';
	// normal vision, collapse, collapse, safe palette
	const colour = (k: number) =>
		k === 2
			? 'var(--series-1)'
			: k === 0
				? p === 0
					? 'var(--series-2)'
					: p < 3
						? olive
						: 'var(--series-7)'
				: p === 0
					? 'var(--series-3)'
					: p < 3
						? olive
						: 'var(--series-4)';
	const TAGS = [
		[X(10) + 6, 76, 16],
		[X(10) + 6, 26, 10],
		[X(10) + 6, 58, 22]
	];
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<path class="axis" d="M10,100 H206 M10,100 V10" />
	{#each range(3) as k (k)}
		<path
			class="line t"
			d={paths[k]}
			style:--c={colour(k)}
			style:stroke-dasharray={k === 1 && p >= 2 ? '6 4' : 'none'}
		/>
		<rect
			class="fill t"
			x={TAGS[k][0]}
			y={TAGS[k][1] - 3}
			width={TAGS[k][2]}
			height="6"
			rx="3"
			style:--c={colour(k)}
			style:opacity={p >= 2 ? 1 : 0}
		/>
	{/each}
</svg>
