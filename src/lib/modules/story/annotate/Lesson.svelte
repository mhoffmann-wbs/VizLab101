<!-- The season by day with three kinds of annotation you switch on one by one: a note with an arrow
     at 14 October (saying only what happened, or the context too), the median day as a reference line,
     October as a shaded span. A sentence says what each one tells your reader that the line alone
     doesn't. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Line from '#lib/viz/Line.svelte';
	import { linear } from '#lib/viz/scales.ts';
	import {
		CONTEXT,
		DAYS,
		FALL,
		FALL_TIMES_MEDIAN,
		KINDS,
		MEDIAN,
		MONTH_STARTS,
		OCTOBER_SHARE,
		OCTOBER_SPAN,
		monthLabel,
		type Kind
	} from './notes.ts';

	const S = {
		en: {
			add: 'Add',
			kind: {
				point: 'a note at 14 October',
				line: 'the median day',
				span: 'October as a span'
			} as Record<Kind, string>,
			says: 'The note says',
			saysOpts: { what: 'what happened', why: 'what happened and the context' },
			fallWhat: `14 October: ${FALL.total} birds`,
			fallWhy: 'after two days of east wind',
			median: `median day: ${MEDIAN} birds`,
			october: ['October:', `${OCTOBER_SHARE} % of`, 'the year’s birds'],
			why: {
				point: (ctx: boolean) =>
					ctx
						? `The note names the day and its number, and adds what the line can’t show: east wind on 12 and 13 October (${CONTEXT[0].windKn} and ${CONTEXT[1].windKn} knots) and poor visibility on the 14th (${CONTEXT[2].visibilityKm} km), from the weather table. It is context, not proof that the wind did it.`
						: `The note names the day and its number, so your reader doesn’t have to estimate 286 from the axis or work out the date. The arrow ties the text to the one point it is about, and the text sits where there is no data.`,
				line: `Without a reference, is 286 a lot? The median day caught ${MEDIAN} birds: the fall caught about ${FALL_TIMES_MEDIAN} times as many. A reference line turns a height into a comparison.`,
				span: `A shaded span marks a period, not a point: October held ${OCTOBER_SHARE} % of the year’s captures. Keep it light, behind the line, so it frames the data instead of covering it.`
			},
			yLabel: 'captures per day',
			alt: (on: Kind[]) =>
				`Line chart of captures per day, 15 March to 15 November 2026. Most days catch under 70 birds; 14 October stands out with 286.${on.includes('point') ? ' A note with an arrow points at 14 October.' : ''}${on.includes('line') ? ` A dashed line marks the median day, ${MEDIAN} birds.` : ''}${on.includes('span') ? ` October is shaded: ${OCTOBER_SHARE} % of the year’s captures.` : ''}`
		},
		de: {
			add: 'Füge hinzu:',
			kind: {
				point: 'eine Notiz am 14. Oktober',
				line: 'den Mediantag',
				span: 'den Oktober als Bereich'
			} as Record<Kind, string>,
			says: 'Die Notiz sagt',
			saysOpts: { what: 'was geschah', why: 'was geschah, mit Kontext' },
			fallWhat: `14. Oktober: ${FALL.total} Vögel`,
			fallWhy: 'nach zwei Tagen Ostwind',
			median: `Mediantag: ${MEDIAN} Vögel`,
			october: ['Oktober:', `${OCTOBER_SHARE} % der`, 'Vögel des Jahres'],
			why: {
				point: (ctx: boolean) =>
					ctx
						? `Die Notiz nennt den Tag und seine Zahl und ergänzt, was die Linie nicht zeigen kann: Ostwind am 12. und 13. Oktober (${CONTEXT[0].windKn} und ${CONTEXT[1].windKn} Knoten) und schlechte Sicht am 14. (${CONTEXT[2].visibilityKm} km), aus der Wettertabelle. Das ist Kontext, kein Beweis, dass der Wind es war.`
						: `Die Notiz nennt den Tag und seine Zahl, also muss dein Leser 286 nicht an der Achse schätzen oder das Datum ausrechnen. Der Pfeil verbindet den Text mit dem einen Punkt, um den es geht, und der Text steht, wo keine Daten sind.`,
				line: `Ohne Bezug: Sind 286 viel? Der Mediantag fing ${MEDIAN} Vögel, der Fall also etwa ${FALL_TIMES_MEDIAN}-mal so viele. Eine Bezugslinie macht aus einer Höhe einen Vergleich.`,
				span: `Ein schattierter Bereich markiert einen Zeitraum, keinen Punkt: Der Oktober hatte ${OCTOBER_SHARE} % der Fänge des Jahres. Halt ihn hell und hinter der Linie, damit er die Daten einrahmt, statt sie zu verdecken.`
			},
			yLabel: 'Fänge pro Tag',
			alt: (on: Kind[]) =>
				`Liniendiagramm der Fänge pro Tag, 15. März bis 15. November 2026. Die meisten Tage fangen unter 70 Vögel; der 14. Oktober ragt mit 286 heraus.${on.includes('point') ? ' Eine Notiz mit Pfeil zeigt auf den 14. Oktober.' : ''}${on.includes('line') ? ` Eine gestrichelte Linie markiert den Mediantag, ${MEDIAN} Vögel.` : ''}${on.includes('span') ? ` Der Oktober ist schattiert: ${OCTOBER_SHARE} % der Fänge des Jahres.` : ''}`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let shown = $state<Record<Kind, boolean>>({ point: false, line: false, span: false });
	let says = $state<'what' | 'why'>('what');
	let last = $state<Kind | null>(null);
	const on = $derived(KINDS.filter((k) => shown[k]));

	// Switching the note's text brings its explanation back.
	$effect(() => {
		if (says && shown.point) last = 'point';
	});

	function toggle(k: Kind) {
		shown[k] = !shown[k];
		last = shown[k] ? k : (on.at(-1) ?? null);
	}

	const points = DAYS.map((d) => ({ x: d.i, y: d.total }));
	const MEDIAN_AT = DAYS.findIndex((d) => d.date === '2026-06-05');
	const OCT_LABEL_AT = DAYS.findIndex((d) => d.date === '2026-10-17');
	const MARGIN = { top: 16, right: 16, bottom: 32, left: 52 };
</script>

<div class="lesson">
	<div class="controls">
		{#each KINDS as k (k)}
			<button type="button" aria-pressed={shown[k]} onclick={() => toggle(k)}>
				<span aria-hidden="true">{shown[k] ? '✓' : '+'}</span>
				{s.add}
				{s.kind[k]}
			</button>
		{/each}
	</div>
	{#if shown.point}
		<SegmentedControl
			label={s.says}
			options={(['what', 'why'] as const).map((v) => ({ value: v, label: s.saysOpts[v] }))}
			bind:value={says}
		/>
	{/if}

	<Chart height={320} margin={MARGIN} label={s.alt(on)}>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = linear([0, DAYS.length - 1], [0, w])}
			{@const y = linear([0, 300], [h, 0])}
			{#if shown.span}
				<rect
					class="span"
					x={x(OCTOBER_SPAN[0])}
					y={0}
					width={x(OCTOBER_SPAN[1]) - x(OCTOBER_SPAN[0])}
					height={h}
				/>
			{/if}
			<AxisY
				scale={y}
				innerWidth={w}
				tickValues={[0, 50, 100, 150, 200, 250, 300]}
				label={s.yLabel}
			/>
			<AxisX
				scale={x}
				innerHeight={h}
				tickValues={MONTH_STARTS}
				format={(i) => monthLabel(i, lang)}
			/>
			<Line {points} xScale={x} yScale={y} color="var(--series-1)" width={1.25} />
			<g aria-hidden="true">
				{#if shown.line}
					<line class="ref" x1={0} x2={w} y1={y(MEDIAN)} y2={y(MEDIAN)} />
					<text class="ref-label" x={x(MEDIAN_AT)} y={y(MEDIAN) - 5}>{s.median}</text>
				{/if}
				{#if shown.span}
					<!-- Narrow: left of the span (September is empty up there), so it doesn't run off the edge. -->
					{@const narrow = w < 640}
					{#each s.october as line, i (i)}
						<text
							class="note"
							x={narrow ? x(OCTOBER_SPAN[0]) - 6 : x(OCT_LABEL_AT)}
							y={y(160) + i * 15}
							text-anchor={narrow ? 'end' : 'start'}
						>
							{line}
						</text>
					{/each}
				{/if}
				{#if shown.point}
					<!-- The text ends left of the peak, in the empty space above September, at any width. -->
					{@const tx = x(FALL.i) - 40}
					{@const ty = y(250)}
					<defs>
						<marker
							id="annotate-arrow"
							viewBox="0 0 10 10"
							refX="9"
							refY="5"
							markerWidth="7"
							markerHeight="7"
							orient="auto-start-reverse"
						>
							<path d="M0,0 L10,5 L0,10" class="arrow-head" />
						</marker>
					</defs>
					<text class="note strong end" x={tx} y={ty - (says === 'why' ? 8 : 0)}>{s.fallWhat}</text>
					{#if says === 'why'}
						<text class="note end" x={tx} y={ty + 9}>{s.fallWhy}</text>
					{/if}
					<path
						class="arrow"
						d="M{tx + 4},{ty - 6} L{x(FALL.i) - 3},{y(FALL.total) + 3}"
						marker-end="url(#annotate-arrow)"
					/>
				{/if}
			</g>
		{/snippet}
	</Chart>

	<p class="why" aria-live="polite">
		{#if last === 'point'}{s.why.point(says === 'why')}{:else if last}{s.why[last]}{/if}
	</p>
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
		gap: 0.4rem;
		margin-bottom: 0.75rem;
	}
	button {
		font: inherit;
		font-size: 0.9rem;
		padding: 0.3rem 0.6rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--ink);
		cursor: pointer;
	}
	button[aria-pressed='true'] {
		border-color: var(--accent);
		background: var(--surface-2);
	}
	.span {
		fill: var(--surface-2);
	}
	.ref {
		stroke: var(--muted);
		stroke-dasharray: 4 4;
	}
	.ref-label {
		font-size: 0.75rem;
		fill: var(--muted);
	}
	.note {
		font-size: 0.8rem;
		fill: var(--ink);
	}
	.end {
		text-anchor: end;
	}
	.strong {
		font-weight: 700;
	}
	.arrow {
		stroke: var(--ink);
		fill: none;
	}
	.arrow-head {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.5;
	}
	.why {
		min-height: 4.5em;
		margin: 0.75rem 0 0;
		font-weight: 600;
	}
</style>
