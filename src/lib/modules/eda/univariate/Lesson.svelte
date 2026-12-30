<!-- One column at a time: the whole column as one histogram (seaborn's bins), or one strip of dots
     per species ordered by its median. A threshold flags each value more than k times above (or
     below 1/k of) its own species' median; the flagged rows are listed in a table and marked as
     diamonds in both views, so you see where the impossible values hide in the whole column. -->
<script lang="ts">
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import AxisBand from '#lib/viz/AxisBand.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import Points from '#lib/viz/Points.svelte';
	import { band, linear, log } from '#lib/viz/scales.ts';
	import {
		BIRDS,
		COLUMNS,
		MEDIANS,
		bins,
		flagged,
		order,
		ratio,
		values,
		type Column,
		type Scale
	} from './columns.ts';

	type View = 'whole' | 'species';

	const S = {
		en: {
			column: 'Column',
			view: 'View',
			views: { whole: 'whole column', species: 'one row per species' },
			scale: 'x axis',
			threshold: 'Flag a value at more than',
			times: (k: string) => `${k} × (or under 1/${k} of) its species’ median`,
			count: 'birds',
			flagged: (n: number) =>
				n === 1 ? '1 value flagged.' : `${n.toLocaleString('en')} values flagged.`,
			farthest: (n: number, all: boolean) =>
				all ? '' : `The ${n} farthest from their species’ median:`,
			cols: ['capture', 'species', 'value', 'species median', '× median'],
			none: 'No value is that far from its species’ median.',
			key: 'flagged',
			median: 'species median',
			alt: (col: Column, view: View, scale: Scale, nBins: number, n: number) =>
				(view === 'whole'
					? `Histogram of ${col} for all 4,499 birds, ${nBins} bins on a ${scale} axis.`
					: `Strip plot of ${col}: one row of dots per species, 25 rows, from the lowest median to the highest, on a ${scale} axis.`) +
				` ${n} flagged ${n === 1 ? 'value is' : 'values are'} marked as diamonds; the table below lists them.`
		},
		de: {
			column: 'Spalte',
			view: 'Ansicht',
			views: { whole: 'ganze Spalte', species: 'eine Zeile pro Art' },
			scale: 'x-Achse',
			threshold: 'Markiere einen Wert bei mehr als',
			times: (k: string) => `${k} × (oder unter 1/${k}) des Medians seiner Art`,
			count: 'Vögel',
			flagged: (n: number) =>
				n === 1 ? '1 Wert markiert.' : `${n.toLocaleString('de')} Werte markiert.`,
			farthest: (n: number, all: boolean) =>
				all ? '' : `Die ${n}, die am weitesten vom Median ihrer Art liegen:`,
			cols: ['Fang', 'Art', 'Wert', 'Median der Art', '× Median'],
			none: 'Kein Wert liegt so weit vom Median seiner Art.',
			key: 'markiert',
			median: 'Median der Art',
			alt: (col: Column, view: View, scale: Scale, nBins: number, n: number) =>
				(view === 'whole'
					? `Histogramm von ${col} für alle 4.499 Vögel, ${nBins} Klassen auf einer ${scale === 'log' ? 'logarithmischen' : 'linearen'} Achse.`
					: `Streifendiagramm von ${col}: eine Punktreihe pro Art, 25 Reihen, vom kleinsten Median zum größten, auf einer ${scale === 'log' ? 'logarithmischen' : 'linearen'} Achse.`) +
				` ${n} ${n === 1 ? 'markierter Wert ist' : 'markierte Werte sind'} als Rauten eingezeichnet; die Tabelle darunter listet sie.`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let col = $state<Column>('wing_mm');
	let view = $state<View>('whole');
	let scale = $state<Scale>('linear');
	let k = $state(2);

	/** Rows shown in the table: the flagged values farthest from their species' median. */
	const SHOWN = 8;

	const hist = $derived(bins(col, scale));
	const tallest = $derived(Math.max(...hist.map((b) => b.count)));
	const rows = $derived(order(col));
	const hits = $derived(flagged(col, k));
	const hitIds = $derived(new Set(hits.map((b) => b.id)));
	const farthest = $derived(
		[...hits]
			.sort((a, b) => Math.abs(Math.log(ratio(b, col))) - Math.abs(Math.log(ratio(a, col))))
			.slice(0, SHOWN)
	);
	const extent = $derived.by(() => {
		const xs = values(col);
		return [Math.min(...xs), Math.max(...xs)] as [number, number];
	});
	const LOG_TICKS = [5, 10, 20, 50, 100, 200];
	const xScale = (w: number) =>
		scale === 'log'
			? log([extent[0] / 1.12, extent[1] * 1.12], [0, w])
			: linear(extent, [0, w]).nice();
	const xTicks = $derived(
		scale === 'log'
			? LOG_TICKS.filter((t) => t >= extent[0] / 1.12 && t <= extent[1] * 1.12)
			: undefined
	);

	// Strip jitter: a fixed pseudo-random offset per bird (seaborn's is random on every draw).
	const jitter = BIRDS.map((_, i) => (((i * 2654435761) % 1000) / 1000 - 0.5) * 0.6);
	const rowOf = $derived(new Map(rows.map((name, i) => [name, i])));
	const dots = $derived(
		BIRDS.flatMap((b, i) =>
			hitIds.has(b.id) ? [] : [{ x: b[col], y: rowOf.get(b.name)! + jitter[i] }]
		)
	);
	const diamonds = $derived(
		hits.map((b) => ({ x: b[col], y: rowOf.get(b.name)!, shape: 'diamond' as const }))
	);
	const medianOf = $derived(new Map(BIRDS.map((b) => [b.name, MEDIANS[col].get(b.species)!])));

	const ROW = 15;
	const height = $derived(view === 'whole' ? 320 : rows.length * ROW + 52);
	const margin = $derived(
		view === 'whole'
			? { top: 20, right: 16, bottom: 44, left: 52 }
			: { top: 8, right: 16, bottom: 44, left: 160 }
	);
	const num = (v: number) => fmt(lang, v, Number.isInteger(v) ? 0 : 1);
</script>

<div class="lesson">
	<div class="controls">
		<SegmentedControl
			label={s.column}
			options={COLUMNS.map((c) => ({ value: c, label: c }))}
			bind:value={col}
		/>
		<SegmentedControl
			label={s.view}
			options={(['whole', 'species'] as const).map((v) => ({ value: v, label: s.views[v] }))}
			bind:value={view}
		/>
		<SegmentedControl
			label={s.scale}
			options={(['linear', 'log'] as const).map((v) => ({ value: v, label: v }))}
			bind:value={scale}
		/>
		<Slider
			label={s.threshold}
			bind:value={k}
			min={1.1}
			max={12}
			step={0.1}
			format={(v) => s.times(fmt(lang, v, 1))}
		/>
	</div>

	<div class="chart">
		<Chart {height} {margin} label={s.alt(col, view, scale, hist.length, hits.length)}>
			{#snippet children({ innerWidth: w, innerHeight: h })}
				{@const x = xScale(w)}
				{#if view === 'whole'}
					{@const y = linear([0, tallest], [h, 0]).nice()}
					<AxisY scale={y} innerWidth={w} ticks={4} label={s.count} />
					<Histogram bins={hist} xScale={x} yScale={y} />
					<g class="flags" aria-hidden="true">
						{#each hits as b (b.id)}
							<line x1={x(b[col])} x2={x(b[col])} y1={-6} y2={h} class="flag-line" />
							<path d="M{x(b[col])},{-12}l5,6l-5,6l-5,-6z" class="flag" />
						{/each}
					</g>
				{:else}
					{@const yb = band(rows, [0, h], { padding: 0, outer: 0 })}
					{@const yl = linear([-0.5, rows.length - 0.5], [0, h])}
					<g class="rows" aria-hidden="true">
						{#each rows as name, i (name)}
							{#if i % 2 === 1}
								<rect
									x={0}
									y={yl(i - 0.5)}
									width={w}
									height={yl(i + 0.5) - yl(i - 0.5)}
									class="stripe"
								/>
							{/if}
						{/each}
					</g>
					<AxisBand scale={yb} orient="left" />
					<Points data={dots} xScale={x} yScale={yl} r={1.6} opacity={0.35} />
					<g class="medians" aria-hidden="true">
						{#each rows as name, i (name)}
							{@const m = medianOf.get(name)!}
							<line x1={x(m)} x2={x(m)} y1={yl(i - 0.42)} y2={yl(i + 0.42)} class="median" />
						{/each}
					</g>
					<Points data={diamonds} xScale={x} yScale={yl} r={5} color="var(--series-2)" />
				{/if}
				<AxisX
					scale={x}
					innerHeight={h}
					ticks={6}
					tickValues={xTicks}
					format={(v) => fmt(lang, v, 0)}
					label={col}
				/>
			{/snippet}
		</Chart>
		<p class="legend muted">
			<span class="key flag-key" aria-hidden="true">◆</span>{s.key}
			{#if view === 'species'}
				<span class="key median-key" aria-hidden="true"></span>{s.median}
			{/if}
		</p>
	</div>

	<div class="found" role="status">
		<p>
			<strong>{s.flagged(hits.length)}</strong>
			{#if hits.length === 0}{s.none}{:else}{s.farthest(
					farthest.length,
					farthest.length === hits.length
				)}{/if}
		</p>
	</div>
	{#if hits.length}
		<table>
			<thead>
				<tr>
					{#each s.cols as c (c)}<th scope="col">{c}</th>{/each}
				</tr>
			</thead>
			<tbody>
				{#each farthest as b (b.id)}
					<tr>
						<td>{b.id}</td>
						<th scope="row">{b.name}</th>
						<td>{num(b[col])}</td>
						<td>{num(MEDIANS[col].get(b.species)!)}</td>
						<td>{fmt(lang, ratio(b, col), 2)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/if}
</div>

<style>
	.lesson {
		margin: 1.25rem 0;
		padding: 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: 0.75rem 1.5rem;
	}
	.controls :global(.slider) {
		flex: 1 1 18rem;
	}
	.chart {
		margin-top: 0.75rem;
	}
	.stripe {
		fill: var(--surface-2);
	}
	.median {
		stroke: var(--ink);
		stroke-width: 2;
	}
	.flag {
		fill: var(--series-2);
	}
	.flag-line {
		stroke: var(--series-2);
		stroke-width: 1;
		stroke-dasharray: 3 3;
	}
	.legend {
		font-size: 0.8rem;
		margin: 0.25rem 0 0;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.25rem 0.4rem;
	}
	.key {
		display: inline-block;
		width: 1rem;
		margin-left: 0.6rem;
		text-align: center;
	}
	.flag-key {
		color: var(--series-2);
	}
	.median-key {
		width: 2px;
		height: 0.9rem;
		background: var(--ink);
	}
	.found p {
		margin: 0.75rem 0 0.3rem;
	}
	table {
		border-collapse: collapse;
		font-size: 0.85rem;
	}
	th,
	td {
		padding: 0.1rem 0.6rem;
		border-bottom: 1px solid var(--border);
		text-align: right;
		font-weight: normal;
	}
	tbody th {
		text-align: left;
	}
	thead th {
		color: var(--muted);
	}
	.muted {
		color: var(--muted);
	}
</style>
