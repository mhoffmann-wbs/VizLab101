<!--
	Tile illustration, 5 phases: four steps on a loop (question, chart, what you see, next
	question) appear one after another; the arrows close the loop and the last step opens a new,
	larger turn.
-->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 5);
	const p = $derived(art.phase);
	// four nodes clockwise on a circle (question at the top), arcs between them that leave a gap
	// for each node, and the next turn spiralling outward from the last node
	const [CX, CY, R] = [104, 62, 34];
	const at = (deg: number): [number, number] => {
		const a = (deg * Math.PI) / 180;
		return [CX + R * Math.sin(a), CY - R * Math.cos(a)];
	};
	const NODE = [0, 90, 180, 270].map(at);
	const ARC = [0, 90, 180, 270].map((d) => {
		const [x0, y0] = at(d + 22);
		const [x1, y1] = at(d + 68);
		return `M${x0.toFixed(1)},${y0.toFixed(1)}A${R},${R} 0 0 1 ${x1.toFixed(1)},${y1.toFixed(1)}`;
	});
	const SPIRAL = `M${NODE[3][0] - 2},${NODE[3][1] - 10}A42,48 0 0 1 ${CX + 6},${CY - 50}A60,60 0 0 1 ${CX + 76},${CY + 8}`;
	const NEXT: [number, number] = [CX + 76, CY + 20];
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	{#each ARC as d, k (k)}
		<path
			class="line wire"
			{d}
			pathLength="1"
			style="--c: var(--ink-2)"
			stroke-width="1.5"
			style:stroke-dashoffset={p >= k + 1 ? 0 : 1}
		/>
	{/each}
	<!-- question -->
	<circle class="ink" cx={NODE[0][0]} cy={NODE[0][1]} r="9" />
	<circle class="fill c1" cx={NODE[0][0]} cy={NODE[0][1]} r="3" />
	<!-- chart -->
	<g class="t oc" style:opacity={p >= 1 ? 1 : 0} style:transform={p >= 1 ? 'none' : 'scale(0.3)'}>
		<rect class="ink" x={NODE[1][0] - 12} y={NODE[1][1] - 12} width="24" height="24" rx="4" />
		<rect class="fill c1" x={NODE[1][0] - 7} y={NODE[1][1] + 1} width="4" height="7" />
		<rect class="fill c1" x={NODE[1][0]} y={NODE[1][1] - 5} width="4" height="13" />
	</g>
	<!-- what you see -->
	<g class="t oc" style:opacity={p >= 2 ? 1 : 0} style:transform={p >= 2 ? 'none' : 'scale(0.3)'}>
		<rect class="ink lit" x={NODE[2][0] - 12} y={NODE[2][1] - 12} width="24" height="24" rx="4" />
		<circle class="dot c2" cx={NODE[2][0]} cy={NODE[2][1]} r="4.5" />
	</g>
	<!-- new question -->
	<g class="t oc" style:opacity={p >= 3 ? 1 : 0} style:transform={p >= 3 ? 'none' : 'scale(0.3)'}>
		<circle class="ink" cx={NODE[3][0]} cy={NODE[3][1]} r="9" />
		<circle class="fill c2" cx={NODE[3][0]} cy={NODE[3][1]} r="3" />
	</g>
	<!-- the next turn, wider than the first -->
	<path
		class="line wire c2"
		d={SPIRAL}
		pathLength="1"
		stroke-width="2"
		style:stroke-dashoffset={p >= 4 ? 0 : 1}
	/>
	<g class="t oc" style:opacity={p >= 4 ? 1 : 0} style:transform={p >= 4 ? 'none' : 'scale(0.3)'}>
		<circle class="ink" cx={NEXT[0]} cy={NEXT[1]} r="11" />
		<circle class="fill c2" cx={NEXT[0]} cy={NEXT[1]} r="4" />
	</g>
</svg>
