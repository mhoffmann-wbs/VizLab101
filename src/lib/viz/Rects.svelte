<script lang="ts" module>
	export interface RectDatum {
		/** On a band scale: the category (the rect fills its band). On a continuous one: the start. */
		x0: number | string;
		x1?: number;
		y0: number | string;
		y1?: number;
		fill: string;
		opacity?: number;
	}
</script>

<script lang="ts">
	import { span, type PositionScale } from './scales.ts';

	// Rect mark: heatmap cells (band × band), 2D histogram bins (continuous × continuous) or shaded ranges.
	let {
		data,
		xScale,
		yScale,
		gap = 0
	}: {
		data: RectDatum[];
		xScale: PositionScale;
		yScale: PositionScale;
		/** Space between neighbouring cells in px. */
		gap?: number;
	} = $props();
</script>

<g class="rects">
	{#each data as d, i (i)}
		{@const [xa, xb] = span(xScale, d.x0, d.x1)}
		{@const [ya, yb] = span(yScale, d.y0, d.y1)}
		<rect
			x={xa + gap / 2}
			y={ya + gap / 2}
			width={Math.max(0, xb - xa - gap)}
			height={Math.max(0, yb - ya - gap)}
			fill={d.fill}
			fill-opacity={d.opacity ?? 1}
		/>
	{/each}
</g>
