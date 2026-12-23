<script lang="ts" module>
	export interface LabelDatum {
		x: number | string;
		y: number | string;
		text: string;
		/** Offset in px. */
		dx?: number;
		dy?: number;
		anchor?: 'start' | 'middle' | 'end';
		/** Text colour; use an `-ink` or `--ink` token so it stays readable. */
		color?: string;
		bold?: boolean;
	}
</script>

<script lang="ts">
	import { pos, type PositionScale } from './scales.ts';

	// Text mark: annotations, direct labels, value labels on bars.
	let {
		data,
		xScale,
		yScale,
		size = 12
	}: {
		data: LabelDatum[];
		xScale: PositionScale;
		yScale: PositionScale;
		size?: number;
	} = $props();
</script>

<g class="labels">
	{#each data as d, i (i)}
		<text
			x={pos(xScale, d.x) + (d.dx ?? 0)}
			y={pos(yScale, d.y) + (d.dy ?? 0)}
			dy="0.32em"
			text-anchor={d.anchor ?? 'start'}
			fill={d.color ?? 'var(--ink-2)'}
			font-size={size}
			font-weight={d.bold ? 600 : undefined}
		>
			{d.text}
		</text>
	{/each}
</g>
