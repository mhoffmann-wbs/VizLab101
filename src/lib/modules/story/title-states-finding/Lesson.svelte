<!-- One chart, six titles. The chart (captures per month by migration strategy) never changes; you
     pick the title it goes out with. A finding moves the label into the subtitle; the verdict says
     whether the chart shows what the title says, with the numbers. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Line from '#lib/viz/Line.svelte';
	import Points from '#lib/viz/Points.svelte';
	import { linear } from '#lib/viz/scales.ts';
	import { LABEL, MONTHS, STRATEGIES, TITLES, type Strategy, type Verdict } from './titles.ts';

	const S = {
		en: {
			pick: 'Pick a title for the chart',
			strategy: {
				'long-distance': 'long-distance',
				resident: 'resident',
				'short-distance': 'short-distance'
			} as Record<Strategy, string>,
			verdict: {
				label: 'A label',
				finding: 'A finding the chart shows',
				'not-shown': 'A claim the chart can’t show',
				contradicted: 'A reading the chart contradicts'
			} as Record<Verdict, string>,
			yLabel: 'captures',
			months: ['', '', '', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
			alt: 'Line chart of captures per month, March to November 2026, one line per migration strategy. Short-distance migrants peak in April (444) and October (1,338); long-distance migrants in May (356) and August (601); residents stay below 90 in every month.'
		},
		de: {
			pick: 'Wähle einen Titel für das Diagramm',
			strategy: {
				'long-distance': 'Langstrecke',
				resident: 'Standvogel',
				'short-distance': 'Kurzstrecke'
			} as Record<Strategy, string>,
			verdict: {
				label: 'Eine Beschriftung',
				finding: 'Eine Aussage, die das Diagramm zeigt',
				'not-shown': 'Eine Behauptung, die das Diagramm nicht zeigen kann',
				contradicted: 'Eine Lesart, der das Diagramm widerspricht'
			} as Record<Verdict, string>,
			yLabel: 'Fänge',
			months: ['', '', '', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov'],
			alt: 'Liniendiagramm der Fänge pro Monat, März bis November 2026, eine Linie pro Zugstrategie. Kurzstreckenzieher haben ihre Spitzen im April (444) und Oktober (1.338), Langstreckenzieher im Mai (356) und August (601); Standvögel bleiben in jedem Monat unter 90.'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	// The order and colours of choosing/composition: one colour per strategy, each line named.
	const COLOR: Record<Strategy, string> = {
		'long-distance': 'var(--series-1)',
		resident: 'var(--series-2)',
		'short-distance': 'var(--series-3)'
	};
	const INK: Record<Strategy, string> = {
		'long-distance': 'var(--series-1-ink)',
		resident: 'var(--series-2-ink)',
		'short-distance': 'var(--ink)'
	};
	const lines = Object.fromEntries(
		STRATEGIES.map((st) => [st, MONTHS.map((m) => ({ x: m.month, y: m.n[st] }))])
	) as Record<Strategy, { x: number; y: number }[]>;

	let picked = $state('label');
	const title = $derived(TITLES.find((t) => t.id === picked)!);
	const MARGIN = { top: 12, right: 16, bottom: 32, left: 56 };
</script>

<div class="lesson">
	<fieldset>
		<legend>{s.pick}</legend>
		{#each TITLES as t (t.id)}
			<label class:on={picked === t.id}>
				<input type="radio" name="title-states-finding" value={t.id} bind:group={picked} />
				{t.text[lang]}
			</label>
		{/each}
	</fieldset>

	<figure>
		<figcaption>
			<span class="title">{title.text[lang]}</span>
			{#if title.verdict !== 'label'}
				<span class="subtitle">{LABEL[lang]}</span>
			{/if}
		</figcaption>
		<Chart height={280} margin={MARGIN} label={s.alt}>
			{#snippet children({ innerWidth: w, innerHeight: h })}
				{@const x = linear([2.6, 11.4], [0, w])}
				{@const y = linear([0, 1400], [h, 0])}
				<AxisY
					scale={y}
					innerWidth={w}
					tickValues={[0, 200, 400, 600, 800, 1000, 1200, 1400]}
					format={(v) => v.toLocaleString(lang === 'de' ? 'de-DE' : 'en-GB')}
					label={s.yLabel}
					grid
				/>
				<AxisX
					scale={x}
					innerHeight={h}
					tickValues={MONTHS.map((m) => m.month)}
					format={(m) => s.months[m]}
				/>
				{#each STRATEGIES as st (st)}
					{@const top = lines[st].reduce((a, p) => (p.y > a.y ? p : a))}
					<Line points={lines[st]} xScale={x} yScale={y} color={COLOR[st]} width={2} />
					<Points data={lines[st]} xScale={x} yScale={y} color={COLOR[st]} r={3} />
					<!-- Each line named at its peak, so colour is not the only signal. -->
					<text
						class="name"
						x={x(top.x) + (top.x === 10 ? -8 : 8)}
						y={y(top.y) - 6}
						text-anchor={top.x === 10 ? 'end' : 'start'}
						style:fill={INK[st]}
					>
						{s.strategy[st]}
					</text>
				{/each}
			{/snippet}
		</Chart>
	</figure>

	<div class="verdict {title.verdict}" aria-live="polite">
		<p class="kind">
			<span aria-hidden="true">
				{title.verdict === 'finding' ? '✓' : title.verdict === 'label' ? '–' : '✗'}
			</span>
			{s.verdict[title.verdict]}
		</p>
		<p>{title.why[lang]}</p>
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
	fieldset {
		border: 0;
		margin: 0 0 1rem;
		padding: 0;
		display: grid;
		gap: 0.35rem;
	}
	legend {
		font-weight: 600;
		margin-bottom: 0.4rem;
	}
	label {
		display: flex;
		gap: 0.5rem;
		align-items: baseline;
		padding: 0.3rem 0.5rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		cursor: pointer;
	}
	label.on {
		border-color: var(--accent);
		background: var(--surface-2);
	}
	figure {
		margin: 0;
	}
	figcaption {
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
		margin-bottom: 0.5rem;
	}
	.title {
		font-size: 1.1rem;
		font-weight: 700;
	}
	.subtitle {
		color: var(--muted);
		font-size: 0.9rem;
	}
	.name {
		font-size: 0.85rem;
		font-weight: 700;
		paint-order: stroke;
		stroke: var(--surface);
		stroke-width: 3;
	}
	.verdict {
		margin-top: 0.75rem;
		padding: 0.6rem 0.8rem;
		border-left: 4px solid var(--border);
		background: var(--surface-2);
		border-radius: var(--radius);
	}
	.verdict p {
		margin: 0.25rem 0;
	}
	.verdict.finding {
		border-left-color: var(--good);
	}
	.verdict.not-shown,
	.verdict.contradicted {
		border-left-color: var(--critical);
	}
	.kind {
		font-weight: 700;
	}
</style>
