<!--
	Tile illustration, 4 phases: the season as a line with a spike; a dashed reference line at the
	median day; a shaded span over October; a note with an arrow pointing at the spike.
-->
<script lang="ts">
	import { ART_H, ART_W, BASE, polyline, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 4);
	const p = $derived(art.phase);
	const pts: [number, number][] = range(27).map((i) => [
		16 + i * 8,
		82 - 6 * Math.sin(i * 1.3) - 4 * Math.cos(i * 0.7) - 58 * Math.exp(-(((i - 19) / 1.2) ** 2))
	]);
	const peak = pts[19];
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<rect
		class="t soft c2"
		x="152"
		y="6"
		width="64"
		height={BASE - 6}
		style:opacity={p >= 2 ? 1 : 0}
	/>
	<path class="axis" d="M8,{BASE} H232" />
	<path class="t guide" d="M12,80 H228" style:opacity={p >= 1 ? 1 : 0} />
	<path class="line" d={polyline(pts)} />
	<g class="t" style:opacity={p >= 3 ? 1 : 0}>
		<path class="line c2" d="M140,16 Q156,14 {peak[0] - 4},{peak[1] - 1}" stroke-width="1.8" />
		<rect class="ink lit" x="92" y="8" width="48" height="16" rx="5" />
		<path class="axis" d="M100,16 H132" />
		<circle class="dot c2" cx={peak[0]} cy={peak[1]} r="4" />
	</g>
</svg>
