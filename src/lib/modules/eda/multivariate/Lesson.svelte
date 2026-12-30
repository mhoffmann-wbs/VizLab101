<!-- Many columns at once: the correlation matrix of five columns as a heat map (as seaborn colours and
     labels it), either as measured or each bird against its species. Picking a cell draws the pair
     behind its number (a cell on the diagonal: the column's histogram), the pair plot one panel at a
     time; the birds can be coloured by their species' strategy, as the pair plot's hue. -->
<script lang="ts">
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisBand from '#lib/viz/AxisBand.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Line from '#lib/viz/Line.svelte';
	import Points, { type Shape } from '#lib/viz/Points.svelte';
	import { band, linear } from '#lib/viz/scales.ts';
	import {
		BIRDS,
		COLUMNS,
		MODES,
		STRATEGIES,
		matrix,
		type Column,
		type Mode,
		type Strategy
	} from './matrix.ts';

	type Hue = 'none' | 'strategy';

	const S = {
		en: {
			mode: 'Columns',
			modes: { measured: 'as measured', species: 'each bird against its species' },
			hue: 'Colour',
			hues: { none: 'none', strategy: 'strategy' },
			strategies: {
				'short-distance': 'short-distance',
				resident: 'resident',
				'long-distance': 'long-distance'
			},
			count: 'birds',
			gridRole: 'correlation heat map, arrow keys move between cells',
			heatAlt: (mode: string) =>
				`Correlation heat map of five columns, ${mode}, r from −1 (red) to 1 (blue), every value written in its cell.`,
			cell: (x: Column, y: Column, r: string) =>
				x === y
					? `${x} with itself: r 1. The chart shows its histogram.`
					: `${y} and ${x}: r ${r}.`,
			pairAlt: (x: Column, y: Column, n: number, hue: Hue) =>
				x === y
					? `Histogram of ${x}, ${n.toLocaleString('en')} birds` +
						(hue === 'strategy' ? ', one outline per strategy.' : '.')
					: `Scatter plot of ${y} against ${x}, ${n.toLocaleString('en')} birds` +
						(hue === 'strategy' ? ', coloured and shaped by strategy.' : '.'),
			say: (x: Column, y: Column, r: string) =>
				x === y ? `${x}: its distribution` : `${y} against ${x}: r = ${r}`
		},
		de: {
			mode: 'Spalten',
			modes: { measured: 'wie gemessen', species: 'jeder Vogel an seiner Art' },
			hue: 'Farbe',
			hues: { none: 'keine', strategy: 'Zugstrategie' },
			strategies: {
				'short-distance': 'Kurzstrecke',
				resident: 'Standvogel',
				'long-distance': 'Langstrecke'
			},
			count: 'Vögel',
			gridRole: 'Korrelations-Heatmap, Pfeiltasten wechseln die Zelle',
			heatAlt: (mode: string) =>
				`Korrelations-Heatmap von fünf Spalten, ${mode}, r von −1 (rot) bis 1 (blau), jeder Wert in seiner Zelle.`,
			cell: (x: Column, y: Column, r: string) =>
				x === y
					? `${x} mit sich selbst: r 1. Das Diagramm zeigt das Histogramm.`
					: `${y} und ${x}: r ${r}.`,
			pairAlt: (x: Column, y: Column, n: number, hue: Hue) =>
				x === y
					? `Histogramm von ${x}, ${n.toLocaleString('de')} Vögel` +
						(hue === 'strategy' ? ', ein Umriss pro Zugstrategie.' : '.')
					: `Streudiagramm von ${y} gegen ${x}, ${n.toLocaleString('de')} Vögel` +
						(hue === 'strategy' ? ', Farbe und Form nach Zugstrategie.' : '.'),
			say: (x: Column, y: Column, r: string) =>
				x === y ? `${x}: seine Verteilung` : `${y} gegen ${x}: r = ${r}`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let mode = $state<Mode>('measured');
	let hue = $state<Hue>('none');
	/** The picked cell: column i (x), row j (y). */
	let pick = $state({ i: 0, j: 1 });

	const cols = $derived(COLUMNS[mode]);
	const cells = $derived(matrix(mode));
	const x = $derived(cols[pick.i]);
	const y = $derived(cols[pick.j]);
	const cell = $derived(cells.find((c) => c.x === x && c.y === y)!);
	const rText = (r: number) => fmt(lang, r, 2);

	function onkey(e: KeyboardEvent) {
		const dx = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
		const dy = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
		if (!dx && !dy) return;
		e.preventDefault();
		const clamp = (v: number) => Math.min(cols.length - 1, Math.max(0, v));
		pick = { i: clamp(pick.i + dx), j: clamp(pick.j + dy) };
	}

	// ---- the pair behind the cell ----
	const COLOR: Record<Strategy, string> = {
		'short-distance': 'var(--series-1)',
		resident: 'var(--series-2)',
		'long-distance': 'var(--series-3)'
	};
	const SHAPE: Record<Strategy, Shape> = {
		'short-distance': 'circle',
		resident: 'square',
		'long-distance': 'triangle'
	};
	// Fat is a whole number: a fixed sideways jitter per bird (display only; r uses the real values).
	const jitter = (id: number) => (((id * 2654435761) % 1000) / 1000 - 0.5) * 0.5;
	const at = (c: Column, b: (typeof BIRDS)[number]) => (c === 'fat' ? b[c] + jitter(b.id) : b[c]);
	const dots = $derived(
		BIRDS.map((b) =>
			hue === 'strategy'
				? { x: at(x, b), y: at(y, b), color: COLOR[b.strategy], shape: SHAPE[b.strategy] }
				: { x: at(x, b), y: at(y, b) }
		)
	);
	const extent = (c: Column): [number, number] => {
		const vs = BIRDS.map((b) => b[c]);
		const pad = c === 'fat' ? 0.5 : 0;
		return [Math.min(...vs) - pad, Math.max(...vs) + pad];
	};

	/** The histogram on the diagonal: 30 equal bins (fat: one per score), counted per strategy too. */
	const hist = $derived.by(() => {
		const [lo, hi] = extent(x);
		const edges =
			x === 'fat'
				? Array.from({ length: hi - lo + 1 }, (_, k) => lo + k)
				: Array.from({ length: 31 }, (_, k) => lo + ((hi - lo) * k) / 30);
		const count = (bs: typeof BIRDS) => {
			const n = Array(edges.length - 1).fill(0);
			for (const b of bs) {
				const k = edges.findIndex((e, i) => i > 0 && b[x] <= e) - 1;
				n[Math.max(0, k)]++;
			}
			return n as number[];
		};
		const all = count(BIRDS);
		const per = STRATEGIES.map((st) => ({ st, n: count(BIRDS.filter((b) => b.strategy === st)) }));
		return { edges, all, per };
	});
	/** A step outline over the bins. */
	const steps = (edges: number[], n: number[]) => [
		{ x: edges[0], y: 0 },
		...n.flatMap((v, k) => [
			{ x: edges[k], y: v },
			{ x: edges[k + 1], y: v }
		]),
		{ x: edges.at(-1)!, y: 0 }
	];
	const fmtAxis = (c: Column) => (v: number) => fmt(lang, v, c.startsWith('relative') ? 1 : 0);
</script>

<div class="lesson">
	<div class="controls">
		<SegmentedControl
			label={s.mode}
			options={MODES.map((v) => ({ value: v, label: s.modes[v] }))}
			bind:value={mode}
		/>
		<SegmentedControl
			label={s.hue}
			options={(['none', 'strategy'] as const).map((v) => ({ value: v, label: s.hues[v] }))}
			bind:value={hue}
		/>
	</div>

	<div class="charts">
		<div>
			<Chart
				height={330}
				margin={{ top: 8, right: 8, bottom: 88, left: 96 }}
				label={s.heatAlt(s.modes[mode])}
			>
				{#snippet children({ innerWidth: w, innerHeight: h })}
					{@const side = Math.min(w, h)}
					{@const xs = band([...cols], [0, side], { padding: 0 })}
					{@const ys = band([...cols], [0, side], { padding: 0 })}
					<!-- one tab stop for the 25 cells; the arrow keys move between them -->
					<!-- svelte-ignore a11y_no_noninteractive_element_interactions, a11y_no_noninteractive_tabindex (an application: its own keys) -->
					<g
						class="grid"
						role="application"
						aria-roledescription={s.gridRole}
						tabindex="0"
						aria-label={s.cell(x, y, rText(cell.r))}
						onkeydown={onkey}
					>
						{#each cells as c (c.x + c.y)}
							{@const cx = xs(c.x)!}
							{@const cy = ys(c.y)!}
							<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
							<g
								class="cell"
								onclick={() => (pick = { i: cols.indexOf(c.x), j: cols.indexOf(c.y) })}
							>
								<rect
									x={cx + 1}
									y={cy + 1}
									width={xs.bandwidth() - 2}
									height={ys.bandwidth() - 2}
									fill={c.fill}
								/>
								<text
									x={cx + xs.bandwidth() / 2}
									y={cy + ys.bandwidth() / 2}
									dy="0.35em"
									text-anchor="middle"
									fill={c.text}
								>
									{rText(c.r)}
								</text>
							</g>
						{/each}
						<!-- the picked cell, drawn last so no neighbour covers it: black over white shows on any cell -->
						{#each ['picked-under', 'picked'] as k (k)}
							<rect
								class={k}
								x={xs(cell.x)! + 2}
								y={ys(cell.y)! + 2}
								width={xs.bandwidth() - 4}
								height={ys.bandwidth() - 4}
							/>
						{/each}
					</g>
					<AxisBand scale={xs} innerHeight={side} rotate />
					<AxisBand scale={ys} orient="left" />
				{/snippet}
			</Chart>
		</div>

		<div>
			<p class="say" aria-live="polite">{s.say(x, y, rText(cell.r))}</p>
			<Chart
				height={300}
				margin={{ top: 8, right: 16, bottom: 44, left: 56 }}
				label={s.pairAlt(x, y, BIRDS.length, hue)}
			>
				{#snippet children({ innerWidth: w, innerHeight: h })}
					{#if x === y}
						{@const xsc = linear([hist.edges[0], hist.edges.at(-1)!], [0, w])}
						{@const top = Math.max(
							...(hue === 'strategy' ? hist.per.flatMap((p) => p.n) : hist.all)
						)}
						{@const ysc = linear([0, top], [h, 0]).nice()}
						<AxisY
							scale={ysc}
							innerWidth={w}
							ticks={5}
							label={s.count}
							format={(v) => fmt(lang, v, 0)}
						/>
						<AxisX scale={xsc} innerHeight={h} ticks={6} label={x} format={fmtAxis(x)} />
						{#if hue === 'strategy'}
							{#each hist.per as p (p.st)}
								<Line
									points={steps(hist.edges, p.n)}
									xScale={xsc}
									yScale={ysc}
									color={COLOR[p.st]}
									width={2}
								/>
							{/each}
						{:else}
							<Line
								points={steps(hist.edges, hist.all)}
								xScale={xsc}
								yScale={ysc}
								color="var(--series-1)"
								width={2}
							/>
						{/if}
					{:else}
						{@const xsc =
							x === 'fat' ? linear(extent(x), [0, w]) : linear(extent(x), [0, w]).nice()}
						{@const ysc =
							y === 'fat' ? linear(extent(y), [h, 0]) : linear(extent(y), [h, 0]).nice()}
						<AxisY scale={ysc} innerWidth={w} ticks={5} label={y} format={fmtAxis(y)} />
						<AxisX scale={xsc} innerHeight={h} ticks={6} label={x} format={fmtAxis(x)} />
						<Points data={dots} xScale={xsc} yScale={ysc} r={1.8} opacity={0.35} />
					{/if}
				{/snippet}
			</Chart>
			{#if hue === 'strategy'}
				<p class="legend muted">
					{#each STRATEGIES as st, k (st)}
						<span class="key c{k + 1}" aria-hidden="true">{['●', '■', '▲'][k]}</span>{s.strategies[
							st
						]}
					{/each}
				</p>
			{/if}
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
	.charts {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: 1rem;
		margin-top: 0.75rem;
	}
	@media (max-width: 760px) {
		.charts {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.cell {
		cursor: pointer;
	}
	.cell text {
		font-size: 12px;
		font-variant-numeric: tabular-nums;
		pointer-events: none;
	}
	.picked,
	.picked-under {
		fill: none;
		pointer-events: none;
	}
	.picked-under {
		stroke: white;
		stroke-width: 5;
	}
	.picked {
		stroke: black;
		stroke-width: 2;
	}
	.say {
		font-weight: 600;
		margin: 0 0 0.25rem;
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
	.key.c1 {
		color: var(--series-1);
	}
	.key.c2 {
		color: var(--series-2);
	}
	.key.c3 {
		color: var(--series-3);
	}
	.muted {
		color: var(--muted);
	}
</style>
