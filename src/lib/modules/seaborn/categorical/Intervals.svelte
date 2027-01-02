<!-- Mean ± what? The goldcrests' mean mass per fat score with one of seaborn's four error bars, the
     birds behind them if you like, and a table of how long each bar is against how many birds it
     stands on. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisBand from '#lib/viz/AxisBand.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import { band, linear, vegaAxis } from '#lib/viz/scales.ts';
	import { CLASSES, MASS, N, ALL } from './goldcrests.ts';
	import { DESCRIBES, ERRORBARS, MEANS, intervals, type Errorbar } from './intervals.ts';

	const S = {
		en: {
			errorbar: 'errorbar',
			labels: {
				ci: '("ci", 95)',
				se: '"se"',
				sd: '"sd"',
				pi: '("pi", 95)'
			},
			birds: 'Birds',
			show: { on: 'Show', off: 'Hide' },
			describes: {
				mean: 'This bar says how sure the mean is. It shrinks as a class gets more birds.',
				birds: 'This bar describes the birds themselves. More birds don’t make it shorter.'
			},
			what: {
				ci: 'the middle 95 % of 1,000 bootstrap means (seaborn’s default; seed=0)',
				se: 'the mean ± one standard error, sd / √n',
				sd: 'the mean ± one standard deviation of the birds',
				pi: 'the middle 95 % of the birds (percentiles 2.5 to 97.5)'
			},
			alt: (k: string) =>
				`Mean mass of the goldcrests per fat score 0 to 5, each with an error bar: ${k}.`,
			mass: 'mass_g',
			fat: 'fat',
			table: 'How long is each bar?',
			n: 'birds',
			mean: 'mean (g)',
			from: 'from',
			to: 'to',
			length: 'length (g)',
			num: (v: number, d: number) => v.toFixed(d)
		},
		de: {
			errorbar: 'errorbar',
			labels: {
				ci: '("ci", 95)',
				se: '"se"',
				sd: '"sd"',
				pi: '("pi", 95)'
			},
			birds: 'Vögel',
			show: { on: 'Zeigen', off: 'Verbergen' },
			describes: {
				mean: 'Dieser Balken sagt, wie sicher der Mittelwert ist. Er schrumpft, je mehr Vögel eine Stufe hat.',
				birds: 'Dieser Balken beschreibt die Vögel selbst. Mehr Vögel machen ihn nicht kürzer.'
			},
			what: {
				ci: 'die mittleren 95 % von 1.000 Bootstrap-Mittelwerten (seaborns Standard; seed=0)',
				se: 'der Mittelwert ± ein Standardfehler, sd / √n',
				sd: 'der Mittelwert ± eine Standardabweichung der Vögel',
				pi: 'die mittleren 95 % der Vögel (Perzentile 2,5 bis 97,5)'
			},
			alt: (k: string) =>
				`Mittlere Masse der Wintergoldhähnchen pro Fettstufe 0 bis 5, jede mit einem Fehlerbalken: ${k}.`,
			mass: 'mass_g',
			fat: 'fat',
			table: 'Wie lang ist jeder Balken?',
			n: 'Vögel',
			mean: 'Mittelwert (g)',
			from: 'von',
			to: 'bis',
			length: 'Länge (g)',
			num: (v: number, d: number) => v.toFixed(d).replace('.', ',')
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let kind = $state<Errorbar>('ci');
	let birds = $state<'on' | 'off'>('on');
	const bars = $derived(intervals(kind));
	const names = CLASSES.map(String);
	const lo = Math.min(...ALL);
	const hi = Math.max(...ALL);

	/** A fixed sideways spread for the birds (a backdrop, not seaborn's random jitter). */
	const spread = (i: number) => (((i * 0.618034) % 1) - 0.5) * 0.5;
</script>

<div class="lesson">
	<div class="controls">
		<SegmentedControl
			label={s.errorbar}
			options={ERRORBARS.map((k) => ({ value: k, label: s.labels[k] }))}
			bind:value={kind}
		/>
		<SegmentedControl
			label={s.birds}
			options={(['on', 'off'] as const).map((v) => ({ value: v, label: s.show[v] }))}
			bind:value={birds}
		/>
	</div>
	<p class="what" aria-live="polite">
		<code>errorbar={s.labels[kind]}</code>: {s.what[kind]}.
		<strong>{s.describes[DESCRIBES[kind]]}</strong>
	</p>

	<Chart
		height={340}
		margin={{ top: 12, right: 12, bottom: 44, left: 52 }}
		label={s.alt(s.what[kind])}
	>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const ax = vegaAxis([lo, hi], h, { zero: false })}
			{@const x = band(names, [0, w], { padding: 0.2 })}
			{@const y = linear(ax.domain, [h, 0])}
			{@const c = (i: number) => (x(names[i]) ?? 0) + x.bandwidth() / 2}
			<AxisY scale={y} innerWidth={w} tickValues={ax.ticks} label={s.mass} grid />
			{#if birds === 'on'}
				<g class="birds" aria-hidden="true">
					{#each MASS as masses, i (i)}
						{#each masses as m, j (j)}
							<circle cx={c(i) + spread(j) * x.bandwidth()} cy={y(m)} r="2" />
						{/each}
					{/each}
				</g>
			{/if}
			{#each bars as [a, b], i (i)}
				<g class="bar">
					<line x1={c(i)} x2={c(i)} y1={y(a)} y2={y(b)} />
					<line x1={c(i) - 7} x2={c(i) + 7} y1={y(a)} y2={y(a)} />
					<line x1={c(i) - 7} x2={c(i) + 7} y1={y(b)} y2={y(b)} />
				</g>
				<circle class="mean" cx={c(i)} cy={y(MEANS[i])} r="4.5" />
			{/each}
			<AxisBand scale={x} innerHeight={h} label={s.fat} />
		{/snippet}
	</Chart>

	<h3>{s.table}</h3>
	<!-- scrolls sideways on a narrow screen; focusable so the keyboard can scroll it -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="scroll" role="region" aria-label={s.table} tabindex="0">
		<table>
			<thead>
				<tr>
					<th scope="col">{s.fat}</th>
					<th scope="col">{s.n}</th>
					<th scope="col">{s.mean}</th>
					<th scope="col">{s.from}</th>
					<th scope="col">{s.to}</th>
					<th scope="col">{s.length}</th>
				</tr>
			</thead>
			<tbody>
				{#each bars as [a, b], i (i)}
					<tr>
						<th scope="row">{CLASSES[i]}</th>
						<td class="tabular">{N[i]}</td>
						<td class="tabular">{s.num(MEANS[i], 2)}</td>
						<td class="tabular">{s.num(a, 2)}</td>
						<td class="tabular">{s.num(b, 2)}</td>
						<td class="tabular">{s.num(b - a, 2)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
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
		gap: 0.75rem 1.5rem;
	}
	.what {
		margin: 0.75rem 0 0.25rem;
	}
	.birds circle {
		fill: var(--muted);
		fill-opacity: 0.35;
	}
	.bar line {
		stroke: var(--series-1);
		stroke-width: 2.5;
	}
	.mean {
		fill: var(--series-1);
		stroke: var(--surface);
		stroke-width: 1.5;
	}
	h3 {
		font-size: 0.95rem;
		margin: 1rem 0 0.4rem;
	}
	.scroll {
		overflow-x: auto;
	}
	table {
		border-collapse: collapse;
		font-size: 0.9rem;
	}
	th,
	td {
		padding: 0.2rem 0.9rem 0.2rem 0;
		text-align: left;
	}
	thead th {
		color: var(--muted);
		font-weight: 600;
	}
	.tabular {
		font-variant-numeric: tabular-nums;
	}
</style>
