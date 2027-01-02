<!-- Draws a rendered ChartSpec with the lib/viz primitives: one Chart per facet panel on shared axes (or
     each on its own y axis, `resolve`), a legend (colour + shape, so colour is never the only signal) or a
     colour bar above. -->
<script lang="ts">
	import { scaleLinear, scaleLog, scaleUtc } from 'd3';
	import type { Lang } from '#lib/i18n/index.ts';
	import AxisBand from '#lib/viz/AxisBand.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Bars from '#lib/viz/Bars.svelte';
	import BoxPlot from '#lib/viz/BoxPlot.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Line from '#lib/viz/Line.svelte';
	import Points, { type Shape } from '#lib/viz/Points.svelte';
	import PolarBars from '#lib/viz/PolarBars.svelte';
	import Labels from '#lib/viz/Labels.svelte';
	import Rects from '#lib/viz/Rects.svelte';
	import { textColor } from '#lib/viz/contrast.ts';
	import { VIRIDIS, sampleColormap } from '#lib/viz/palettes.ts';
	import { band, categorical, type BandScale } from '#lib/viz/scales.ts';
	import type { ContinuousScale } from '#lib/viz/scales.ts';
	import { describe } from './describe.ts';
	import { SHAPES, layersOf } from './spec.ts';
	import { cellColor, type AxisLayout, type Rendered } from './render.ts';

	let {
		rendered,
		lang,
		height = 300
	}: { rendered: Rendered; lang: Lang; height?: number } = $props();

	const r = $derived(rendered);
	const entries = $derived(r.legend?.entries ?? []);
	// A palette the spec states (content, e.g. one the lesson teaches); otherwise the theme's series colours.
	const colorOf = $derived.by(() => {
		const colors = r.legend?.colors;
		if (!colors) return categorical(entries);
		return (g: string) => colors[Math.max(0, entries.indexOf(g))];
	});
	const shapeOf = (g: string | undefined): Shape =>
		SHAPES[Math.max(0, entries.indexOf(g ?? '')) % SHAPES.length];
	const label = $derived(describe(r, lang));
	const multi = $derived(r.panels.length > 1);
	// Vega-Lite pads bands by 0.1 of a step; matplotlib's bars are 0.8 wide.
	const padding = $derived(r.spec.mark === 'rect' ? 0 : r.style === 'altair' ? 0.1 : 0.2);

	type Pos =
		| { kind: 'band'; s: BandScale }
		| { kind: 'cont'; s: ContinuousScale; ticks: number[]; format: (v: number) => string };

	function scale(a: AxisLayout, range: [number, number]): Pos {
		if (a.kind === 'band')
			return { kind: 'band', s: band(a.domain as string[], range, { padding }) };
		const d = a.domain as [number, number];
		if (a.kind === 'time') {
			const s = scaleUtc().domain(d).range(range);
			const f = s.tickFormat();
			return {
				kind: 'cont',
				s: s as unknown as ContinuousScale,
				ticks: s.ticks(5).map(Number),
				format: (v) => f(new Date(v))
			};
		}
		if (a.kind === 'log') {
			const s = scaleLog().domain(d).range(range);
			// Decades only (1-2-5 when the range spans less than one), not d3's minor ticks.
			const all = s.ticks();
			const decades = all.filter((v) => Number.isInteger(Math.log10(v)));
			const ticks = decades.length >= 2 ? decades : all.filter((v) => /^[125]/.test(String(v)));
			return { kind: 'cont', s, ticks, format: s.tickFormat(Infinity, '~s') };
		}
		const s = scaleLinear().domain(d).range(range);
		return { kind: 'cont', s, ticks: a.ticks, format: (v) => String(+v.toPrecision(12)) };
	}

	/** Every k-th tick when labels would overlap (~45 px each), as Vega hides overlapping labels. */
	function thin(ticks: number[], px: number): number[] {
		const k = Math.ceil(ticks.length / Math.max(1, Math.floor(px / 45)));
		return ticks.filter((_, i) => i % k === 0);
	}

	/** An ECDF's points (share up to each distinct x) as a step line. */
	function steps(pts: { x: number; y: number }[]) {
		const out = pts.length ? [{ x: pts[0].x, y: 0 }] : [];
		for (const p of pts) out.push({ x: p.x, y: out.at(-1)!.y }, { x: p.x, y: p.y });
		return out;
	}

	/** A panel's own y axis in its text alternative: "0–90". */
	const yRange = (a: AxisLayout) => {
		const [lo, hi] = a.domain as [number, number];
		return `${+lo.toPrecision(4)}–${+hi.toPrecision(4)}`;
	};

	const cb = $derived(r.colorbar);
	const fill = (v: number) =>
		sampleColormap(VIRIDIS, cb ? (v - cb.domain[0]) / (cb.domain[1] - cb.domain[0] || 1) : 0);
</script>

<figure class="gg">
	{#if r.title}<figcaption class="title">{r.title}</figcaption>{/if}
	{#if r.legend}
		<div class="legend">
			<span class="legend-title">{r.legend.title}</span>
			<Legend
				items={entries.map((e) => ({
					label: e,
					color: colorOf(e),
					kind: r.spec.mark === 'point' ? 'dot' : r.spec.mark === 'line' ? 'line' : 'swatch'
				}))}
			/>
		</div>
	{/if}
	{#if cb}
		<div class="colorbar" aria-hidden="true">
			<span class="legend-title">{cb.title}</span>
			<span>{+cb.domain[0].toPrecision(4)}</span>
			<span
				class="ramp"
				style:background="linear-gradient(to right, {[0, 0.25, 0.5, 0.75, 1]
					.map((t) => sampleColormap(VIRIDIS, t))
					.join(', ')})"
			></span>
			<span>{+cb.domain[1].toPrecision(4)}</span>
		</div>
	{/if}
	<div class="panels" style:grid-template-columns="repeat({r.panels.length}, minmax(0, 1fr))">
		{#each r.panels as p, i (p.value ?? i)}
			<div>
				{#if multi}<p class="panel-title">{r.spec.column?.field} = {p.value}</p>{/if}
				<Chart
					{height}
					label={multi
						? `${label} (${r.spec.column?.field} = ${p.value}${p.y ? `; y ${yRange(p.y)}` : ''})`
						: label}
					margin={r.polar
						? { top: 8, right: 8, bottom: 8, left: 8 }
						: { top: 12, right: 12, bottom: 46, left: r.y.kind === 'band' ? 76 : 56 }}
				>
					{#snippet children({ innerWidth, innerHeight })}
						{@const x = scale(r.x, [0, innerWidth])}
						{@const y = scale(p.y ?? r.y, [innerHeight, 0])}
						{@const yBand = r.y.kind === 'band' ? scale(r.y, [0, innerHeight]) : y}
						{#if r.polar}
							<!-- Polar bars: the angle for the categories, the radius for the values. -->
							<PolarBars
								categories={r.x.domain as string[]}
								data={p.bars.map((b) => ({ key: b.x as string, value: b.y1 }))}
								domain={r.y.domain as [number, number]}
								{innerWidth}
								{innerHeight}
							/>
						{:else if y.kind === 'cont'}
							<AxisY
								scale={y.s}
								{innerWidth}
								tickValues={y.ticks}
								format={y.format}
								label={i === 0 ? r.y.title : undefined}
							/>
						{/if}
						<!-- Layers bottom-up: a plain spec is one layer, its own mark. -->
						{#each r.polar ? [] : layersOf(r.spec) as layer, li (li)}
							{@const mark = layer.mark as string}
							{#if mark === 'point' && x.kind === 'cont' && y.kind === 'cont'}
								<Points
									data={p.points.map((d) => ({
										x: d.x,
										y: d.y,
										color: r.legend ? colorOf(d.group ?? '') : undefined,
										shape: r.legend ? shapeOf(d.group) : undefined
									}))}
									xScale={x.s}
									yScale={y.s}
									r={2.5}
									opacity={r.spec.opacity ?? (p.points.length > 500 ? 0.4 : 0.8)}
								/>
							{:else if mark === 'line' && x.kind === 'cont' && y.kind === 'cont'}
								{#each p.series as s, k (s.group ?? k)}
									<!-- A highlight: the series carry their colours; the one is wider (not colour alone). -->
									<Line
										points={s.points}
										xScale={x.s}
										yScale={y.s}
										color={s.color ?? (s.group ? colorOf(s.group) : undefined)}
										width={s.highlighted ? 2.75 : s.color ? 1.25 : 1.5}
										dashed={!s.color && k % 2 === 1}
									/>
								{/each}
							{:else if mark === 'bar' && x.kind === 'band' && y.kind === 'cont'}
								<Bars
									data={p.bars.map((b) => ({
										key: b.x as string,
										base: b.y0,
										value: b.y1,
										color: b.group ? colorOf(b.group) : undefined,
										slot: b.slot
									}))}
									band={x.s}
									scale={y.s}
								/>
							{:else if mark === 'boxplot' && x.kind === 'cont' && yBand.kind === 'band'}
								{#each p.boxes as b (b.group)}
									<BoxPlot
										stats={b.stats}
										xScale={x.s}
										y={(yBand.s(b.group) ?? 0) + yBand.s.bandwidth() / 2}
										height={Math.min(36, yBand.s.bandwidth() * 0.8)}
									/>
								{/each}
							{:else if (mark === 'density' || mark === 'ecdf') && x.kind === 'cont' && y.kind === 'cont'}
								<Line
									points={mark === 'ecdf' ? steps(p.series[0].points) : p.series[0].points}
									xScale={x.s}
									yScale={y.s}
									width={1.75}
								/>
							{:else if r.horizontal && x.kind === 'cont' && yBand.kind === 'band'}
								<Bars
									data={p.bars.map((b) => ({ key: b.x as string, base: b.y0, value: b.y1 }))}
									band={yBand.s}
									scale={x.s}
									horizontal
								/>
							{:else if mark === 'bar' && x.kind === 'cont' && y.kind === 'cont'}
								<Rects
									data={p.bars.map((b) => {
										const [x0, x1] = b.x as [number, number];
										return { x0, x1, y0: b.y0, y1: b.y1, fill: 'var(--series-1)' };
									})}
									xScale={x.s}
									yScale={y.s}
									gap={1}
								/>
							{:else if mark === 'rect' && x.kind === 'band' && yBand.kind === 'band'}
								<Rects
									data={p.cells.map((c) => ({ x0: c.x, y0: c.y, fill: fill(c.value) }))}
									xScale={x.s}
									yScale={yBand.s}
									gap={1}
								/>
								{#if r.spec.annotate}
									<!-- black or white, whichever contrasts more with the cell (as matplotlib's and Altair's code) -->
									<Labels
										data={p.cells.map((c) => ({
											x: c.x,
											y: c.y,
											text: c.text ?? '',
											anchor: 'middle' as const,
											color: textColor('best', cellColor(r, c.value))
										}))}
										xScale={x.s}
										yScale={yBand.s}
										size={11}
									/>
								{/if}
							{/if}
						{/each}
						{#if r.polar}
							<!-- (PolarBars labels its own angle and radius) -->
						{:else if x.kind === 'band'}
							<AxisBand
								scale={x.s}
								{innerHeight}
								label={r.x.title}
								rotate={(r.x.domain as string[]).length > 8}
							/>
						{:else}
							<AxisX
								scale={x.s}
								{innerHeight}
								tickValues={thin(x.ticks, innerWidth)}
								format={x.format}
								label={r.x.title}
							/>
						{/if}
						{#if yBand.kind === 'band' && i === 0}
							<AxisBand scale={yBand.s} orient="left" label={r.y.title} labelOffset={62} />
						{/if}
					{/snippet}
				</Chart>
			</div>
		{/each}
	</div>
</figure>

<style>
	.gg {
		margin: 0;
	}
	.title {
		font-weight: 600;
		margin-bottom: 0.4rem;
	}
	.legend,
	.colorbar {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		font-size: 0.85rem;
		color: var(--ink-2);
		margin-bottom: 0.3rem;
	}
	.legend-title {
		font-weight: 600;
	}
	.ramp {
		display: inline-block;
		width: 120px;
		height: 10px;
		border-radius: 2px;
	}
	.panels {
		display: grid;
		gap: 0.5rem;
	}
	.panel-title {
		margin: 0;
		text-align: center;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
</style>
