<!--
	Tile illustration, 4 phases: a small table of three columns; two columns map to x and y (points);
	the third column maps to colour; the mark is swapped from points to bars, the mapping stays.
-->
<script lang="ts">
	import { ART_H, ART_W, BASE, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 4);
	const p = $derived(art.phase);

	// rows of the table: x, y (0..1) and a group 0..2
	const ROWS: [number, number, number][] = [
		[0.1, 0.3, 0],
		[0.35, 0.55, 1],
		[0.6, 0.45, 2],
		[0.85, 0.85, 1]
	];
	const COLC = ['c1', 'c3', 'c2'];
	const CW = 22;
	const RH = 16;
	const px = (x: number) => 140 + x * 80;
	const py = (y: number) => BASE - 6 - y * 70;
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	{#each range(3) as c (c)}
		<rect class="fill {COLC[c]}" x={12 + c * (CW + 3)} y="16" width={CW} height="10" rx="3" />
		{#each range(ROWS.length) as r (r)}
			<rect
				class="cell {COLC[c]} t"
				x={12 + c * (CW + 3)}
				y={30 + r * (RH + 2)}
				width={CW}
				height={RH}
				rx="3"
				style:opacity={c === 2 && p < 2 ? 0.35 : 1}
			/>
		{/each}
	{/each}
	<path class="axis" d="M128,{BASE} H228 M128,{BASE} V14" />
	{#each ROWS as [x, y, g], r (r)}
		<rect
			class="t fill"
			x={px(x) - 7}
			y={py(y)}
			width="14"
			height={BASE - py(y)}
			rx="2"
			style:--c={p >= 2 ? `var(--series-${[1, 3, 2][g]})` : 'var(--series-1)'}
			style:transform-origin="50% 100%"
			style:transform={p >= 3 ? 'none' : 'scaleY(0)'}
		/>
		<circle
			class="t dot oc"
			cx={px(x)}
			cy={py(y)}
			r="6"
			style:--c={p >= 2 ? `var(--series-${[1, 3, 2][g]})` : 'var(--series-1)'}
			style:transform={p >= 1 && p < 3 ? 'none' : 'scale(0)'}
		/>
	{/each}
</svg>
