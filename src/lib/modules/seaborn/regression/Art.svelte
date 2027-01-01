<!--
	Tile illustration, 4 phases: a wide scatter of points; the fitted line; the narrow confidence band
	around it; the few points that lie inside the band (green) against the many outside.
-->
<script lang="ts">
	import { ART_H, ART_W, polyline, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 4);
	const p = $derived(art.phase);
	const NOISE = [
		0.9, -0.7, 0.3, -1, 0.6, 0.15, -0.5, 0.95, -0.25, 0.7, -0.85, 0.4, -0.1, 0.8, -0.6, 0.55, -0.9,
		0.2, -0.4, 0.75
	];
	const line = (x: number) => 86 - (x - 20) * 0.3;
	const half = (x: number) => 3 + 6 * ((x - 120) / 100) ** 2;
	const pts = range(20).map((i) => {
		const x = 22 + i * 10.2;
		const y = line(x) + NOISE[i] * 22;
		return { x, y, inside: Math.abs(y - line(x)) < half(x) };
	});
	const xs = range(26).map((i) => 20 + i * 8);
	const band =
		polyline(xs.map((x) => [x, line(x) - half(x)] as [number, number])) +
		'L' +
		polyline(xs.map((x) => [x, line(x) + half(x)] as [number, number]).reverse()).slice(1) +
		'Z';
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<path class="axis" d="M14,104 H226 M14,104 V8" />
	<path class="t soft c1" d={band} style:opacity={p >= 2 ? 1 : 0} />
	{#each pts as d, i (i)}
		<circle
			class="t dot"
			class:c3={p >= 3 && d.inside}
			cx={d.x}
			cy={d.y}
			r="3.6"
			style:opacity={p >= 3 && !d.inside ? 0.3 : 1}
			style:--c={p >= 3 && d.inside ? undefined : 'var(--ink-2)'}
		/>
	{/each}
	<path
		class="line c1 wire t"
		pathLength="1"
		d="M20,{line(20)} L220,{line(220)}"
		style:stroke-dashoffset={p >= 1 ? 0 : 1}
	/>
</svg>
