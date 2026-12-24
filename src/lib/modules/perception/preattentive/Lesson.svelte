<!-- Visual search: one redstart among robins, as dots. It differs by colour, by shape, or by both
     together (each robin shares one of its features). You click the quarter it sits in (or tab to the
     quarter and press Enter); the table keeps your median time per feature and number of dots. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Points from '#lib/viz/Points.svelte';
	import { linear } from '#lib/viz/scales.ts';
	import {
		COLS,
		FEATURES,
		QUARTERS,
		ROWS,
		SET_SIZES,
		makeDisplay,
		perDot,
		summary,
		type Display,
		type Feature,
		type Quarter,
		type Trial
	} from './search.ts';

	const S = {
		en: {
			feature: 'The redstart differs by',
			names: { colour: 'Colour', shape: 'Shape', both: 'Colour + shape' } as Record<
				Feature,
				string
			>,
			dots: 'Birds',
			start: 'Start',
			next: 'Next',
			task: {
				colour: 'Find the orange dot among the blue ones.',
				shape: 'Find the triangle among the circles.',
				both: 'Find the orange triangle: the others are orange circles and blue triangles.'
			} as Record<Feature, string>,
			ready: 'Press Start, then click the quarter of the chart where the redstart is.',
			quarters: {
				'top-left': 'Top left',
				'top-right': 'Top right',
				'bottom-left': 'Bottom left',
				'bottom-right': 'Bottom right'
			} as Record<Quarter, string>,
			alt: (n: number, f: string) =>
				`Search display: ${n} birds as dots, one redstart among robins. The redstart differs by ${f}. Each quarter of the chart is a button.`,
			altIdle: 'Search display: press Start to show the birds.',
			right: (ms: number) => `Right: ${ms} ms.`,
			wrong: (q: string) => `Not there: the redstart was ${q.toLowerCase()} (circled).`,
			table: 'Your median time per answer (right answers only)',
			perDot: 'Per extra bird',
			ms: 'ms',
			empty:
				'Answer a few displays per feature, with 10 and with 60 birds: the table shows how your time grows.',
			wrongN: (n: number) => `${n} wrong`
		},
		de: {
			feature: 'Der Gartenrotschwanz unterscheidet sich durch',
			names: { colour: 'Farbe', shape: 'Form', both: 'Farbe + Form' } as Record<Feature, string>,
			dots: 'Vögel',
			start: 'Start',
			next: 'Weiter',
			task: {
				colour: 'Finde den orangen Punkt unter den blauen.',
				shape: 'Finde das Dreieck unter den Kreisen.',
				both: 'Finde das orange Dreieck: Die anderen sind orange Kreise und blaue Dreiecke.'
			} as Record<Feature, string>,
			ready:
				'Drück auf Start und klick dann auf das Viertel des Diagramms, in dem der Gartenrotschwanz sitzt.',
			quarters: {
				'top-left': 'Oben links',
				'top-right': 'Oben rechts',
				'bottom-left': 'Unten links',
				'bottom-right': 'Unten rechts'
			} as Record<Quarter, string>,
			alt: (n: number, f: string) =>
				`Suchbild: ${n} Vögel als Punkte, ein Gartenrotschwanz unter Rotkehlchen. Er unterscheidet sich durch ${f}. Jedes Viertel des Diagramms ist eine Schaltfläche.`,
			altIdle: 'Suchbild: Drück auf Start, um die Vögel zu zeigen.',
			right: (ms: number) => `Richtig: ${ms} ms.`,
			wrong: (q: string) =>
				`Nicht dort: Der Gartenrotschwanz war ${q.toLowerCase()} (eingekreist).`,
			table: 'Deine mittlere Zeit (Median) je Antwort (nur richtige)',
			perDot: 'Je Vogel mehr',
			ms: 'ms',
			empty:
				'Beantworte je Merkmal ein paar Suchbilder, mit 10 und mit 60 Vögeln: Die Tabelle zeigt, wie deine Zeit wächst.',
			wrongN: (n: number) => `${n} falsch`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const num = $derived((v: number, digits = 0) =>
		v
			.toLocaleString(lang === 'de' ? 'de-DE' : 'en-GB', {
				minimumFractionDigits: digits,
				maximumFractionDigits: digits,
				signDisplay: digits ? 'exceptZero' : 'auto'
			})
			.replace('-', '−')
	);

	let feature = $state<Feature>('colour');
	let size = $state<(typeof SET_SIZES)[number]>(10);
	let display = $state<Display | null>(null);
	let answer = $state<{ quarter: Quarter; ms: number; correct: boolean } | null>(null);
	let trials = $state<Trial[]>([]);
	let shownAt = 0;

	function show() {
		display = makeDisplay(feature, size);
		answer = null;
		// Time from the first frame that shows the dots.
		requestAnimationFrame(() => (shownAt = performance.now()));
	}
	function pick(q: Quarter) {
		if (!display || answer) return;
		const ms = Math.round(performance.now() - shownAt);
		const correct = q === display.quarter;
		answer = { quarter: q, ms, correct };
		trials.push({ feature: display.feature, size: display.size, ms, correct });
	}
	function onkey(e: KeyboardEvent, q: Quarter) {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			pick(q);
		}
	}
	// A new setting clears the display, so a running trial never mixes two settings.
	$effect(() => {
		void feature;
		void size;
		display = null;
		answer = null;
	});

	const table = $derived(summary(trials));
	const any = $derived(trials.length > 0);
	const FILL = { robin: 'var(--series-1)', redstart: 'var(--series-2)' };
	const MARGIN = { top: 8, right: 8, bottom: 8, left: 8 };
</script>

<div class="lesson">
	<div class="controls">
		<SegmentedControl
			label={s.feature}
			options={FEATURES.map((f) => ({ value: f, label: s.names[f] }))}
			bind:value={feature}
		/>
		<SegmentedControl
			label={s.dots}
			options={SET_SIZES.map((n) => ({ value: n, label: String(n) }))}
			bind:value={size}
		/>
	</div>

	<p class="task">{display ? s.task[display.feature] : s.ready}</p>

	<Chart
		height={300}
		margin={MARGIN}
		label={display ? s.alt(display.size, s.names[display.feature].toLowerCase()) : s.altIdle}
	>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = linear([0, COLS], [0, w])}
			{@const y = linear([0, ROWS], [0, h])}
			<rect width={w} height={h} class="frame" />
			<line x1={w / 2} x2={w / 2} y1={0} y2={h} class="divider" />
			<line x1={0} x2={w} y1={h / 2} y2={h / 2} class="divider" />
			{#if display}
				<Points
					data={display.dots.map((d) => ({
						x: d.x,
						y: d.y,
						color: FILL[d.hue],
						shape: d.shape
					}))}
					xScale={x}
					yScale={y}
					r={Math.max(4, Math.min(7, w / 70))}
				/>
				{#if answer}
					{@const t = display.dots.find((d) => d.target)!}
					<circle cx={x(t.x)} cy={y(t.y)} r={16} class="ring" />
				{/if}
				{#each QUARTERS as q, i (q)}
					<rect
						x={i % 2 ? w / 2 : 0}
						y={i < 2 ? 0 : h / 2}
						width={w / 2}
						height={h / 2}
						class="quarter"
						class:chosen={answer?.quarter === q}
						role="button"
						tabindex={answer ? -1 : 0}
						aria-label={s.quarters[q]}
						onclick={() => pick(q)}
						onkeydown={(e) => onkey(e, q)}
					/>
				{/each}
			{/if}
		{/snippet}
	</Chart>

	<div class="row">
		<Button variant="primary" onclick={show} disabled={!!display && !answer}>
			{display ? s.next : s.start}
		</Button>
		<p class="feedback" aria-live="polite">
			{#if answer && display}
				{answer.correct ? s.right(answer.ms) : s.wrong(s.quarters[display.quarter])}
			{/if}
		</p>
	</div>

	<!-- svelte-ignore a11y_no_noninteractive_tabindex (scrollable region must be focusable) -->
	<div class="table" role="region" aria-label={s.table} tabindex="0">
		{#if any}
			<table>
				<caption>{s.table}</caption>
				<thead>
					<tr>
						<th scope="col"></th>
						{#each SET_SIZES as n (n)}<th scope="col">{n} {s.dots}</th>{/each}
						<th scope="col">{s.perDot}</th>
					</tr>
				</thead>
				<tbody>
					{#each FEATURES as f (f)}
						{@const slope = perDot(table[f])}
						<tr>
							<th scope="row">{s.names[f]}</th>
							{#each SET_SIZES as n (n)}
								{@const c = table[f][n]}
								<td class="tabular">
									{c.ms === null ? '–' : `${num(c.ms)} ${s.ms}`}
									{#if c.wrong}<span class="muted">({s.wrongN(c.wrong)})</span>{/if}
								</td>
							{/each}
							<td class="tabular">{slope === null ? '–' : `${num(slope, 1)} ${s.ms}`}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{:else}
			<p class="muted">{s.empty}</p>
		{/if}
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
		gap: 0.5rem 1.25rem;
	}
	.task {
		min-height: 1.5em;
		margin: 0.75rem 0 0.5rem;
		font-weight: 600;
	}
	.frame {
		fill: none;
		stroke: var(--border);
	}
	.divider {
		stroke: var(--border);
		stroke-dasharray: 4 4;
	}
	.quarter {
		fill: transparent;
		cursor: pointer;
		outline: none;
	}
	.quarter:focus-visible {
		stroke: var(--accent);
		stroke-width: 3;
	}
	.quarter.chosen {
		stroke: var(--ink);
		stroke-width: 2;
		stroke-dasharray: 6 4;
	}
	.ring {
		fill: none;
		stroke: var(--ink);
		stroke-width: 2.5;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
		margin-top: 0.75rem;
	}
	.feedback {
		margin: 0;
		min-height: 1.5em;
	}
	.table {
		overflow-x: auto;
		margin-top: 0.75rem;
		min-height: 7.5rem;
	}
	table {
		border-collapse: collapse;
	}
	caption {
		text-align: left;
		font-size: 0.9rem;
		color: var(--muted);
		padding-bottom: 0.25rem;
	}
	th,
	td {
		white-space: nowrap;
		text-align: right;
		padding: 0.15rem 0.6rem;
		font-weight: normal;
		border-bottom: 1px solid var(--border);
	}
	th[scope='row'] {
		text-align: left;
		font-weight: 600;
	}
	.muted {
		color: var(--muted);
		margin: 0;
	}
</style>
