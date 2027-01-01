<!--
	Tile illustration, 3 phases: the raw daily line, jagged; a 7-day mean draws a smooth line through it;
	the mean splits into one line per strategy.
-->
<script lang="ts">
	import { ART_H, ART_W, bell, polyline, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);
	const X0 = 14;
	const X1 = 226;
	const mean = (x: number) => 64 * Math.exp(-0.5 * ((x - 120) / 48) ** 2);
	const RAW = polyline(
		range(29).map((i) => {
			const x = X0 + (i * (X1 - X0)) / 28;
			const j = Math.abs(Math.sin(i * 2.3)) * 24 + Math.sin(i * 0.9) * 5;
			return [x, 100 - Math.max(2, mean(x) * 0.8 + j * (0.3 + mean(x) / 90))] as [number, number];
		})
	);
	const LINES = [
		{ c: 1, path: bell(88, 30, 56, X0, X1) },
		{ c: 2, path: bell(124, 28, 40, X0, X1) },
		{ c: 3, path: bell(164, 22, 26, X0, X1) }
	];
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<path class="axis" d="M{X0},8 V100 H232" />
	<path class="line t c1" d={RAW} style:stroke-width="1.8" style:opacity={p >= 1 ? 0.3 : 1} />
	<path
		class="line wire t c4"
		pathLength="1"
		d={bell(120, 48, 64, X0, X1)}
		style:stroke-width="4"
		style:stroke-dashoffset={p >= 1 ? 0 : 1}
		style:opacity={p >= 2 ? 0 : 1}
	/>
	{#each LINES as l (l.c)}
		<path
			class="line wire t c{l.c}"
			pathLength="1"
			d={l.path}
			style:stroke-width="3.5"
			style:stroke-dashoffset={p >= 2 ? 0 : 1}
		/>
	{/each}
</svg>
