<!-- The joint view and its margins: wing against mass as a cloud of dots, each column's histogram
     along its own axis. Pick a wing bin and its birds light up in the cloud and in the mass margin. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import { linear, vegaAxis } from '#lib/viz/scales.ts';
	import { KEPT, MASS_BINS, WING_BINS, binIndex } from './margins.ts';

	const S = {
		en: {
			margins: 'Margins',
			show: { on: 'Histograms', off: 'None' },
			pick: 'Pick a bar of the wing histogram (or tab to it and press Enter): its birds light up.',
			picked: (lo: string, hi: string, n: number) =>
				`Wings from ${lo} to ${hi} mm: ${n} birds, lit up in the cloud and in the mass histogram on the right.`,
			alt: 'Wing length against mass for 4,494 birds, with a histogram of each column along its axis.',
			bar: (lo: string, hi: string, n: number) => `wing ${lo} to ${hi} mm, ${n} birds`,
			num: (v: number) => v.toFixed(1)
		},
		de: {
			margins: 'Ränder',
			show: { on: 'Histogramme', off: 'Keine' },
			pick: 'Wähle einen Balken des Flügel-Histogramms (oder springe mit Tab hin und drücke Enter): Seine Vögel leuchten auf.',
			picked: (lo: string, hi: string, n: number) =>
				`Flügel von ${lo} bis ${hi} mm: ${n} Vögel, hervorgehoben in der Wolke und im Massen-Histogramm rechts.`,
			alt: 'Flügellänge gegen Masse für 4.494 Vögel, mit einem Histogramm jeder Spalte entlang ihrer Achse.',
			bar: (lo: string, hi: string, n: number) => `Flügel ${lo} bis ${hi} mm, ${n} Vögel`,
			num: (v: number) => v.toFixed(1).replace('.', ',')
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let margins = $state<'on' | 'off'>('on');
	let pick = $state<number | null>(null);
	const inPick = (w: number) => pick !== null && binIndex(WING_BINS, w) === pick;
	const picked = $derived(pick === null ? [] : KEPT.filter((b) => inPick(b.wing_mm)));
	const pickedMass = $derived(
		MASS_BINS.map((bin, i) => picked.filter((b) => binIndex(MASS_BINS, b.mass_g) === i).length)
	);
	const maxW = Math.max(...WING_BINS.map((b) => b.count));
	const maxM = Math.max(...MASS_BINS.map((b) => b.count));
	const M = 70; // the margins' depth in px
	const choose = (i: number) => (pick = pick === i ? null : i);
	const onkey = (e: KeyboardEvent, i: number) => {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			choose(i);
		}
	};
</script>

<div class="lesson">
	<SegmentedControl
		label={s.margins}
		options={(['on', 'off'] as const).map((v) => ({ value: v, label: s.show[v] }))}
		bind:value={margins}
	/>
	<p class="readout" aria-live="polite">
		{pick === null
			? s.pick
			: s.picked(s.num(WING_BINS[pick].x0), s.num(WING_BINS[pick].x1), picked.length)}
	</p>

	<Chart
		height={440}
		margin={{
			top: margins === 'on' ? M + 8 : 12,
			right: margins === 'on' ? M + 12 : 16,
			bottom: 44,
			left: 52
		}}
		label={s.alt}
	>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const ax = vegaAxis([WING_BINS[0].x0, WING_BINS.at(-1)!.x1], w, { zero: false })}
			{@const ay = vegaAxis([MASS_BINS[0].x0, MASS_BINS.at(-1)!.x1], h, { zero: false })}
			{@const x = linear(ax.domain, [0, w])}
			{@const y = linear(ay.domain, [h, 0])}
			<AxisY scale={y} innerWidth={w} tickValues={ay.ticks} label="mass_g" grid />
			<AxisX scale={x} innerHeight={h} tickValues={ax.ticks} label="wing_mm" />
			<g class="dots" aria-hidden="true">
				{#each KEPT as b (b.id)}
					<circle
						cx={x(b.wing_mm)}
						cy={y(b.mass_g)}
						r="2.2"
						class:lit={inPick(b.wing_mm)}
						class:dim={pick !== null && !inPick(b.wing_mm)}
					/>
				{/each}
			</g>
			{#if margins === 'on'}
				{@const top = linear([0, maxW], [0, M])}
				{@const side = linear([0, maxM], [0, M])}
				<g class="margin" transform="translate(0, -8)">
					{#each WING_BINS as b, i (i)}
						<rect
							class="bar"
							class:on={pick === i}
							x={x(b.x0) + 0.5}
							y={-top(b.count)}
							width={Math.max(0, x(b.x1) - x(b.x0) - 1)}
							height={top(b.count)}
							role="button"
							tabindex="0"
							aria-pressed={pick === i}
							aria-label={s.bar(s.num(b.x0), s.num(b.x1), b.count)}
							onclick={() => choose(i)}
							onkeydown={(e) => onkey(e, i)}
						/>
					{/each}
				</g>
				<g class="margin" transform="translate({w + 8}, 0)" aria-hidden="true">
					{#each MASS_BINS as b, i (i)}
						<rect
							class="bar"
							x={0}
							y={y(b.x1) + 0.25}
							width={side(b.count)}
							height={Math.max(0, y(b.x0) - y(b.x1) - 0.5)}
						/>
						{#if pickedMass[i]}
							<rect
								class="bar on"
								x={0}
								y={y(b.x1) + 0.25}
								width={side(pickedMass[i])}
								height={Math.max(0, y(b.x0) - y(b.x1) - 0.5)}
							/>
						{/if}
					{/each}
				</g>
			{/if}
		{/snippet}
	</Chart>
</div>

<style>
	.lesson {
		margin: 1.25rem 0;
		padding: 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
	}
	.readout {
		margin: 0.75rem 0 0.25rem;
		min-height: 3em;
	}
	.dots circle {
		fill: var(--series-1);
		fill-opacity: 0.15;
	}
	.dots circle.dim {
		fill-opacity: 0.06;
	}
	.dots circle.lit {
		fill: var(--series-2);
		fill-opacity: 0.9;
	}
	.bar {
		fill: var(--series-1);
		fill-opacity: 0.55;
	}
	.margin .bar[role='button'] {
		cursor: pointer;
	}
	.margin .bar[role='button']:hover,
	.margin .bar[role='button']:focus-visible {
		fill-opacity: 0.9;
		outline: none;
		stroke: var(--ink);
		stroke-width: 1;
	}
	.bar.on {
		fill: var(--series-2);
		fill-opacity: 1;
		stroke: var(--ink);
		stroke-width: 1;
	}
</style>
