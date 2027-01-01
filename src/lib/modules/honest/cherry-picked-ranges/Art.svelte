<!--
	Tile illustration, 4 phases: a season line; a window on the rising stretch with a straight line between
	its ends (up!); a window on the falling stretch (down!); both windows outlined on the whole season.
-->
<script lang="ts">
	import { ART_H, ART_W, BASE, polyline, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 4);
	const p = $derived(art.phase);
	const y = (x: number) =>
		88 -
		52 * Math.exp(-(((x - 110) / 42) ** 2)) -
		18 * Math.exp(-(((x - 195) / 16) ** 2)) +
		3 * Math.sin(x / 5);
	const season = polyline(range(55).map((i): [number, number] => [12 + i * 4, y(12 + i * 4)]));
	const A = [34, 78];
	const B = [132, 176];
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<rect
		class="t soft c3"
		x={A[0]}
		y="8"
		width={A[1] - A[0]}
		height={BASE - 8}
		style:opacity={p === 1 ? 1 : p === 3 ? 0.6 : 0}
	/>
	<rect
		class="t soft bad"
		x={B[0]}
		y="8"
		width={B[1] - B[0]}
		height={BASE - 8}
		style:opacity={p === 2 ? 1 : p === 3 ? 0.6 : 0}
	/>
	<g class="t" style:opacity={p === 1 ? 1 : 0}>
		<path class="line c3" d="M{A[0]},{y(A[0])} L{A[1]},{y(A[1])}" stroke-width="2" />
		<circle class="dot c3" cx={A[0]} cy={y(A[0])} r="4" />
		<circle class="dot c3" cx={A[1]} cy={y(A[1])} r="4" />
	</g>
	<g class="t" style:opacity={p === 2 ? 1 : 0}>
		<path class="line bad" d="M{B[0]},{y(B[0])} L{B[1]},{y(B[1])}" stroke-width="2" />
		<circle class="dot bad" cx={B[0]} cy={y(B[0])} r="4" />
		<circle class="dot bad" cx={B[1]} cy={y(B[1])} r="4" />
	</g>
	<path class="t line" d={season} style:opacity={p >= 1 && p < 3 ? 0.45 : 1} />
	<path class="axis" d="M8,{BASE} H232" />
</svg>
