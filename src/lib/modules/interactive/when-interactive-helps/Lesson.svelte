<!-- The paper test (paper.ts): all 4,499 captures in one px.scatter, drawn in the template's look
     as in interactive/plotly-express, with four carriers for the five planted errors you switch on
     and off: the hover label (hover_name + hover_data), a title that states the finding, a highlight
     (crimson among darkgrey) and an annotation per bird, offset by hand as the code places it. Read
     on a screen, the hover label follows the pointer; read on paper, nothing answers it. Below the
     chart, three questions say in text what this reader can and can't get from it. -->
<script lang="ts">
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import { textColor } from '#lib/viz/contrast.ts';
	import { linear } from '#lib/viz/scales.ts';
	import { RANGE, labelLines, type Choice } from '../hover-and-tooltips/hover.ts';
	import { MARKER_PX, TEMPLATE, autorange } from '../plotly-express/figure.ts';
	import {
		BIRDS,
		CARRIERS,
		HEX,
		HIGHLIGHT,
		MEDIA,
		NOTES,
		TITLE,
		TRACE_COLOUR,
		code,
		isError,
		reading,
		type Answer,
		type Carrier,
		type Carriers,
		type Medium
	} from './paper.ts';

	const S = {
		en: {
			medium: 'Read on',
			media: { screen: 'a screen', paper: 'paper' },
			carriers: 'What carries the five',
			carrier: {
				hover: 'hover label',
				title: 'title',
				highlight: 'highlight',
				annotate: 'annotations'
			},
			paperNote:
				'On paper (a PDF, a slide, a screenshot) nothing answers the pointer: only what is drawn is there.',
			screenNote: 'Move the pointer over the points.',
			questions: {
				spot: 'Does the eye go to the five first?',
				meaning: 'Does the chart say what they are?',
				which: 'Can the reader name each entry?'
			},
			answer: { page: 'yes, on the page', pointer: 'only by hovering', none: 'no' },
			why: {
				spot: {
					page: 'They stand out: in crimson among grey, or with a label each.',
					none: 'They lie apart, but in the trace’s one colour, like the 4,494 others.'
				},
				meaning: {
					page: 'The title says it: they can’t be right.',
					none: 'Nothing says whether they are errors or rare birds; the reader has to guess.'
				},
				which: {
					page: 'Each of the five carries its species and ring, on a screen and on paper.',
					pointer:
						'Hover a point and its label names species, ring and time, if the reader thinks to hover, one point at a time.',
					noneScreen: 'Hovering gives wing and mass, what the axes already show.',
					nonePaper: 'The hover label you wrote doesn’t print.'
				}
			},
			alt: (read: string) =>
				`Scatter plot of wing length (mm) against mass (g) of all 4,499 captures, as plotly draws it. Five birds lie apart from the rest: three small birds at 126 to 192 g, one at 63 g with a 55 mm wing, and one with an 8.2 mm wing. ${read}`,
			code: 'Python for this choice'
		},
		de: {
			medium: 'Gelesen auf',
			media: { screen: 'einem Bildschirm', paper: 'Papier' },
			carriers: 'Was die fünf trägt',
			carrier: {
				hover: 'Hover-Label',
				title: 'Titel',
				highlight: 'Hervorhebung',
				annotate: 'Annotationen'
			},
			paperNote:
				'Auf Papier (einem PDF, einer Folie, einem Screenshot) antwortet nichts auf den Mauszeiger: Da ist nur, was gezeichnet ist.',
			screenNote: 'Fahr mit der Maus über die Punkte.',
			questions: {
				spot: 'Geht das Auge zuerst zu den fünf?',
				meaning: 'Sagt das Diagramm, was sie sind?',
				which: 'Kann der Leser jeden Eintrag benennen?'
			},
			answer: { page: 'ja, auf der Seite', pointer: 'nur per Hover', none: 'nein' },
			why: {
				spot: {
					page: 'Sie stechen heraus: karminrot zwischen Grau, oder mit je einer Beschriftung.',
					none: 'Sie liegen abseits, aber in der einen Farbe des Traces, wie die 4.494 anderen.'
				},
				meaning: {
					page: 'Der Titel sagt es: Sie können nicht stimmen.',
					none: 'Nichts sagt, ob es Fehler oder seltene Vögel sind; der Leser muss raten.'
				},
				which: {
					page: 'Jeder der fünf trägt Art und Ring, auf dem Bildschirm wie auf Papier.',
					pointer:
						'Fahr über einen Punkt, und sein Label nennt Art, Ring und Zeit, wenn der Leser auf die Idee kommt, Punkt für Punkt.',
					noneScreen: 'Hover zeigt Flügel und Masse, was die Achsen schon zeigen.',
					nonePaper: 'Das Hover-Label, das du geschrieben hast, wird nicht gedruckt.'
				}
			},
			alt: (read: string) =>
				`Streudiagramm von Flügellänge (mm) gegen Masse (g) aller 4.499 Fänge, wie plotly es zeichnet. Fünf Vögel liegen abseits: drei kleine Vögel bei 126 bis 192 g, einer bei 63 g mit 55 mm Flügel und einer mit 8,2 mm Flügel. ${read}`,
			code: 'Python für diese Wahl'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const n = (v: number) => fmt(lang, v, 0);

	let medium = $state<Medium>('screen');
	let carriers = $state<Carriers>({ hover: true, title: false, highlight: false, annotate: false });
	const toggle = (c: Carrier) => (carriers = { ...carriers, [c]: !carriers[c] });

	const read = $derived(reading(medium, carriers));
	const why = $derived({
		spot: s.why.spot[read.spot === 'page' ? 'page' : 'none'],
		meaning: s.why.meaning[read.meaning === 'page' ? 'page' : 'none'],
		which:
			read.which === 'none'
				? medium === 'screen'
					? s.why.which.noneScreen
					: s.why.which.nonePaper
				: s.why.which[read.which]
	});
	const QUESTIONS = ['spot', 'meaning', 'which'] as const;
	const mark = (a: Answer) => (a === 'page' ? '✓' : a === 'pointer' ? '~' : '✗');
	const alt = $derived(
		s.alt(QUESTIONS.map((q) => `${s.questions[q]} ${s.answer[read[q]]}. ${why[q]}`).join(' '))
	);

	const choice = $derived<Choice>(
		carriers.hover ? { name: 'species', data: ['ring', 'caught_at'] } : { name: 'none', data: [] }
	);
	const colour = (row: number) =>
		carriers.highlight ? HEX[isError(BIRDS[row]) ? HIGHLIGHT.error : HIGHLIGHT.rest] : TRACE_COLOUR;

	// ---- Hover: the nearest point within 20 px (plotly's hoverdistance), on a screen only ----------
	let hover = $state<number | null>(null);
	$effect(() => {
		if (medium === 'paper') hover = null;
	});
	function onMove(
		e: PointerEvent,
		x: (v: number) => number,
		y: (v: number) => number,
		w: number,
		h: number
	) {
		const box = (e.currentTarget as SVGRectElement).getBoundingClientRect();
		if (box.width === 0) return;
		const px = ((e.clientX - box.left) / box.width) * w;
		const py = ((e.clientY - box.top) / box.height) * h;
		let best: number | null = null;
		let d2 = 20 * 20;
		BIRDS.forEach((b, row) => {
			const dx = x(b.wing_mm) - px;
			const dy = y(b.mass_g) - py;
			if (dx * dx + dy * dy <= d2) {
				d2 = dx * dx + dy * dy;
				best = row;
			}
		});
		hover = best;
	}

	const margin = $derived({ top: carriers.title ? 40 : 12, right: 16, bottom: 44, left: 52 });
	const LINE_H = 16;
</script>

<div class="lesson">
	<div class="controls">
		<span class="ctl-label" aria-hidden="true">{s.medium}</span>
		<SegmentedControl
			label={s.medium}
			options={MEDIA.map((v) => ({ value: v, label: s.media[v] }))}
			bind:value={medium}
		/>
		<span class="ctl-label" aria-hidden="true">{s.carriers}</span>
		<div class="carriers" role="group" aria-label={s.carriers}>
			{#each CARRIERS as c (c)}
				<button type="button" class="carrier" aria-pressed={carriers[c]} onclick={() => toggle(c)}>
					{s.carrier[c]}
				</button>
			{/each}
		</div>
	</div>

	<p class="note">{medium === 'paper' ? s.paperNote : s.screenNote}</p>

	<div class="page" class:paper={medium === 'paper'}>
		<Chart height={380} {margin} label={alt}>
			{#snippet children({ innerWidth: w, innerHeight: h })}
				{@const x = linear(autorange(RANGE.x, w), [0, w])}
				{@const y = linear(autorange(RANGE.y, h), [h, 0])}
				{@const xt = x.ticks(Math.max(3, Math.round(w / 90)))}
				{@const yt = y.ticks(Math.max(3, Math.round(h / 50)))}
				{#if carriers.title}
					<text class="title" x={-margin.left + 8} y={-margin.top + 22}>
						{TITLE}
					</text>
				{/if}
				<rect width={w} height={h} fill={TEMPLATE.plotBg} />
				<g class="grid" stroke={TEMPLATE.grid}>
					{#each xt as v (v)}<line x1={x(v)} x2={x(v)} y2={h} />{/each}
					{#each yt as v (v)}<line y1={y(v)} y2={y(v)} x2={w} />{/each}
				</g>
				<AxisY scale={y} innerWidth={w} tickValues={yt} format={n} label="mass_g" />
				<AxisX scale={x} innerHeight={h} tickValues={xt} format={n} label="wing_mm" />
				<svg width={w} height={h} class="plot">
					{#each BIRDS as b, row (row)}
						<circle cx={x(b.wing_mm)} cy={y(b.mass_g)} r={MARKER_PX / 2} fill={colour(row)} />
					{/each}
				</svg>
				{#if carriers.annotate}
					<g class="notes" fill={TEMPLATE.font} stroke={TEMPLATE.font}>
						{#each NOTES as note (note.row)}
							{@const px = x(BIRDS[note.row].wing_mm)}
							{@const py = y(BIRDS[note.row].mass_g)}
							<line x1={px} y1={py} x2={px + note.ax} y2={py + note.ay} />
							<text x={px + note.ax + 2} y={py + note.ay} dominant-baseline="middle" stroke="none">
								{note.text}
							</text>
						{/each}
					</g>
				{/if}
				{#if medium === 'screen' && hover !== null}
					{@const hx = x(BIRDS[hover].wing_mm)}
					{@const hy = y(BIRDS[hover].mass_g)}
					{@const lines = labelLines(choice, hover)}
					{@const bg = colour(hover)}
					{@const fg = textColor('plotly', bg)}
					{@const bw = Math.max(...lines.map((l) => l.text.length)) * 7.4 + 14}
					{@const bh = lines.length * LINE_H + 8}
					{@const left = hx + 8 + bw > w ? Math.max(hx - 8 - bw, -margin.left) : hx + 8}
					{@const top = Math.min(Math.max(hy - bh / 2, 0), h - bh)}
					<g class="hoverlabel" pointer-events="none">
						<circle cx={hx} cy={hy} r={MARKER_PX / 2 + 2} fill="none" stroke={TEMPLATE.font} />
						<rect x={left} y={top} width={bw} height={bh} fill={bg} stroke={fg} />
						{#each lines as l, i (i)}
							<text
								x={left + 6}
								y={top + 16 + i * LINE_H}
								fill={fg}
								font-weight={l.bold ? 700 : 400}
							>
								{l.text}
							</text>
						{/each}
					</g>
				{/if}
				{#if medium === 'screen'}
					<rect
						width={w}
						height={h}
						fill="transparent"
						role="presentation"
						onpointermove={(e) => onMove(e, x, y, w, h)}
						onpointerdown={(e) => onMove(e, x, y, w, h)}
						onpointerleave={() => (hover = null)}
					/>
				{/if}
			{/snippet}
		</Chart>
	</div>

	<dl class="reading" aria-live="polite">
		{#each QUESTIONS as q (q)}
			<div class="q" data-answer={read[q]}>
				<dt>{s.questions[q]}</dt>
				<dd>
					<strong><span aria-hidden="true">{mark(read[q])}</span> {s.answer[read[q]]}.</strong>
					{why[q]}
				</dd>
			</div>
		{/each}
	</dl>

	{#key code(carriers)}
		<PythonPanel code={code(carriers)} label={s.code} />
	{/key}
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
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: center;
		gap: 0.5rem 0.6rem;
		margin-bottom: 0.4rem;
	}
	.ctl-label {
		font-size: 0.85rem;
		color: var(--muted);
	}
	.carriers {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 0.4rem;
	}
	.carrier {
		padding: 0.15rem 0.5rem;
		font: inherit;
		font-size: 0.85rem;
		color: var(--ink);
		background: transparent;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		cursor: pointer;
	}
	.carrier[aria-pressed='true'] {
		color: var(--accent-ink);
		border-color: var(--accent-fill);
		background: var(--accent-fill);
	}
	.note {
		margin: 0.2rem 0 0.5rem;
		font-size: 0.85rem;
		color: var(--muted);
	}
	.page {
		border: 1px dashed transparent;
		border-radius: var(--radius);
	}
	.page.paper {
		border-color: var(--border);
	}
	.plot {
		overflow: hidden;
	}
	.title {
		font-size: 17px;
		/* In the margin, on the page's background (plotly draws it on white paper). */
		fill: var(--ink);
	}
	.notes text,
	.hoverlabel text {
		font-size: 12px;
	}
	.hoverlabel text {
		font-family: var(--mono);
	}
	.reading {
		margin: 0.6rem 0;
	}
	.q {
		display: grid;
		grid-template-columns: minmax(10rem, 16rem) minmax(0, 1fr);
		gap: 0.2rem 0.8rem;
		padding: 0.35rem 0;
		border-bottom: 1px solid var(--border);
	}
	.q dt {
		font-weight: 600;
	}
	.q dd {
		margin: 0;
	}
	@media (max-width: 560px) {
		.q {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
