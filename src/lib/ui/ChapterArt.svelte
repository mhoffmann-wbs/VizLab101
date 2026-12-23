<!--
	Decorative illustration for a chapter tile on the start page (vocabulary in art.css). For now every
	chapter shows the same small story in its own colour: axes, then bars growing one by one, then a
	trend line drawn over them (ArtPhases: plays while the tile is hovered or focused; at rest it shows
	the finished picture). Per-chapter stories come in Phase 8 (PLAN.md).
-->
<script lang="ts">
	import { ART_H, ART_W, BASE, polyline } from './art.ts';
	import { ArtPhases } from './artPhases.svelte.ts';
	import { chapters } from '#lib/modules/chapters.ts';

	let { chapter }: { chapter: string } = $props();

	const n = $derived(chapters.find((c) => c.id === chapter)?.number ?? 0);
	const BARS = [34, 52, 44, 70, 62];
	const X0 = 62;
	const STEP = 26;
	// Phase 0: empty axes; 1 … 5: one more bar each; 6: the trend line.
	const art = new ArtPhases(() => BARS.length + 2);
	const p = $derived(art.phase);
	const trend = polyline(BARS.map((h, i) => [X0 + i * STEP + 9, BASE - h - 8]));
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<!-- art.css colours descendants of .art: the chapter colour goes on a group, not the svg. -->
	<g class="c{(n % 8) + 1}">
		<path class="axis" d="M52,14V{BASE}H200" />
		{#each BARS as h, i (i)}
			<rect
				class="soft t otop"
				x={X0 + i * STEP}
				y={BASE - h}
				width="18"
				height={h}
				style:transform={p > i ? 'none' : 'scaleY(0)'}
				style:transform-origin="50% 100%"
			/>
		{/each}
		<path
			class="line t"
			d={trend}
			pathLength="1"
			stroke-dasharray="1"
			style:stroke-dashoffset={p > BARS.length ? 0 : 1}
		/>
	</g>
</svg>
