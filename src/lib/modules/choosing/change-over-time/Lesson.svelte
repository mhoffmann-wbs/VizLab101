<!-- Captures per day through the season in three views: the raw line, a centred 7-day mean, and that mean
     per migration strategy. Pick a question, switch the view as you like, and pick the day that answers
     it (pointer: click; keyboard: arrows move a cursor, Enter picks). Each question is answered at a
     glance by a different view; the verdict says which one and why. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Line from '#lib/viz/Line.svelte';
	import { linear } from '#lib/viz/scales.ts';
	import {
		DAYS,
		KINDS,
		MONTH_STARTS,
		QUESTIONS,
		SMOOTH,
		SMOOTH_BY,
		STRATEGIES,
		TOTAL,
		VIEWS,
		VIEW_NAMES,
		dateLabel,
		isRight,
		monthLabel,
		type Kind,
		type Strategy,
		type View
	} from './days.ts';

	const fmt = (v: number) => v.toFixed(1);
	const S = {
		en: {
			kind: 'Question',
			view: 'View',
			hint: 'Click the day that answers the question. With the keyboard: focus the chart, move with ← → (Page Up/Down: a week), press Enter to pick. Switch the view first if it helps.',
			right: 'Right.',
			wrong: 'Not this day.',
			picked: (d: string) => `You picked ${d}.`,
			used: (v: string, best: string) =>
				v === best
					? `You answered with the view “${v}”: the view for this question.`
					: `You answered with the view “${v}”; the view “${best}” answers it at a glance.`,
			strategy: {
				'long-distance': 'long-distance',
				resident: 'resident',
				'short-distance': 'short-distance'
			} as Record<Strategy, string>,
			perDay: 'birds per day',
			mean: '7-day mean, birds per day',
			readout: (i: number, view: View) => {
				const d = dateLabel(i, 'en');
				if (view === 'day') return `${d}: ${TOTAL[i]} birds`;
				if (view === 'smooth')
					return SMOOTH[i] === null
						? `${d}: no 7-day mean (the window runs past the season)`
						: `${d}: 7-day mean ${fmt(SMOOTH[i]!)} (that day: ${TOTAL[i]})`;
				return SMOOTH[i] === null
					? `${d}: no 7-day mean (the window runs past the season)`
					: `${d}: ` +
							STRATEGIES.map((s) => `${S.en.strategy[s]} ${fmt(SMOOTH_BY[s][i]!)}`).join(', ');
			},
			alt: (v: string) =>
				`Captures per day at Skerryholm, 15 March to 15 November 2026, view: ${v}. A cursor moves from day to day; any day can be picked as an answer.`,
			cursor: 'Day cursor',
			score: (n: number, of: number) => `${n} of ${of} questions answered with the right day.`
		},
		de: {
			kind: 'Frage',
			view: 'Ansicht',
			hint: 'Klicke den Tag an, der die Frage beantwortet. Mit der Tastatur: Fokus aufs Diagramm, mit ← → bewegen (Bild auf/ab: eine Woche), mit Enter wählen. Wechsle vorher die Ansicht, wenn es hilft.',
			right: 'Richtig.',
			wrong: 'Nicht dieser Tag.',
			picked: (d: string) => `Du hast den ${d} gewählt.`,
			used: (v: string, best: string) =>
				v === best
					? `Du hast mit der Ansicht „${v}“ geantwortet: die Ansicht für diese Frage.`
					: `Du hast mit der Ansicht „${v}“ geantwortet; die Ansicht „${best}“ beantwortet sie auf einen Blick.`,
			strategy: {
				'long-distance': 'Langstrecke',
				resident: 'Standvogel',
				'short-distance': 'Kurzstrecke'
			} as Record<Strategy, string>,
			perDay: 'Vögel pro Tag',
			mean: '7-Tage-Mittel, Vögel pro Tag',
			readout: (i: number, view: View) => {
				const d = dateLabel(i, 'de');
				const de = (v: number) => fmt(v).replace('.', ',');
				if (view === 'day') return `${d}: ${TOTAL[i]} Vögel`;
				if (view === 'smooth')
					return SMOOTH[i] === null
						? `${d}: kein 7-Tage-Mittel (das Fenster reicht über die Saison hinaus)`
						: `${d}: 7-Tage-Mittel ${de(SMOOTH[i]!)} (an dem Tag: ${TOTAL[i]})`;
				return SMOOTH[i] === null
					? `${d}: kein 7-Tage-Mittel (das Fenster reicht über die Saison hinaus)`
					: `${d}: ` +
							STRATEGIES.map((s) => `${S.de.strategy[s]} ${de(SMOOTH_BY[s][i]!)}`).join(', ');
			},
			alt: (v: string) =>
				`Fänge pro Tag auf Skerryholm, 15. März bis 15. November 2026, Ansicht: ${v}. Ein Cursor wandert von Tag zu Tag; jeder Tag lässt sich als Antwort wählen.`,
			cursor: 'Tages-Cursor',
			score: (n: number, of: number) => `${n} von ${of} Fragen mit dem richtigen Tag beantwortet.`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let kind = $state<Kind>('peak');
	let view = $state<View>('day');
	let cursor = $state<number | null>(null);
	let answers = $state<Partial<Record<Kind, { day: number; view: View }>>>({});
	const q = $derived(QUESTIONS.find((x) => x.kind === kind)!);
	const answer = $derived(answers[kind]);
	const score = $derived(QUESTIONS.filter((x) => isRight(x, answers[x.kind]?.day)).length);
	const done = $derived(Object.keys(answers).length);

	const COLOR: Record<Strategy, string> = {
		'long-distance': 'var(--series-1)',
		resident: 'var(--series-2)',
		'short-distance': 'var(--series-3)'
	};
	const LAST = DAYS.length - 1;
	const pts = (vs: (number | null)[]) => vs.flatMap((y, x) => (y === null ? [] : [{ x, y }]));
	const DAY_PTS = pts(TOTAL);
	const SMOOTH_PTS = pts(SMOOTH);
	const BY_PTS = Object.fromEntries(STRATEGIES.map((st) => [st, pts(SMOOTH_BY[st])])) as Record<
		Strategy,
		{ x: number; y: number }[]
	>;
	// Each strategy's label sits at its highest point.
	const PEAKS = Object.fromEntries(
		STRATEGIES.map((st) => [st, BY_PTS[st].reduce((a, p) => (p.y > a.y ? p : a))])
	) as Record<Strategy, { x: number; y: number }>;

	const yMax = $derived(view === 'day' ? 300 : 100);
	const yTicks = $derived(
		view === 'day' ? [0, 50, 100, 150, 200, 250, 300] : [0, 20, 40, 60, 80, 100]
	);

	function pick(i: number) {
		answers[kind] = { day: i, view };
	}
	function onkey(e: KeyboardEvent) {
		const step: Record<string, number> = {
			ArrowRight: 1,
			ArrowLeft: -1,
			PageDown: 7,
			PageUp: -7
		};
		const c = cursor ?? 0;
		if (e.key in step) cursor = Math.max(0, Math.min(LAST, c + step[e.key]));
		else if (e.key === 'Home') cursor = 0;
		else if (e.key === 'End') cursor = LAST;
		else if (e.key === 'Enter' || e.key === ' ') {
			if (cursor === null) cursor = 0;
			pick(cursor);
		} else return;
		e.preventDefault();
	}
	function dayAt(e: PointerEvent | MouseEvent, w: number) {
		const r = (e.currentTarget as SVGRectElement).getBoundingClientRect();
		const px = ((e.clientX - r.left) / r.width) * w;
		return Math.max(0, Math.min(LAST, Math.round((px / w) * LAST)));
	}
	const MARGIN = { top: 12, right: 16, bottom: 44, left: 56 };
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
		label={s.view}
		options={VIEWS.map((v) => ({ value: v, label: VIEW_NAMES[v][lang] }))}
		bind:value={view}
	/>

	<p class="readout" aria-hidden="true">{cursor === null ? ' ' : s.readout(cursor, view)}</p>
	<Chart height={300} margin={MARGIN} label={s.alt(VIEW_NAMES[view][lang])}>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = linear([0, LAST], [0, w])}
			{@const y = linear([0, yMax], [h, 0])}
			<AxisY
				scale={y}
				innerWidth={w}
				tickValues={yTicks}
				label={view === 'day' ? s.perDay : s.mean}
				grid
			/>
			<AxisX
				scale={x}
				innerHeight={h}
				tickValues={MONTH_STARTS}
				format={(i) => monthLabel(i, lang)}
			/>
			{#if view === 'day'}
				<Line points={DAY_PTS} xScale={x} yScale={y} width={1.25} />
			{:else if view === 'smooth'}
				<Line points={SMOOTH_PTS} xScale={x} yScale={y} />
			{:else}
				{#each STRATEGIES as st (st)}
					<Line points={BY_PTS[st]} xScale={x} yScale={y} color={COLOR[st]} />
					<text class="direct" x={x(PEAKS[st].x)} y={y(PEAKS[st].y) - 8} text-anchor="middle">
						{s.strategy[st]}
					</text>
				{/each}
			{/if}
			{#if answer}
				<line class="picked" x1={x(answer.day)} x2={x(answer.day)} y1={0} y2={h} />
			{/if}
			{#if cursor !== null}
				<line class="cursor" x1={x(cursor)} x2={x(cursor)} y1={0} y2={h} />
			{/if}
			<rect
				class="hit"
				x={0}
				y={0}
				width={w}
				height={h}
				role="slider"
				tabindex="0"
				aria-label={s.cursor}
				aria-valuemin={0}
				aria-valuemax={LAST}
				aria-valuenow={cursor ?? 0}
				aria-valuetext={s.readout(cursor ?? 0, view)}
				onpointermove={(e) => (cursor = dayAt(e, w))}
				onclick={(e) => {
					cursor = dayAt(e, w);
					pick(cursor);
				}}
				onkeydown={onkey}
			/>
		{/snippet}
	</Chart>
	{#if view === 'strategy'}
		<Legend items={STRATEGIES.map((st) => ({ label: s.strategy[st], color: COLOR[st] }))} />
	{/if}
	<p class="muted hint">{s.hint}</p>

	<div class="verdict" aria-live="polite">
		{#if answer}
			{@const ok = isRight(q, answer.day)}
			<p>
				<strong><span aria-hidden="true">{ok ? '✓' : '✗'}</span> {ok ? s.right : s.wrong}</strong>
				{s.picked(dateLabel(answer.day, lang))}
				{q.why[lang]}
			</p>
			<p>{s.used(VIEW_NAMES[answer.view][lang], VIEW_NAMES[q.best][lang])}</p>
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
	.readout {
		min-height: 1.5em;
		margin: 0.75rem 0 0;
		font-variant-numeric: tabular-nums;
	}
	.hit {
		fill: transparent;
		cursor: crosshair;
	}
	.hit:focus-visible {
		outline: none;
		stroke: var(--ink);
		stroke-width: 2;
	}
	.cursor {
		stroke: var(--ink);
		stroke-width: 1;
		pointer-events: none;
	}
	/* Your pick: a dashed rule, never colour alone. */
	.picked {
		stroke: var(--ink);
		stroke-width: 2;
		stroke-dasharray: 5 3;
		pointer-events: none;
	}
	.direct {
		font-size: 0.8rem;
		fill: var(--ink);
		paint-order: stroke;
		stroke: var(--surface);
		stroke-width: 3;
		pointer-events: none;
	}
	.hint {
		font-size: 0.9rem;
		margin: 0.5rem 0 0;
	}
	.verdict {
		min-height: 6rem;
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
