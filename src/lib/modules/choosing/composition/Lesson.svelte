<!-- Captures per month by migration strategy, in three layouts: stacked counts, 100 % stacked, grouped.
     Pick a question, switch the layout as you like, and click the month that answers it. Each question
     is answered at a glance by a different layout; the verdict says which one and why. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisBand from '#lib/viz/AxisBand.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Rects, { type RectDatum } from '#lib/viz/Rects.svelte';
	import { band, linear } from '#lib/viz/scales.ts';
	import {
		KINDS,
		LAYOUTS,
		LAYOUT_NAMES,
		MONTHS,
		MONTH_NAMES,
		QUESTIONS,
		STRATEGIES,
		share,
		type Kind,
		type Layout,
		type Month,
		type Strategy
	} from './months.ts';

	const S = {
		en: {
			kind: 'Question',
			layout: 'Layout',
			hint: 'Click the month (or focus it and press Enter) that answers the question. Switch the layout first if it helps.',
			right: 'Right.',
			wrong: 'Not this month.',
			used: (l: string, best: string) =>
				l === best
					? `You answered with the ${l} bars: the layout for this question.`
					: `You answered with the ${l} bars; the ${best} bars answer it at a glance.`,
			strategy: {
				'long-distance': 'long-distance',
				resident: 'resident',
				'short-distance': 'short-distance'
			} as Record<Strategy, string>,
			count: 'birds',
			shareAxis: 'share',
			month: 'month',
			bar: (m: Month, name: string, layout: Layout) =>
				`${name}: ` +
				STRATEGIES.map((st) =>
					layout === 'fill'
						? `${S.en.strategy[st]} ${Math.round(share(m, st) * 100)} %`
						: `${S.en.strategy[st]} ${m.n[st]}`
				).join(', ') +
				(layout === 'stacked' ? `; ${m.total} in all` : ''),
			alt: (layout: string) =>
				`Captures per month, March to November, by migration strategy, as ${layout} bars. Each month can be picked as an answer.`,
			score: (n: number, of: number) => `${n} of ${of} questions answered with the right month.`
		},
		de: {
			kind: 'Frage',
			layout: 'Anordnung',
			hint: 'Klicke den Monat an (oder fokussiere ihn und drücke Enter), der die Frage beantwortet. Wechsle vorher die Anordnung, wenn es hilft.',
			right: 'Richtig.',
			wrong: 'Nicht dieser Monat.',
			used: (l: string, best: string) =>
				l === best
					? `Du hast mit den Balken „${l}“ geantwortet: die Anordnung für diese Frage.`
					: `Du hast mit den Balken „${l}“ geantwortet; die Balken „${best}“ beantworten sie auf einen Blick.`,
			strategy: {
				'long-distance': 'Langstrecke',
				resident: 'Standvogel',
				'short-distance': 'Kurzstrecke'
			} as Record<Strategy, string>,
			count: 'Vögel',
			shareAxis: 'Anteil',
			month: 'Monat',
			bar: (m: Month, name: string, layout: Layout) =>
				`${name}: ` +
				STRATEGIES.map((st) =>
					layout === 'fill'
						? `${S.de.strategy[st]} ${Math.round(share(m, st) * 100)} %`
						: `${S.de.strategy[st]} ${m.n[st]}`
				).join(', ') +
				(layout === 'stacked' ? `; ${m.total} insgesamt` : ''),
			alt: (layout: string) =>
				`Fänge pro Monat, März bis November, nach Zugstrategie, als Balken „${layout}“. Jeder Monat lässt sich als Antwort wählen.`,
			score: (n: number, of: number) => `${n} von ${of} Fragen mit dem richtigen Monat beantwortet.`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let kind = $state<Kind>('total');
	let layout = $state<Layout>('stacked');
	let answers = $state<Partial<Record<Kind, { month: number; layout: Layout }>>>({});
	const q = $derived(QUESTIONS.find((x) => x.kind === kind)!);
	const answer = $derived(answers[kind]);
	const score = $derived(
		QUESTIONS.filter((x) => x.right.includes(answers[x.kind]?.month ?? -1)).length
	);
	const done = $derived(Object.keys(answers).length);

	// Long-distance at the bottom, as matplotlib stacks the table's first column.
	const COLOR: Record<Strategy, string> = {
		'long-distance': 'var(--series-1)',
		resident: 'var(--series-2)',
		'short-distance': 'var(--series-3)'
	};
	const KEYS = MONTHS.map((m) => String(m.month));
	const maxPart = Math.max(...MONTHS.flatMap((m) => STRATEGIES.map((st) => m.n[st])));
	const yMax = $derived(layout === 'stacked' ? 1450 : layout === 'fill' ? 1 : maxPart * 1.05);
	const ticks = $derived(
		layout === 'stacked'
			? [0, 200, 400, 600, 800, 1000, 1200, 1400]
			: layout === 'fill'
				? [0, 0.25, 0.5, 0.75, 1]
				: [0, 200, 400, 600, 800, 1000, 1200]
	);
	const fmtTick = $derived((v: number) =>
		layout === 'fill'
			? `${Math.round(v * 100)} %`
			: v.toLocaleString(lang === 'de' ? 'de-DE' : 'en-GB')
	);

	function rects(xs: ReturnType<typeof band>): RectDatum[] {
		const out: RectDatum[] = [];
		const bw = xs.bandwidth();
		for (const m of MONTHS) {
			const x0 = xs(String(m.month))!;
			let base = 0;
			STRATEGIES.forEach((st, i) => {
				const v = layout === 'fill' ? share(m, st) : m.n[st];
				if (layout === 'grouped')
					out.push({
						x0: x0 + (i * bw) / 3,
						x1: x0 + ((i + 1) * bw) / 3,
						y0: 0,
						y1: v,
						fill: COLOR[st]
					});
				else out.push({ x0, x1: x0 + bw, y0: base, y1: base + v, fill: COLOR[st] });
				base += v;
			});
		}
		return out;
	}

	function pick(month: number) {
		answers[kind] = { month, layout };
	}
	function onkey(e: KeyboardEvent, month: number) {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			pick(month);
		}
	}
	const MARGIN = { top: 10, right: 12, bottom: 44, left: 56 };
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
	<SegmentedControl
		label={s.layout}
		options={LAYOUTS.map((l) => ({ value: l, label: LAYOUT_NAMES[l][lang] }))}
		bind:value={layout}
	/>

	<Chart height={300} margin={MARGIN} label={s.alt(LAYOUT_NAMES[layout][lang])}>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const xs = band(KEYS, [0, w], { padding: 0.2 })}
			{@const x = linear([0, w], [0, w])}
			{@const y = linear([0, yMax], [h, 0])}
			<AxisY
				scale={y}
				innerWidth={w}
				tickValues={ticks}
				format={fmtTick}
				label={layout === 'fill' ? s.shareAxis : s.count}
				grid
			/>
			<Rects data={rects(xs)} xScale={x} yScale={y} gap={0.5} />
			{#if layout === 'fill'}
				<line class="half" x1={0} x2={w} y1={y(0.5)} y2={y(0.5)} />
			{/if}
			<AxisBand
				scale={xs}
				innerHeight={h}
				format={(k) => MONTH_NAMES[Number(k)][lang]}
				label={s.month}
			/>
			{#each MONTHS as m (m.month)}
				{@const isAnswer = answer?.month === m.month}
				<rect
					class="hit"
					class:picked={isAnswer}
					x={xs(String(m.month))! - (xs.step() - xs.bandwidth()) / 2}
					y={0}
					width={xs.step()}
					height={h}
					role="button"
					tabindex="0"
					aria-pressed={isAnswer}
					aria-label={s.bar(m, MONTH_NAMES[m.month][lang], layout)}
					onclick={() => pick(m.month)}
					onkeydown={(e) => onkey(e, m.month)}
				/>
			{/each}
		{/snippet}
	</Chart>
	<Legend
		items={STRATEGIES.map((st) => ({
			label: s.strategy[st],
			color: COLOR[st],
			kind: 'swatch' as const
		}))}
	/>
	<p class="muted hint">{s.hint}</p>

	<div class="verdict" aria-live="polite">
		{#if answer}
			{@const ok = q.right.includes(answer.month)}
			<p>
				<strong><span aria-hidden="true">{ok ? '✓' : '✗'}</span> {ok ? s.right : s.wrong}</strong>
				{q.why[lang]}
			</p>
			<p>{s.used(LAYOUT_NAMES[answer.layout][lang], LAYOUT_NAMES[q.best][lang])}</p>
		{/if}
	</div>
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
	.lesson :global(.chart) {
		margin-top: 0.75rem;
	}
	.hit {
		fill: transparent;
		cursor: pointer;
	}
	.hit:hover {
		fill: var(--ink);
		fill-opacity: 0.06;
	}
	.hit:focus-visible {
		outline: none;
		stroke: var(--ink);
		stroke-width: 2;
	}
	/* Your pick: a dashed outline, never colour alone. */
	.hit.picked {
		stroke: var(--ink);
		stroke-width: 2;
		stroke-dasharray: 5 3;
	}
	.half {
		stroke: var(--ink);
		stroke-width: 1.5;
		stroke-dasharray: 4 3;
	}
	.hint {
		font-size: 0.9rem;
		margin: 0.5rem 0 0;
	}
	.verdict {
		min-height: 5rem;
		margin-top: 0.5rem;
	}
	.verdict p {
		margin: 0.35rem 0;
	}
	.score {
		min-height: 1.5em;
		margin: 0.5rem 0 0;
	}
	.muted {
		color: var(--muted);
	}
</style>
