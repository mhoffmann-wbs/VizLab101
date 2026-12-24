<!-- One column two ways: the numbers describe() prints, and the histogram df.hist() draws. Under the
     histogram the same describe() numbers as a strip (min–max line, quartile box, median, mean), so you
     see which shape a summary covers up. You pick the column and the number of bins. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import { linear } from '#lib/viz/scales.ts';
	import { COLUMNS, PANDAS_BINS, bins, describe, values, type Column } from './describe.ts';

	const S = {
		en: {
			column: 'Column',
			bins: 'Bins',
			defaultBins: 'pandas default',
			alt: (col: string, n: number, tallest: number) =>
				`Histogram of ${col} for all captures in ${n} bins, the tallest with ${tallest} birds; below it the describe() numbers as a strip.`,
			count: 'count',
			strip: 'describe()',
			caption: (col: string) => `captures["${col}"].describe()`
		},
		de: {
			column: 'Spalte',
			bins: 'Klassen',
			defaultBins: 'pandas-Vorgabe',
			alt: (col: string, n: number, tallest: number) =>
				`Histogramm von ${col} für alle Fänge in ${n} Klassen, die höchste mit ${tallest} Vögeln; darunter die Zahlen von describe() als Streifen.`,
			count: 'count',
			strip: 'describe()',
			caption: (col: string) => `captures["${col}"].describe()`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const fmt = $derived((v: number, digits = 1) =>
		v.toLocaleString(lang === 'de' ? 'de-DE' : 'en-GB', {
			minimumFractionDigits: digits,
			maximumFractionDigits: digits,
			useGrouping: false
		})
	);

	let column = $state<Column>('wing_mm');
	let n = $state(PANDAS_BINS);

	const xs = $derived(values[column]);
	const d = $derived(describe(xs));
	const hist = $derived(bins(xs, n));
	const tallest = $derived(Math.max(...hist.map((b) => b.count)));
	const rows = $derived([
		['count', fmt(d.count)],
		['mean', fmt(d.mean)],
		['std', fmt(d.std)],
		['min', fmt(d.min)],
		['25%', fmt(d.q1)],
		['50%', fmt(d.median)],
		['75%', fmt(d.q3)],
		['max', fmt(d.max)]
	]);

	const STRIP = 44;
</script>

<div class="lesson">
	<div class="controls">
		<SegmentedControl
			label={s.column}
			options={COLUMNS.map((c) => ({ value: c, label: c }))}
			bind:value={column}
		/>
		<Slider
			label={s.bins}
			bind:value={n}
			min={5}
			max={80}
			format={(v) => (v === PANDAS_BINS ? `${v} (${s.defaultBins})` : String(v))}
		/>
	</div>

	<div class="side">
		<table>
			<caption><code>{s.caption(column)}</code></caption>
			<tbody>
				{#each rows as [k, v] (k)}
					<tr>
						<th scope="row">{k}</th>
						<td class="tabular">{v}</td>
					</tr>
				{/each}
			</tbody>
		</table>

		<div class="chart">
			<Chart
				height={330}
				margin={{ top: 10, right: 14, bottom: 44 + STRIP, left: 52 }}
				label={s.alt(column, n, tallest)}
			>
				{#snippet children({ innerWidth: w, innerHeight: h })}
					{@const x = linear([d.min, d.max], [0, w]).nice()}
					{@const y = linear([0, tallest], [h, 0]).nice()}
					{@const sy = h + 44 + STRIP / 2}
					<AxisY scale={y} innerWidth={w} ticks={4} label={s.count} />
					<Histogram bins={hist} xScale={x} yScale={y} />
					<AxisX scale={x} innerHeight={h} ticks={6} label={column} />
					<g class="strip" aria-hidden="true">
						<text x={0} y={sy - 14} class="strip-label">{s.strip}</text>
						<line x1={x(d.min)} x2={x(d.max)} y1={sy} y2={sy} class="range" />
						{#each [d.min, d.max] as v, i (i)}
							<line x1={x(v)} x2={x(v)} y1={sy - 6} y2={sy + 6} class="range" />
						{/each}
						<rect x={x(d.q1)} y={sy - 9} width={x(d.q3) - x(d.q1)} height={18} class="iqr" />
						<line x1={x(d.median)} x2={x(d.median)} y1={sy - 9} y2={sy + 9} class="median" />
						<path d="M{x(d.mean)},{sy - 6}l6,6l-6,6l-6,-6z" class="mean" />
					</g>
				{/snippet}
			</Chart>
			<p class="legend muted">
				<span class="key range-key"></span>min–max
				<span class="key iqr-key"></span>25%–75%
				<span class="key median-key"></span>50%
				<span class="key mean-key">◆</span>mean
			</p>
		</div>
	</div>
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
		flex: 1 1 14rem;
	}
	.side {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: 1rem;
		margin-top: 0.75rem;
		align-items: start;
	}
	@media (max-width: 40rem) {
		.side {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	table {
		border-collapse: collapse;
		font-family: var(--mono);
		font-size: 0.85rem;
	}
	caption {
		text-align: left;
		padding-bottom: 0.25rem;
		font-size: 0.8rem;
	}
	th,
	td {
		padding: 0.1rem 0.6rem;
		font-weight: normal;
		border-bottom: 1px solid var(--border);
	}
	th {
		text-align: left;
		color: var(--muted);
	}
	td {
		text-align: right;
	}
	.strip-label {
		font-size: 11px;
		fill: var(--muted);
		font-family: var(--mono);
	}
	.range {
		stroke: var(--ink-2);
		stroke-width: 1.5;
	}
	.iqr {
		fill: var(--series-2);
		fill-opacity: 0.25;
		stroke: var(--series-2);
		stroke-width: 1.5;
	}
	.median {
		stroke: var(--series-2);
		stroke-width: 3;
	}
	.mean {
		fill: var(--ink);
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
	.range-key {
		border-top: 2px solid var(--ink-2);
	}
	.iqr-key {
		height: 0.7rem;
		background: color-mix(in srgb, var(--series-2) 25%, transparent);
		border: 1.5px solid var(--series-2);
	}
	.median-key {
		width: 3px;
		height: 0.9rem;
		background: var(--series-2);
	}
	.mean-key {
		color: var(--ink);
	}
	.muted {
		color: var(--muted);
	}
</style>
