<!--
	Tile illustration, 3 phases: whitethroat wings as a strip of dots; the dots drop into stacks, a
	histogram made of the birds themselves; a density curve draws over the stacks.
-->
<script lang="ts">
	import { ART_H, ART_W, bell } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);
	const COUNTS = [1, 3, 5, 6, 4, 2, 1];
	const DOTS = COUNTS.flatMap((n, b) =>
		Array.from({ length: n }, (_, l) => {
			const cx = 36 + b * 24 + 12;
			const cy = 100 - 6 - l * 11;
			const sx = cx + (((l * 7 + b * 3) % 5) - 2) * 4;
			const sy = 20 + ((l + b) % 3) * 9;
			return { cx, cy, dx: sx - cx, dy: sy - cy };
		})
	);
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<path class="axis" d="M20,100 H224" />
	{#each DOTS as d, i (i)}
		<circle
			class="dot t c1"
			cx={d.cx}
			cy={d.cy}
			r="5"
			style:transform={p >= 1 ? 'none' : `translate(${d.dx}px, ${d.dy}px)`}
			style:opacity={p >= 2 ? 0.4 : 1}
		/>
	{/each}
	<path
		class="line wire t c2"
		pathLength="1"
		d={bell(120, 36, 70, 24, 216)}
		style:stroke-width="3.5"
		style:stroke-dashoffset={p >= 2 ? 0 : 1}
	/>
</svg>
