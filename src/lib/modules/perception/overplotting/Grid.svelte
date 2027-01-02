<!-- Overplotting on a grid: the goldcrests' fat score against mass as opaque dots, jittered dots or a
     2D histogram, with a count of how many birds the chart shows you as separate marks. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Rects from '#lib/viz/Rects.svelte';
	import { VIRIDIS, sampleColormap } from '#lib/viz/palettes.ts';
	import { linear, vegaAxis } from '#lib/viz/scales.ts';
	import { BIRDS, COUNTS, FATS, FAT_EDGES, MASS_EDGES, POSITIONS, jitter } from './grid.ts';

	type View = 'dots' | 'jitter' | 'hist';
	const S = {
		en: {
			view: 'Chart',
			views: { dots: 'Dots', jitter: 'Jitter', hist: '2D histogram' },
			width: 'Jitter',
			readout: {
				dots: (n: number, k: number, top: number) =>
					`${n} birds, but only ${k} dots: ${n - k} birds hide under others, up to ${top} on one spot.`,
				jitter: (n: number) =>
					`All ${n} birds as dots of their own, moved sideways at random. The fat score is still readable: each column stays around its whole number.`,
				hist: (top: number) =>
					`One cell per fat score and 0.2 g, coloured by its number of birds, from dark purple for one bird to yellow for ${top}. Empty cells stay blank.`
			},
			alt: {
				dots: 'Fat score against mass for 421 goldcrests as opaque dots, which stack on identical values.',
				jitter: 'Fat score against mass for 421 goldcrests, each dot shifted sideways at random.',
				hist: 'Fat score against mass for 421 goldcrests as a 2D histogram, one cell per fat score and 0.2 g, coloured by count.'
			},
			count: 'birds',
			one: 'bird'
		},
		de: {
			view: 'Diagramm',
			views: { dots: 'Punkte', jitter: 'Jitter', hist: '2D-Histogramm' },
			width: 'Jitter',
			readout: {
				dots: (n: number, k: number, top: number) =>
					`${n} Vögel, aber nur ${k} Punkte: ${n - k} Vögel verstecken sich unter anderen, bis zu ${top} an einer Stelle.`,
				jitter: (n: number) =>
					`Alle ${n} Vögel als eigene Punkte, zufällig zur Seite verschoben. Die Fettstufe bleibt lesbar: Jede Spalte bleibt um ihre ganze Zahl.`,
				hist: (top: number) =>
					`Eine Zelle pro Fettstufe und 0,2 g, gefärbt nach ihrer Zahl von Vögeln, von Dunkelviolett für einen Vogel bis Gelb für ${top}. Leere Zellen bleiben frei.`
			},
			alt: {
				dots: 'Fettstufe gegen Masse von 421 Wintergoldhähnchen als deckende Punkte, die sich auf gleichen Werten stapeln.',
				jitter:
					'Fettstufe gegen Masse von 421 Wintergoldhähnchen, jeder Punkt zufällig zur Seite verschoben.',
				hist: 'Fettstufe gegen Masse von 421 Wintergoldhähnchen als 2D-Histogramm, eine Zelle pro Fettstufe und 0,2 g, nach Anzahl gefärbt.'
			},
			count: 'Vögel',
			one: 'Vogel'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let view = $state<View>('dots');
	let width = $state<0.1 | 0.3 | 0.5>(0.3);

	const top = Math.max(...COUNTS.flat());
	const readout = $derived(
		view === 'dots'
			? s.readout.dots(BIRDS.length, POSITIONS.length, POSITIONS[0].n)
			: view === 'jitter'
				? s.readout.jitter(BIRDS.length)
				: s.readout.hist(top)
	);
	// viridis as hist2d draws it with cmin=1: 1 bird dark purple, the fullest cell yellow
	const fill = (n: number) => sampleColormap(VIRIDIS, (n - 1) / (top - 1));
	const cells = COUNTS.flatMap((row, i) =>
		row.flatMap((n, j) =>
			n
				? [
						{
							x0: FAT_EDGES[i],
							x1: FAT_EDGES[i + 1],
							y0: MASS_EDGES[j],
							y1: MASS_EDGES[j + 1],
							fill: fill(n)
						}
					]
				: []
		)
	);
	const legend = [1, Math.round(top / 2), top];
</script>

<div class="lesson">
	<div class="controls">
		<SegmentedControl
			label={s.view}
			options={(['dots', 'jitter', 'hist'] as const).map((v) => ({ value: v, label: s.views[v] }))}
			bind:value={view}
		/>
		{#if view === 'jitter'}
			<SegmentedControl
				label={s.width}
				options={([0.1, 0.3, 0.5] as const).map((v) => ({ value: v, label: `± ${v}` }))}
				bind:value={width}
			/>
		{/if}
	</div>
	<p class="readout" aria-live="polite">{readout}</p>

	<Chart height={360} margin={{ top: 12, right: 16, bottom: 44, left: 52 }} label={s.alt[view]}>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = linear([-0.6, FATS.length - 0.4], [0, w])}
			{@const ay = vegaAxis([MASS_EDGES[0], MASS_EDGES.at(-1)!], h, { zero: false })}
			{@const y = linear(ay.domain, [h, 0])}
			<AxisY scale={y} innerWidth={w} tickValues={ay.ticks} label="mass_g" grid />
			<AxisX scale={x} innerHeight={h} tickValues={FATS} label="fat" />
			{#if view === 'hist'}
				<g class="cells">
					<Rects data={cells} xScale={x} yScale={y} gap={1} />
				</g>
			{:else}
				<g class="dots" aria-hidden="true">
					{#each BIRDS as b, i (i)}
						<circle
							cx={x(b.fat + (view === 'jitter' ? jitter(i, width) : 0))}
							cy={y(b.mass)}
							r="3.2"
						/>
					{/each}
				</g>
			{/if}
		{/snippet}
	</Chart>
	{#if view === 'hist'}
		<ul class="scale" aria-label={s.count}>
			{#each legend as n (n)}
				<li>
					<span class="swatch" style:background={fill(n)}></span>{n}
					{n === 1 ? s.one : s.count}
				</li>
			{/each}
		</ul>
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
		gap: 0.75rem 1.5rem;
	}
	.readout {
		margin: 0.75rem 0 0.25rem;
		min-height: 3em;
	}
	.dots circle {
		fill: var(--series-1);
		stroke: var(--surface);
		stroke-width: 0.5;
	}
	.scale {
		display: flex;
		gap: 1.25rem;
		list-style: none;
		padding: 0;
		margin: 0.25rem 0 0;
		font-size: 0.85rem;
		color: var(--muted);
	}
	.swatch {
		display: inline-block;
		width: 1.4em;
		height: 0.9em;
		margin-right: 0.4em;
		vertical-align: -0.1em;
		border: 1px solid var(--border);
	}
</style>
