<!-- Dev-only gallery of the lib/viz primitives on Skerryholm data (404 in production builds). -->
<script lang="ts">
	import { column, numbers } from '#lib/data/index.ts';
	import AxisBand from '#lib/viz/AxisBand.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Bars from '#lib/viz/Bars.svelte';
	import BoxPlot from '#lib/viz/BoxPlot.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Hexagons from '#lib/viz/Hexagons.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import Labels from '#lib/viz/Labels.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Line from '#lib/viz/Line.svelte';
	import Points, { type PointDatum } from '#lib/viz/Points.svelte';
	import Rects from '#lib/viz/Rects.svelte';
	import Violin from '#lib/viz/Violin.svelte';
	import { histogram, histogramEdges } from '#lib/viz/bins.ts';
	import { hexbin } from '#lib/viz/hexbin.ts';
	import { kde } from '#lib/viz/kde.ts';
	import { VIRIDIS, sampleColormap } from '#lib/viz/palettes.ts';
	import { band, categorical, linear, mplAxis, vegaAxis } from '#lib/viz/scales.ts';
	import { boxStats } from '#lib/viz/stats.ts';
	import GGChart from '#lib/gg/GGChart.svelte';
	import { corpus } from '#lib/gg/corpus.ts';
	import { render } from '#lib/gg/render.ts';

	// Histogram + KDE of wing length, matplotlib-style axes, seaborn's 'auto' bins.
	const wing = numbers('captures', 'wing_mm').filter((w) => w > 30);
	const bins = histogram(wing, histogramEdges(wing, 'auto'));
	const k = kde(wing);
	const width = bins[0].x1 - bins[0].x0;
	// The curve reaches 3 bandwidths past the data (seaborn's cut=3), so the axis spans it too.
	const histX = mplAxis([k.grid[0].x, k.grid.at(-1)!.x]);
	const histY = mplAxis([0, Math.max(...bins.map((b) => b.count))], { sticky: [0] });

	// Scatter wing × mass, Vega-Lite-style axes, colour + shape by age.
	const mass = column('captures', 'mass_g');
	const age = column('captures', 'age');
	const wingAll = column('captures', 'wing_mm');
	const ages = ['first-year', 'adult'];
	const ageColor = categorical(ages);
	const points: PointDatum[] = wingAll.flatMap((w, i) =>
		typeof w === 'number' && typeof mass[i] === 'number' && (mass[i] as number) < 100
			? [
					{
						x: w,
						y: mass[i] as number,
						color: ageColor(String(age[i])),
						shape: age[i] === 'adult' ? ('triangle' as const) : ('circle' as const)
					}
				]
			: []
	);

	// Captures per net (bars + value labels) and per month × net (heatmap).
	const nets = column('captures', 'net_id').map(String);
	const netIds = [...new Set(nets)].sort();
	const perNet = netIds.map((n) => ({ key: n, value: nets.filter((m) => m === n).length }));
	const months = column('captures', 'caught_at').map((t) => String(t).slice(5, 7));
	const monthIds = [...new Set(months)].sort();
	const cells = new Map<string, number>();
	months.forEach((m, i) => cells.set(`${m}|${nets[i]}`, (cells.get(`${m}|${nets[i]}`) ?? 0) + 1));
	const cellMax = Math.max(...cells.values());

	// Mass by age: box plots + violins.
	const massBy = ages.map((a) =>
		mass.filter((m, i): m is number => typeof m === 'number' && age[i] === a && m < 100)
	);
	// Wing × mass as matplotlib's hexbin(gridsize=25, mincnt=1) counts it.
	const hex = hexbin(
		points.map((p) => ({ x: p.x as number, y: p.y as number })),
		25,
		{ mincnt: 1 }
	);
	const hexMax = Math.max(...hex.hexes.map((h) => h.count));
	const temp = numbers('weather', 'temp_c').map((y, x) => ({ x: x + 1, y }));
</script>

<main>
	<h1>lib/viz gallery</h1>

	<h2>Histogram + KDE (matplotlib axes, seaborn "auto" bins)</h2>
	<Chart label="Histogram of wing length with a density curve" height={280}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = linear(histX.domain, [0, innerWidth])}
			{@const y = linear(histY.domain, [innerHeight, 0])}
			<AxisY scale={y} {innerWidth} tickValues={histY.ticks} label="count" />
			<Histogram {bins} xScale={x} yScale={y} />
			<Line
				points={k.grid.map((p) => ({ x: p.x, y: p.y * wing.length * width }))}
				xScale={x}
				yScale={y}
				color="var(--series-2)"
			/>
			<AxisX scale={x} {innerHeight} tickValues={histX.ticks} label="wing_mm" />
		{/snippet}
	</Chart>

	<h2>Scatter (Vega-Lite axes, colour + shape)</h2>
	<Legend items={ages.map((a) => ({ label: a, color: ageColor(a), kind: 'dot' as const }))} />
	<Chart label="Wing length against body mass, by age" height={300}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const ax = vegaAxis(
				points.map((p) => p.x as number),
				innerWidth
			)}
			{@const ay = vegaAxis(
				points.map((p) => p.y as number),
				innerHeight
			)}
			{@const x = linear(ax.domain, [0, innerWidth])}
			{@const y = linear(ay.domain, [innerHeight, 0])}
			<AxisY scale={y} {innerWidth} tickValues={ay.ticks} label="mass_g" />
			<Points data={points} xScale={x} yScale={y} r={2.5} opacity={0.35} />
			<AxisX scale={x} {innerHeight} tickValues={ax.ticks} label="wing_mm" />
		{/snippet}
	</Chart>

	<h2>Bars + labels (band axis)</h2>
	<Chart label="Captures per net" height={260}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const xb = band(netIds, [0, innerWidth])}
			{@const ay = mplAxis([0, Math.max(...perNet.map((d) => d.value))], { sticky: [0] })}
			{@const y = linear(ay.domain, [innerHeight, 0])}
			<AxisY scale={y} {innerWidth} tickValues={ay.ticks} label="captures" />
			<Bars data={perNet} band={xb} scale={y} />
			<Labels
				data={perNet.map((d) => ({
					x: d.key,
					y: d.value,
					text: String(d.value),
					dy: -8,
					anchor: 'middle' as const
				}))}
				xScale={xb}
				yScale={y}
				size={11}
			/>
			<AxisBand scale={xb} {innerHeight} label="net_id" />
		{/snippet}
	</Chart>

	<h2>Heatmap (rects on two band scales, viridis)</h2>
	<Chart
		label="Captures per month and net"
		height={300}
		margin={{ top: 8, right: 8, bottom: 44, left: 52 }}
	>
		{#snippet children({ innerWidth, innerHeight })}
			{@const xb = band(monthIds, [0, innerWidth], { padding: 0 })}
			{@const yb = band(netIds, [0, innerHeight], { padding: 0 })}
			<Rects
				data={[...cells].map(([key, n]) => {
					const [m, net] = key.split('|');
					return { x0: m, y0: net, fill: sampleColormap(VIRIDIS, n / cellMax) };
				})}
				xScale={xb}
				yScale={yb}
				gap={1}
			/>
			<AxisBand scale={xb} {innerHeight} label="month" />
			<AxisBand scale={yb} orient="left" />
		{/snippet}
	</Chart>

	<h2>Box plots + violins (matplotlib box stats, seaborn KDE)</h2>
	<Chart label="Body mass by age" height={220} margin={{ top: 8, right: 16, bottom: 44, left: 80 }}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const ax = mplAxis(massBy.flat())}
			{@const x = linear(ax.domain, [0, innerWidth])}
			{@const yb = band(ages, [0, innerHeight], { padding: 0.1 })}
			{#each ages as a, i (a)}
				{@const s = boxStats(massBy[i])}
				{@const kk = kde(massBy[i], { cut: 0 })}
				{@const cy = (yb(a) ?? 0) + yb.bandwidth() / 2}
				<Violin
					fn={kk.density}
					xScale={x}
					y={cy}
					from={Math.min(...massBy[i])}
					to={Math.max(...massBy[i])}
					max={Math.max(...kk.grid.map((p) => p.y))}
					height={yb.bandwidth() * 0.9}
					color={ageColor(a)}
				/>
				<BoxPlot stats={s} xScale={x} y={cy} height={14} color={ageColor(a)} />
			{/each}
			<AxisBand scale={yb} orient="left" />
			<AxisX scale={x} {innerHeight} tickValues={ax.ticks} label="mass_g" />
		{/snippet}
	</Chart>

	<h2>Hexbin (matplotlib's hexagons, viridis)</h2>
	<Chart label="Wing length against body mass, counted in hexagons" height={300}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const ax = mplAxis(points.map((p) => p.x as number))}
			{@const ay = mplAxis(points.map((p) => p.y as number))}
			{@const x = linear(ax.domain, [0, innerWidth])}
			{@const y = linear(ay.domain, [innerHeight, 0])}
			<AxisY scale={y} {innerWidth} tickValues={ay.ticks} label="mass_g" />
			<Hexagons
				hexes={hex.hexes}
				polygon={hex.polygon}
				xScale={x}
				yScale={y}
				fill={(c) => sampleColormap(VIRIDIS, (c - 1) / (hexMax - 1))}
			/>
			<AxisX scale={x} {innerHeight} tickValues={ax.ticks} label="wing_mm" />
		{/snippet}
	</Chart>

	<h2>Line (daily temperature)</h2>
	<Chart label="Daily temperature over the year" height={220}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const ax = mplAxis([1, 365])}
			{@const ay = mplAxis(temp.map((p) => p.y))}
			{@const x = linear(ax.domain, [0, innerWidth])}
			{@const y = linear(ay.domain, [innerHeight, 0])}
			<AxisY scale={y} {innerWidth} tickValues={ay.ticks} label="temp_c" />
			<Line points={temp} xScale={x} yScale={y} width={1.5} />
			<AxisX scale={x} {innerHeight} tickValues={ax.ticks} label="day of year" />
		{/snippet}
	</Chart>

	<h1 id="gg">lib/gg corpus (Altair style | matplotlib style)</h1>
	{#each Object.entries(corpus) as [name, spec] (name)}
		<h2>{name}</h2>
		<div class="pair">
			<GGChart rendered={render(spec, { style: 'altair' })} lang="en" height={260} />
			<GGChart rendered={render(spec, { style: 'matplotlib' })} lang="en" height={260} />
		</div>
	{/each}
</main>

<style>
	main {
		max-width: 860px;
		margin: 2rem auto;
		padding: 0 1rem;
	}
	.pair {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1.5rem;
	}
	main:has(.pair) {
		max-width: 1300px;
	}
	h2 {
		font-size: 1rem;
		margin-top: 2rem;
	}
</style>
