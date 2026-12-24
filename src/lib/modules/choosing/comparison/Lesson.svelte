<!-- Captures of 25 species as bars, in the species table's order, A–Z or by count, standing or lying.
     The task asks for the species in place N; you click its bar, and the table keeps your time per
     order. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisBand from '#lib/viz/AxisBand.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import { band, linear, vegaAxis } from '#lib/viz/scales.ts';
	import { ORDERS, RANKS, SPECIES, ordered, type Order, type SpeciesCount } from './species.ts';

	const S = {
		en: {
			order: 'Order',
			orders: { table: 'As in the table', name: 'A–Z', count: 'By count' },
			orient: 'Bars',
			orients: { vertical: 'Standing', horizontal: 'Lying' },
			alt: (o: string) =>
				`Captures per species, 25 bars, ${o}. Each bar is a button: pick the species the task asks for.`,
			altOrder: {
				table: 'in the species table’s order',
				name: 'sorted A–Z by name',
				count: 'sorted by count, largest first'
			},
			count: 'captures',
			species: 'species',
			task: (r: number) => `Find the species in place ${r} by number of captures: click its bar.`,
			right: (sp: SpeciesCount, sec: string) =>
				`Right: ${sp.name}, ${sp.n} captures, place ${sp.rank}. That took you ${sec} s.`,
			wrong: (sp: SpeciesCount, want: SpeciesCount) =>
				`Not quite: ${sp.name} is in place ${sp.rank} (${sp.n}). Place ${want.rank} is ${want.name} (${want.n}).`,
			next: 'Next place',
			table: 'Your times per order',
			tries: 'tries',
			correct: 'right',
			mean: 'mean time when right',
			empty: 'Answer a few places in each order: the table compares your times.'
		},
		de: {
			order: 'Reihenfolge',
			orders: { table: 'Wie in der Tabelle', name: 'A–Z', count: 'Nach Anzahl' },
			orient: 'Balken',
			orients: { vertical: 'Stehend', horizontal: 'Liegend' },
			alt: (o: string) =>
				`Fänge pro Art, 25 Balken, ${o}. Jeder Balken ist eine Schaltfläche: Wähle die Art, nach der die Aufgabe fragt.`,
			altOrder: {
				table: 'in der Reihenfolge der Artentabelle',
				name: 'von A bis Z nach Namen sortiert',
				count: 'nach Anzahl sortiert, die größte zuerst'
			},
			count: 'Fänge',
			species: 'Art',
			task: (r: number) =>
				`Finde die Art auf Platz ${r} nach Zahl der Fänge: Klicke ihren Balken an.`,
			right: (sp: SpeciesCount, sec: string) =>
				`Richtig: ${sp.name}, ${sp.n} Fänge, Platz ${sp.rank}. Du hast ${sec} s gebraucht.`,
			wrong: (sp: SpeciesCount, want: SpeciesCount) =>
				`Nicht ganz: ${sp.name} steht auf Platz ${sp.rank} (${sp.n}). Platz ${want.rank} ist ${want.name} (${want.n}).`,
			next: 'Nächster Platz',
			table: 'Deine Zeiten je Reihenfolge',
			tries: 'Versuche',
			correct: 'richtig',
			mean: 'mittlere Zeit, wenn richtig',
			empty: 'Beantworte in jeder Reihenfolge ein paar Plätze: Die Tabelle vergleicht deine Zeiten.'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const seconds = (ms: number) => {
		const v = (ms / 1000).toFixed(1);
		return lang === 'de' ? v.replace('.', ',') : v;
	};

	let order = $state<Order>('table');
	let orient = $state<'vertical' | 'horizontal'>('vertical');
	let task = $state(0);
	let start = 0;
	/** The bar you clicked for the current task (first click counts). */
	let pick = $state<SpeciesCount | null>(null);
	let elapsed = $state(0);
	let trials = $state<{ order: Order; ms: number; right: boolean }[]>([]);

	const bars = $derived(ordered(order));
	const rank = $derived(RANKS[task % RANKS.length]);
	const wanted = $derived(SPECIES.find((sp) => sp.rank === rank)!);
	const max = Math.max(...SPECIES.map((sp) => sp.n));

	// The clock starts when a task appears, and again when you change the chart: the time is the order's.
	$effect(() => {
		void order;
		void orient;
		void task;
		start = performance.now();
	});

	function choose(sp: SpeciesCount) {
		if (pick) return;
		pick = sp;
		elapsed = performance.now() - start;
		trials.push({ order, ms: elapsed, right: sp.rank === rank });
	}
	function next() {
		pick = null;
		task++;
	}
	function onkey(e: KeyboardEvent, sp: SpeciesCount) {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			choose(sp);
		}
	}

	const table = $derived(
		ORDERS.map((o) => {
			const ts = trials.filter((t) => t.order === o);
			const ok = ts.filter((t) => t.right);
			return {
				order: o,
				tries: ts.length,
				right: ok.length,
				mean: ok.length ? ok.reduce((a, t) => a + t.ms, 0) / ok.length : null
			};
		}).filter((r) => r.tries > 0)
	);
	const mark = (sp: SpeciesCount) =>
		!pick ? null : sp.code === wanted.code ? '✓' : sp.code === pick.code ? '✗' : null;
	const vertical = $derived(orient === 'vertical');
</script>

<div class="lesson">
	<div class="controls">
		<SegmentedControl
			label={s.order}
			options={ORDERS.map((o) => ({ value: o, label: s.orders[o] }))}
			bind:value={order}
		/>
		<SegmentedControl
			label={s.orient}
			options={(['vertical', 'horizontal'] as const).map((o) => ({
				value: o,
				label: s.orients[o]
			}))}
			bind:value={orient}
		/>
	</div>

	<p class="task" aria-live="polite">{s.task(rank)}</p>

	<Chart
		height={vertical ? 400 : 500}
		margin={vertical
			? { top: 18, right: 12, bottom: 118, left: 52 }
			: { top: 8, right: 28, bottom: 44, left: 168 }}
		label={s.alt(s.altOrder[order])}
	>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const names = bars.map((b) => b.name)}
			{#if vertical}
				{@const ax = vegaAxis([0, max], h)}
				{@const x = band(names, [0, w], { padding: 0.15 })}
				{@const y = linear(ax.domain, [h, 0])}
				<AxisY scale={y} innerWidth={w} tickValues={ax.ticks} label={s.count} grid />
				{#each bars as sp (sp.code)}
					{@const m = mark(sp)}
					<rect
						x={x(sp.name)}
						y={y(sp.n)}
						width={x.bandwidth()}
						height={h - y(sp.n)}
						class="bar"
						class:picked={pick?.code === sp.code}
						class:wanted={m === '✓'}
						role="button"
						tabindex="0"
						aria-label="{sp.name}, {sp.n}"
						onclick={() => choose(sp)}
						onkeydown={(e) => onkey(e, sp)}
					/>
					{#if m}
						<text x={(x(sp.name) ?? 0) + x.bandwidth() / 2} y={y(sp.n) - 5} class="sign">{m}</text>
					{/if}
				{/each}
				<AxisBand scale={x} innerHeight={h} rotate />
			{:else}
				{@const ax = vegaAxis([0, max], w)}
				{@const y = band(names, [0, h], { padding: 0.15 })}
				{@const x = linear(ax.domain, [0, w])}
				<AxisX scale={x} innerHeight={h} tickValues={ax.ticks} label={s.count} grid />
				{#each bars as sp (sp.code)}
					{@const m = mark(sp)}
					<rect
						x={0}
						y={y(sp.name)}
						width={x(sp.n)}
						height={y.bandwidth()}
						class="bar"
						class:picked={pick?.code === sp.code}
						class:wanted={m === '✓'}
						role="button"
						tabindex="0"
						aria-label="{sp.name}, {sp.n}"
						onclick={() => choose(sp)}
						onkeydown={(e) => onkey(e, sp)}
					/>
					{#if m}
						<text
							x={x(sp.n) + 12}
							y={(y(sp.name) ?? 0) + y.bandwidth() / 2}
							dy="0.32em"
							class="sign"
						>
							{m}
						</text>
					{/if}
				{/each}
				<AxisBand scale={y} orient="left" />
			{/if}
		{/snippet}
	</Chart>

	<div class="after">
		<p class="feedback" aria-live="polite">
			{#if pick}
				{pick.rank === rank ? s.right(pick, seconds(elapsed)) : s.wrong(pick, wanted)}
			{/if}
		</p>
		<Button variant="primary" onclick={next} disabled={!pick}>{s.next}</Button>
	</div>

	<h3>{s.table}</h3>
	{#if table.length}
		<table>
			<thead>
				<tr>
					<th scope="col">{s.order}</th>
					<th scope="col">{s.tries}</th>
					<th scope="col">{s.correct}</th>
					<th scope="col">{s.mean}</th>
				</tr>
			</thead>
			<tbody>
				{#each table as row (row.order)}
					<tr>
						<th scope="row">{s.orders[row.order]}</th>
						<td class="tabular">{row.tries}</td>
						<td class="tabular">{row.right}</td>
						<td class="tabular">{row.mean === null ? '–' : `${seconds(row.mean)} s`}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{:else}
		<p class="muted">{s.empty}</p>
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
	.task {
		margin: 0.75rem 0 0.25rem;
		font-weight: 600;
	}
	.bar {
		fill: var(--series-1);
		fill-opacity: 0.8;
		cursor: pointer;
	}
	.bar:hover,
	.bar:focus-visible {
		fill-opacity: 1;
		outline: none;
		stroke: var(--ink);
		stroke-width: 1.5;
	}
	/* The answer and your pick get an outline and a sign (✓ / ✗): never colour alone. */
	.bar.picked,
	.bar.wanted {
		fill-opacity: 1;
		stroke: var(--ink);
		stroke-width: 2.5;
	}
	.sign {
		font-size: 14px;
		font-weight: 700;
		fill: var(--ink);
		text-anchor: middle;
	}
	.after {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
		margin-top: 0.5rem;
	}
	.feedback {
		flex: 1 1 20rem;
		min-height: 1.5em;
		margin: 0;
	}
	h3 {
		font-size: 0.95rem;
		margin: 1rem 0 0.4rem;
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
	.muted {
		color: var(--muted);
	}
</style>
