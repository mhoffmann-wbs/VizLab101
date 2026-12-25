<!-- Polar bar mark with its own axes: one wedge per category, an equal sector each, the first centred
     at the top and the others clockwise (as matplotlib's polar code, plotly's bar_polar and Altair's
     shifted theta draw it). The radius is linear from the centre. Rings at the ticks carry the value
     labels; a spoke and a label mark the middle of each sector. -->
<script lang="ts">
	import { arc } from 'd3';
	import { scaleLinear } from 'd3';

	let {
		categories,
		data,
		domain,
		innerWidth,
		innerHeight,
		ticks,
		color = 'var(--series-1)'
	}: {
		/** The categories in order round the circle, clockwise from the top. */
		categories: string[];
		data: { key: string; value: number }[];
		/** The radius' value range, [0, max]. */
		domain: [number, number];
		innerWidth: number;
		innerHeight: number;
		/** Ring positions (values); default: about four nice ones. */
		ticks?: number[];
		color?: string;
	} = $props();

	/** Room outside the circle for the category labels. */
	const LABEL_GAP = 22;
	const radius = $derived(Math.max(0, Math.min(innerWidth, innerHeight) / 2 - LABEL_GAP));
	const r = $derived(scaleLinear().domain(domain).range([0, radius]));
	const rings = $derived((ticks ?? r.ticks(4)).filter((t) => t > domain[0] && t <= domain[1]));
	const sector = $derived((2 * Math.PI) / Math.max(1, categories.length));
	/** The middle of category i's sector, radians clockwise from the top. */
	const mid = (i: number) => i * sector;
	/** A point at angle a (clockwise from the top) and distance d from the centre. */
	const at = (a: number, d: number) => [d * Math.sin(a), -d * Math.cos(a)];
	const wedge = $derived((i: number, v: number) =>
		arc()({
			innerRadius: 0,
			outerRadius: r(v),
			startAngle: mid(i) - sector / 2,
			endAngle: mid(i) + sector / 2
		})
	);
	const anchor = (a: number) => {
		const s = Math.sin(a);
		return Math.abs(s) < 0.2 ? 'middle' : s > 0 ? 'start' : 'end';
	};
</script>

<g class="polar" transform="translate({innerWidth / 2},{innerHeight / 2})">
	{#each rings as t (t)}
		<circle r={r(t)} class="grid" />
	{/each}
	{#each categories as c, i (c)}
		{@const [x, y] = at(mid(i), radius)}
		<line x1={0} y1={0} x2={x} y2={y} class="grid" />
	{/each}
	<circle r={radius} class="frame" />
	{#each data as d (d.key)}
		{@const i = categories.indexOf(d.key)}
		<path d={wedge(i, d.value)} fill={color} class="wedge" />
	{/each}
	{#each categories as c, i (c)}
		{@const [x, y] = at(mid(i), radius + 8)}
		<text {x} {y} dy="0.32em" text-anchor={anchor(mid(i))} class="cat">{c}</text>
	{/each}
	<!-- the ring values along the first spoke's right-hand side, half a sector on -->
	{#each rings as t (t)}
		{@const [x, y] = at(sector / 2, r(t))}
		<text {x} {y} dx="3" dy="-2" class="tick">{t}</text>
	{/each}
</g>

<style>
	.grid {
		fill: none;
		stroke: var(--grid);
	}
	.frame {
		fill: none;
		stroke: var(--border);
	}
	.wedge {
		stroke: var(--surface);
		stroke-width: 1;
		fill-opacity: 0.9;
	}
	.cat {
		fill: var(--ink-2);
		font-size: 12px;
	}
	.tick {
		fill: var(--muted);
		font-size: 11px;
		font-variant-numeric: tabular-nums;
		paint-order: stroke;
		stroke: var(--surface);
		stroke-width: 3px;
	}
</style>
