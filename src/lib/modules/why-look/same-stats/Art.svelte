<!--
	Tile illustration, 3 phases: four nets share one set of summary numbers (three identical bars each);
	their points sit in the same cloud; the points move to their real shapes: a line, a curve, a line
	with one stray point, a column with one stray point.
-->
<script lang="ts">
	import { ART_H, ART_W, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);
	const PX = (k: number) => 12 + k * 57;
	// one shared cloud, then each panel's own shape (panel-local coordinates, y down)
	const CLOUD: [number, number][] = [
		[12, 36],
		[18, 28],
		[24, 32],
		[30, 22],
		[36, 26],
		[26, 14]
	];
	const SHAPES: [number, number][][] = [
		[
			[6, 38],
			[14, 32],
			[20, 30],
			[28, 22],
			[34, 20],
			[42, 10]
		],
		[
			[4, 40],
			[12, 22],
			[20, 12],
			[28, 10],
			[36, 16],
			[44, 30]
		],
		[
			[6, 36],
			[14, 32],
			[22, 28],
			[30, 24],
			[38, 20],
			[42, 2]
		],
		[
			[10, 40],
			[10, 32],
			[10, 24],
			[10, 16],
			[10, 8],
			[42, 6]
		]
	];
	const OY = 54;
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	{#each range(4) as k (k)}
		<g class="t c{k + 1}" style:opacity={p >= 1 ? 1 : 0}>
			<path class="axis" d="M{PX(k)},{OY - 2} V{OY + 46} H{PX(k) + 48}" />
			{#each SHAPES[k] as [x, y], i (i)}
				<circle
					class="dot t"
					cx={PX(k) + x}
					cy={OY + y}
					r="3.6"
					style:transform={p >= 2
						? 'none'
						: `translate(${CLOUD[i][0] - x}px, ${CLOUD[i][1] - y}px)`}
				/>
			{/each}
		</g>
		<g class="c4">
			{#each range(3) as r (r)}
				<rect class="fill t ox" x={PX(k)} y={8 + r * 10} width="46" height="5" rx="2" />
			{/each}
		</g>
	{/each}
</svg>
