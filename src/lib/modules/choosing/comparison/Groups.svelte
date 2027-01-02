<!-- Two groupings: six species by age, as grouped bars, stacked bars or a dot plot. Three questions
     ask for a species; you click its column (or row), and the feedback gives the numbers. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisBand from '#lib/viz/AxisBand.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import { band, linear, vegaAxis } from '#lib/viz/scales.ts';
	import { AGE_COUNTS, AGE_SPECIES, QUESTIONS, answer, type AgeCounts } from './ages.ts';

	type View = 'group' | 'stack' | 'dots';
	type Code = (typeof AGE_SPECIES)[number];
	const NAMES: Record<'en' | 'de', Record<Code, string>> = {
		en: {
			BLUTI: 'Blue Tit',
			DUNNO: 'Dunnock',
			GOLDC: 'Goldcrest',
			GRETI: 'Great Tit',
			ROBIN: 'Robin',
			WREN: 'Wren'
		},
		de: {
			BLUTI: 'Blaumeise',
			DUNNO: 'Heckenbraunelle',
			GOLDC: 'Wintergoldhähnchen',
			GRETI: 'Kohlmeise',
			ROBIN: 'Rotkehlchen',
			WREN: 'Zaunkönig'
		}
	};
	const S = {
		en: {
			view: 'Chart',
			views: { group: 'Grouped', stack: 'Stacked', dots: 'Dots' },
			adult: 'adult',
			firstYear: 'first-year',
			legend: {
				group: ['adults: the left bar', 'first-years: the right bar'],
				stack: ['adults: the bottom segment', 'first-years: the top segment'],
				dots: ['adults: circle', 'first-years: square']
			},
			count: 'captures',
			questions: {
				moreAdults: 'Which species has more adults than first-years? Click it.',
				most: 'Which species was caught most often, both ages together? Click it.',
				closest: 'In which species are adults and first-years closest in number? Click it.'
			},
			alt: (v: string) =>
				`Captures of six species by age, ${v}. Each species is a button: pick the one the question asks for.`,
			altView: {
				group: 'as grouped bars, adults left, first-years right',
				stack: 'as stacked bars, adults at the bottom, first-years on top',
				dots: 'as a dot plot, one row per species, a circle for the adults and a square for the first-years'
			},
			label: (c: AgeCounts, name: string) =>
				`${name}: ${c.adult} adults, ${c.firstYear} first-years, ${c.total} in all`,
			right: (c: AgeCounts, name: string) =>
				`Right: ${name}, ${c.adult} adults and ${c.firstYear} first-years, ${c.total} in all.`,
			wrong: (c: AgeCounts, name: string, want: AgeCounts, wantName: string) =>
				`Not quite: ${name} has ${c.adult} adults and ${c.firstYear} first-years (${c.total}). The answer is ${wantName}: ${want.adult} and ${want.firstYear} (${want.total}).`,
			next: 'Next question'
		},
		de: {
			view: 'Diagramm',
			views: { group: 'Gruppiert', stack: 'Gestapelt', dots: 'Punkte' },
			adult: 'Altvogel',
			firstYear: 'diesjährig',
			legend: {
				group: ['Altvögel: der linke Balken', 'Diesjährige: der rechte Balken'],
				stack: ['Altvögel: das untere Segment', 'Diesjährige: das obere Segment'],
				dots: ['Altvögel: Kreis', 'Diesjährige: Quadrat']
			},
			count: 'Fänge',
			questions: {
				moreAdults: 'Bei welcher Art gibt es mehr Altvögel als Diesjährige? Klicke sie an.',
				most: 'Welche Art wurde am häufigsten gefangen, beide Altersklassen zusammen? Klicke sie an.',
				closest:
					'Bei welcher Art liegen Altvögel und Diesjährige am nächsten beieinander? Klicke sie an.'
			},
			alt: (v: string) =>
				`Fänge von sechs Arten nach Alter, ${v}. Jede Art ist eine Schaltfläche: Wähle die, nach der die Frage fragt.`,
			altView: {
				group: 'als gruppierte Balken, Altvögel links, Diesjährige rechts',
				stack: 'als gestapelte Balken, Altvögel unten, Diesjährige oben',
				dots: 'als Punktdiagramm, eine Zeile pro Art, ein Kreis für die Altvögel und ein Quadrat für die Diesjährigen'
			},
			label: (c: AgeCounts, name: string) =>
				`${name}: ${c.adult} Altvögel, ${c.firstYear} Diesjährige, ${c.total} insgesamt`,
			right: (c: AgeCounts, name: string) =>
				`Richtig: ${name}, ${c.adult} Altvögel und ${c.firstYear} Diesjährige, ${c.total} insgesamt.`,
			wrong: (c: AgeCounts, name: string, want: AgeCounts, wantName: string) =>
				`Nicht ganz: ${name} hat ${c.adult} Altvögel und ${c.firstYear} Diesjährige (${c.total}). Gesucht ist ${wantName}: ${want.adult} und ${want.firstYear} (${want.total}).`,
			next: 'Nächste Frage'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const name = (c: AgeCounts) => NAMES[lang][c.code];

	let view = $state<View>('group');
	let q = $state(0);
	let pick = $state<AgeCounts | null>(null);
	const question = $derived(QUESTIONS[q % QUESTIONS.length]);
	const wanted = $derived(answer(question));

	function choose(c: AgeCounts) {
		if (!pick) pick = c;
	}
	function onkey(e: KeyboardEvent, c: AgeCounts) {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			choose(c);
		}
	}
	function next() {
		pick = null;
		q++;
	}
	const sign = (c: AgeCounts) =>
		!pick ? null : c.code === wanted.code ? '✓' : c.code === pick.code ? '✗' : null;

	const codes = [...AGE_SPECIES];
	const maxOne = Math.max(...AGE_COUNTS.map((c) => Math.max(c.adult, c.firstYear)));
	const maxTotal = Math.max(...AGE_COUNTS.map((c) => c.total));
	const legend = $derived(
		s.legend[view].map((label, i) => ({
			label,
			color: `var(--series-${i + 1})`,
			kind: (view !== 'dots' ? 'swatch' : i === 0 ? 'dot' : 'square') as 'dot' | 'swatch' | 'square'
		}))
	);
</script>

<div class="lesson">
	<SegmentedControl
		label={s.view}
		options={(['group', 'stack', 'dots'] as const).map((v) => ({ value: v, label: s.views[v] }))}
		bind:value={view}
	/>

	<p class="task" aria-live="polite">{s.questions[question]}</p>

	<Legend items={legend} />

	<Chart
		height={view === 'dots' ? 300 : 340}
		margin={view === 'dots'
			? { top: 8, right: 28, bottom: 44, left: 64 }
			: { top: 18, right: 12, bottom: 40, left: 52 }}
		label={s.alt(s.altView[view])}
	>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{#if view === 'dots'}
				{@const ax = vegaAxis([0, maxOne], w)}
				{@const y = band(codes, [0, h], { padding: 0.2 })}
				{@const x = linear(ax.domain, [0, w])}
				<AxisX scale={x} innerHeight={h} tickValues={ax.ticks} label={s.count} grid />
				{#each AGE_COUNTS as c (c.code)}
					{@const cy = (y(c.code) ?? 0) + y.bandwidth() / 2}
					{@const m = sign(c)}
					<g
						class="hit"
						class:picked={pick?.code === c.code || m === '✓'}
						role="button"
						tabindex="0"
						aria-label={s.label(c, name(c))}
						onclick={() => choose(c)}
						onkeydown={(e) => onkey(e, c)}
					>
						<rect class="area" x={0} y={y(c.code)} width={w} height={y.bandwidth()} />
						<line
							class="stem"
							x1={x(Math.min(c.adult, c.firstYear))}
							x2={x(Math.max(c.adult, c.firstYear))}
							y1={cy}
							y2={cy}
						/>
						<circle class="a" cx={x(c.adult)} {cy} r="6" />
						<rect class="f" x={x(c.firstYear) - 5.5} y={cy - 5.5} width="11" height="11" />
						{#if m}
							<text x={x(Math.max(c.adult, c.firstYear)) + 16} y={cy} dy="0.32em" class="sign">
								{m}
							</text>
						{/if}
					</g>
				{/each}
				<AxisBand scale={y} orient="left" />
			{:else}
				{@const ax = vegaAxis([0, view === 'group' ? maxOne : maxTotal], h)}
				{@const x = band(codes, [0, w], { padding: 0.2 })}
				{@const y = linear(ax.domain, [h, 0])}
				<AxisY scale={y} innerWidth={w} tickValues={ax.ticks} label={s.count} grid />
				{#each AGE_COUNTS as c (c.code)}
					{@const x0 = x(c.code) ?? 0}
					{@const bw = x.bandwidth()}
					{@const m = sign(c)}
					{@const top = view === 'group' ? Math.max(c.adult, c.firstYear) : c.total}
					<g
						class="hit"
						class:picked={pick?.code === c.code || m === '✓'}
						role="button"
						tabindex="0"
						aria-label={s.label(c, name(c))}
						onclick={() => choose(c)}
						onkeydown={(e) => onkey(e, c)}
					>
						<rect class="area" x={x0} y={0} width={bw} height={h} />
						{#if view === 'group'}
							<rect class="a" x={x0} y={y(c.adult)} width={bw / 2} height={h - y(c.adult)} />
							<rect
								class="f"
								x={x0 + bw / 2}
								y={y(c.firstYear)}
								width={bw / 2}
								height={h - y(c.firstYear)}
							/>
						{:else}
							<rect class="a" x={x0} y={y(c.adult)} width={bw} height={h - y(c.adult)} />
							<rect class="f" x={x0} y={y(c.total)} width={bw} height={y(c.adult) - y(c.total)} />
						{/if}
						{#if m}
							<text x={x0 + bw / 2} y={y(top) - 6} class="sign">{m}</text>
						{/if}
					</g>
				{/each}
				<AxisBand scale={x} innerHeight={h} />
			{/if}
		{/snippet}
	</Chart>

	<div class="after">
		<p class="feedback" aria-live="polite">
			{#if pick}
				{pick.code === wanted.code
					? s.right(pick, name(pick))
					: s.wrong(pick, name(pick), wanted, name(wanted))}
			{/if}
		</p>
		<Button variant="primary" onclick={next} disabled={!pick}>{s.next}</Button>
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
	.task {
		margin: 0.75rem 0 0.25rem;
		font-weight: 600;
	}
	.hit {
		cursor: pointer;
		outline: none;
	}
	.area {
		fill: transparent;
	}
	.hit:hover .area,
	.hit:focus-visible .area {
		fill: var(--ink);
		fill-opacity: 0.06;
	}
	.hit:focus-visible .area {
		stroke: var(--ink);
		stroke-width: 1.5;
	}
	.a {
		fill: var(--series-1);
	}
	.f {
		fill: var(--series-2);
	}
	.stem {
		stroke: var(--muted);
		stroke-width: 1.5;
	}
	/* The answer and your pick get an outline and a sign (✓ / ✗): never colour alone. */
	.picked .a,
	.picked .f {
		stroke: var(--ink);
		stroke-width: 2;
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
</style>
