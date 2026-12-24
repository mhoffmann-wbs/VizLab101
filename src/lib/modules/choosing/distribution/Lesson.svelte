<!-- One column, five charts on a shared wing axis: strip, histogram, density, box plot, ECDF. Pick a
     question, then the chart that answers it; once you have picked, every chart says what it shows. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import BoxPlot from '#lib/viz/BoxPlot.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import DensityCurve from '#lib/viz/DensityCurve.svelte';
	import Line from '#lib/viz/Line.svelte';
	import Points from '#lib/viz/Points.svelte';
	import Rects from '#lib/viz/Rects.svelte';
	import { linear } from '#lib/viz/scales.ts';
	import { KINDS, QUESTIONS, VIEWS, VIEW_NAMES, type Kind, type View } from './questions.ts';
	import { BIRDS, BOX, COUNTS, DENSITY, ecdf } from './whitethroats.ts';

	const S = {
		en: {
			kind: 'Question',
			pick: 'This one answers it',
			right: 'Right: this chart answers the question.',
			alsoRight: 'This chart answers it too.',
			wrong: 'Not this one.',
			theRight: 'This chart answers it.',
			alt: {
				strip: 'Strip plot: 265 dots, one per bird, along the wing axis.',
				histogram: 'Histogram: birds per millimetre of wing, 59 to 78 mm.',
				density: 'Density curve of the wing lengths.',
				box: 'Box plot of the wing lengths.',
				ecdf: 'ECDF: the share of birds with a wing up to each length, from 0 to 1.'
			} as Record<View, string>,
			axis: 'All five charts share one x axis: wing_mm, the wing length in mm.',
			score: (n: number, of: number) => `${n} of ${of} questions answered with a right chart.`
		},
		de: {
			kind: 'Frage',
			pick: 'Dieses beantwortet sie',
			right: 'Richtig: Dieses Diagramm beantwortet die Frage.',
			alsoRight: 'Auch dieses Diagramm beantwortet sie.',
			wrong: 'Nicht dieses.',
			theRight: 'Dieses Diagramm beantwortet sie.',
			alt: {
				strip: 'Streifendiagramm: 265 Punkte, einer pro Vogel, entlang der Flügelachse.',
				histogram: 'Histogramm: Vögel pro Millimeter Flügellänge, 59 bis 78 mm.',
				density: 'Dichtekurve der Flügellängen.',
				box: 'Boxplot der Flügellängen.',
				ecdf: 'ECDF: der Anteil der Vögel mit einem Flügel bis zu jeder Länge, von 0 bis 1.'
			} as Record<View, string>,
			axis: 'Alle fünf Diagramme teilen eine x-Achse: wing_mm, die Flügellänge in mm.',
			score: (n: number, of: number) =>
				`${n} von ${of} Fragen mit einem richtigen Diagramm beantwortet.`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let kind = $state<Kind>('typical');
	let picked = $state<Partial<Record<Kind, View>>>({});
	const q = $derived(QUESTIONS.find((x) => x.kind === kind)!);
	const choice = $derived(picked[kind]);
	const score = $derived(QUESTIONS.filter((x) => x.right.includes(picked[x.kind]!)).length);
	const done = $derived(Object.keys(picked).length);

	// The shared x domain: seaborn's KDE grid (3 bandwidths past the data), so every row fits.
	const X0 = DENSITY.grid[0].x;
	const X1 = DENSITY.grid.at(-1)!.x;
	const TICKS = [55, 60, 65, 70, 75, 80];
	const maxCount = Math.max(...COUNTS.map((c) => c.n));
	const maxDensity = Math.max(...DENSITY.grid.map((p) => p.y));
	// Strip plot jitter: a fixed pseudo-random offset per bird (seaborn's is random on every draw).
	const jitter = BIRDS.map((_, i) => (((i * 2654435761) % 1000) / 1000 - 0.5) * 0.8);
	// The ECDF as steps: up at every distinct wing length.
	const steps = (() => {
		const pts = [{ x: X0, y: 0 }];
		for (const c of COUNTS.filter((c) => c.n > 0)) {
			pts.push({ x: c.mm, y: pts.at(-1)!.y });
			pts.push({ x: c.mm, y: ecdf(c.mm) });
		}
		pts.push({ x: X1, y: 1 });
		return pts;
	})();
	const MARGIN = { top: 8, right: 16, bottom: 22, left: 44 };
</script>

<div class="lesson">
	<SegmentedControl
		label={s.kind}
		options={KINDS.map((k) => ({
			value: k,
			label: QUESTIONS.find((x) => x.kind === k)!.label[lang]
		}))}
		bind:value={kind}
	/>
	<p class="question"><strong>{q.question[lang]}</strong></p>

	<div class="rows">
		{#each VIEWS as v (v)}
			{@const isRight = q.right.includes(v)}
			<section
				class="row"
				class:right={choice !== undefined && isRight}
				class:chosen={choice === v}
				aria-label={VIEW_NAMES[v][lang]}
			>
				<div class="head">
					<h3>{VIEW_NAMES[v][lang]}</h3>
					{#if choice === undefined}
						<Button onclick={() => (picked[kind] = v)}>{s.pick}</Button>
					{:else if choice === v}
						<p class="verdict">
							<span aria-hidden="true">{isRight ? '✓' : '✗'}</span>
							{isRight ? s.right : s.wrong}
						</p>
					{:else if isRight}
						<p class="verdict">
							<span aria-hidden="true">✓</span>
							{q.right.includes(choice) ? s.alsoRight : s.theRight}
						</p>
					{/if}
				</div>
				<Chart height={v === 'box' ? 80 : 110} margin={MARGIN} label={s.alt[v]}>
					{#snippet children({ innerWidth: w, innerHeight: h })}
						{@const x = linear([X0, X1], [0, w])}
						{#if v === 'strip'}
							{@const y = linear([-0.5, 0.5], [h, 0])}
							<Points
								data={BIRDS.map((b, i) => ({ x: b.wing, y: jitter[i] }))}
								xScale={x}
								yScale={y}
								r={2.2}
								opacity={0.55}
							/>
						{:else if v === 'histogram'}
							{@const y = linear([0, maxCount * 1.05], [h, 0])}
							<AxisY scale={y} innerWidth={w} tickValues={[0, 10, 20, 30]} />
							<Rects
								data={COUNTS.map((c) => ({
									x0: c.mm - 0.5,
									x1: c.mm + 0.5,
									y0: 0,
									y1: c.n,
									fill: 'var(--series-1)'
								}))}
								xScale={x}
								yScale={y}
								gap={1}
							/>
						{:else if v === 'density'}
							{@const y = linear([0, maxDensity * 1.05], [h, 0])}
							<DensityCurve fn={DENSITY.density} xScale={x} yScale={y} fill />
						{:else if v === 'box'}
							<BoxPlot stats={BOX} xScale={x} y={h / 2} height={Math.min(36, h - 8)} />
						{:else}
							{@const y = linear([0, 1], [h, 0])}
							<AxisY scale={y} innerWidth={w} tickValues={[0, 0.5, 1]} />
							<Line points={steps} xScale={x} yScale={y} width={1.75} />
						{/if}
						<AxisX scale={x} innerHeight={h} tickValues={TICKS} />
					{/snippet}
				</Chart>
				{#if choice !== undefined}
					<p class="reads">{q.reads[v][lang]}</p>
				{/if}
			</section>
		{/each}
	</div>
	<p class="axis-note muted">{s.axis}</p>

	<p class="score" aria-live="polite">{done ? s.score(score, done) : ''}</p>
</div>

<style>
	.lesson {
		margin: 1.25rem 0;
		padding: 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
	}
	.question {
		margin: 0.75rem 0;
		font-size: 1.05rem;
	}
	.rows {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.row {
		border: 1px solid var(--border);
		border-radius: var(--radius);
		padding: 0.4rem 0.75rem 0.5rem;
	}
	/* The right answer gets a thick border, your pick a dashed one: never colour alone. */
	.row.right {
		border: 3px solid var(--series-3);
	}
	.row.chosen:not(.right) {
		border: 2px dashed var(--muted);
	}
	.head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		min-height: 2.2rem;
	}
	h3 {
		font-size: 0.95rem;
		margin: 0;
	}
	.verdict {
		margin: 0;
		font-weight: 600;
	}
	.reads {
		margin: 0.25rem 0 0;
		font-size: 0.9rem;
	}
	.axis-note {
		margin: 0.25rem 0 0;
		text-align: center;
		font-size: 0.85rem;
	}
	.score {
		min-height: 1.5em;
		margin: 0.75rem 0 0;
	}
	.muted {
		color: var(--muted);
	}
</style>
