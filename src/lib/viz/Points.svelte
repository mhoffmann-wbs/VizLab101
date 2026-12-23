<script lang="ts" module>
	export type Shape = 'circle' | 'square' | 'triangle' | 'diamond' | 'cross';

	export interface PointDatum {
		x: number | string;
		y: number | string;
		/** Fill colour; default the mark's `color`. */
		color?: string;
		/** A second, non-colour signal for groups (colour must never be the only one). */
		shape?: Shape;
		/** Radius in px (size encoding); default the mark's `r`. */
		r?: number;
	}
</script>

<script lang="ts">
	import {
		symbol,
		symbolCircle,
		symbolCross,
		symbolDiamond,
		symbolSquare,
		symbolTriangle
	} from 'd3';
	import { pos, type PositionScale } from './scales.ts';

	// Point mark (scatter, strip, dot plot): one symbol per datum, on continuous or band scales.
	let {
		data,
		xScale,
		yScale,
		color = 'var(--series-1)',
		r = 3.5,
		opacity = 1,
		hollow = false
	}: {
		data: PointDatum[];
		xScale: PositionScale;
		yScale: PositionScale;
		color?: string;
		r?: number;
		/** Fill opacity; lower it against overplotting. */
		opacity?: number;
		/** Outline only (matplotlib's `facecolors='none'`). */
		hollow?: boolean;
	} = $props();

	const TYPES = {
		circle: symbolCircle,
		square: symbolSquare,
		triangle: symbolTriangle,
		diamond: symbolDiamond,
		cross: symbolCross
	};
	/** Path for a symbol whose area matches a circle of radius `radius`. */
	const path = (shape: Shape, radius: number) =>
		symbol(TYPES[shape], Math.PI * radius * radius)() ?? '';
</script>

<g class="points">
	{#each data as d, i (i)}
		{@const cx = pos(xScale, d.x)}
		{@const cy = pos(yScale, d.y)}
		{@const c = d.color ?? color}
		{#if d.shape && d.shape !== 'circle'}
			<path
				d={path(d.shape, d.r ?? r)}
				transform="translate({cx},{cy})"
				fill={hollow ? 'none' : c}
				fill-opacity={opacity}
				stroke={c}
				stroke-width={hollow ? 1.5 : 0}
			/>
		{:else}
			<circle
				{cx}
				{cy}
				r={d.r ?? r}
				fill={hollow ? 'none' : c}
				fill-opacity={opacity}
				stroke={c}
				stroke-width={hollow ? 1.5 : 0}
			/>
		{/if}
	{/each}
</g>
