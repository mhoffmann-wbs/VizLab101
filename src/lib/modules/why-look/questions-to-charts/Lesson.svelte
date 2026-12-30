<!-- Pick a question, then the chart that answers it. Three candidates per question, each drawn by the
     grammar engine; once you have picked, every candidate says which question it answers. -->
<script lang="ts">
	import { render } from '#lib/gg/render.ts';
	import GGChart from '#lib/gg/GGChart.svelte';
	import { currentLang } from '#lib/i18n/index.ts';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import OpenInBuilder from '#lib/builder/OpenInBuilder.svelte';
	import { startState } from '#lib/builder/state.ts';
	import { encodeState } from '#lib/builder/url.ts';
	import { builderHref } from '#lib/paths.ts';
	import { KINDS, QUESTIONS, type Kind } from './questions.ts';

	const S = {
		en: {
			kind: 'Kind of question',
			kinds: {
				comparison: 'Comparison',
				distribution: 'Distribution',
				relationship: 'Relationship',
				composition: 'Composition',
				change: 'Change over time'
			},
			question: 'Question',
			pick: 'This one answers it',
			chart: (i: number) => `Chart ${i + 1}`,
			right: 'Right: this chart answers your question.',
			wrong: 'Not this one: it answers a different question.',
			theRight: 'This is the chart that answers it.',
			answers: 'Answers:',
			score: (n: number, of: number) => `${n} of ${of} questions answered with the right chart.`,
			sixth: 'A sixth question, your own',
			sixthText:
				'Write down something you would like to know about the station. The chart builder opens with your question as the title: build the chart under it that answers it.',
			mine: 'Your question',
			example: 'At what time of day are most birds caught?',
			build: 'Answer it in the chart builder'
		},
		de: {
			kind: 'Art der Frage',
			kinds: {
				comparison: 'Vergleich',
				distribution: 'Verteilung',
				relationship: 'Zusammenhang',
				composition: 'Zusammensetzung',
				change: 'Verlauf'
			},
			question: 'Frage',
			pick: 'Dieses beantwortet sie',
			chart: (i: number) => `Diagramm ${i + 1}`,
			right: 'Richtig: Dieses Diagramm beantwortet deine Frage.',
			wrong: 'Nicht dieses: Es beantwortet eine andere Frage.',
			theRight: 'Dieses Diagramm beantwortet sie.',
			answers: 'Beantwortet:',
			score: (n: number, of: number) =>
				`${n} von ${of} Fragen mit dem richtigen Diagramm beantwortet.`,
			sixth: 'Eine sechste Frage, deine eigene',
			sixthText:
				'Schreib auf, was du über die Station wissen möchtest. Der Diagramm-Baukasten öffnet sich mit deiner Frage als Titel: Bau darunter das Diagramm, das sie beantwortet.',
			mine: 'Deine Frage',
			example: 'Zu welcher Tageszeit werden die meisten Vögel gefangen?',
			build: 'Im Diagramm-Baukasten beantworten'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let kind = $state<Kind>('comparison');
	/** The candidate you picked per question (first pick counts). */
	let picked = $state<Partial<Record<Kind, number>>>({});

	const q = $derived(QUESTIONS.find((x) => x.kind === kind)!);
	// Rendering reads whole tables: only the three candidates of the current question.
	const renders = $derived(q.candidates.map((c) => render(c.spec)));
	const choice = $derived(picked[kind]);
	const score = $derived(QUESTIONS.filter((x) => picked[x.kind] === x.right).length);
	const done = $derived(Object.keys(picked).length);

	let mine = $state('');
	const mineHref = $derived(
		`${builderHref(lang)}?c=${encodeState({ ...startState(), title: mine.trim().slice(0, 200) })}`
	);
</script>

<div class="lesson">
	<SegmentedControl
		label={s.kind}
		options={KINDS.map((k) => ({ value: k, label: s.kinds[k] }))}
		bind:value={kind}
	/>
	<p class="question">
		<span class="muted">{s.question}:</span> <strong>{q.question[lang]}</strong>
	</p>

	<div class="cards">
		{#each q.candidates as c, i (`${kind}${i}`)}
			{@const isRight = i === q.right}
			<section
				class="card"
				class:right={choice !== undefined && isRight}
				class:chosen={choice === i}
				aria-label={s.chart(i)}
			>
				<h3>{s.chart(i)}</h3>
				<GGChart rendered={renders[i]} {lang} height={220} />
				{#if choice === undefined}
					<Button onclick={() => (picked[kind] = i)}>{s.pick}</Button>
				{:else}
					{#if choice === i}
						<p class="verdict">
							<span aria-hidden="true">{isRight ? '✓' : '✗'}</span>
							{isRight ? s.right : s.wrong}
						</p>
					{:else if isRight}
						<p class="verdict"><span aria-hidden="true">✓</span> {s.theRight}</p>
					{/if}
					<p class="answers"><span class="muted">{s.answers}</span> {c.answers[lang]}</p>
					<OpenInBuilder spec={c.spec} {lang} />
				{/if}
			</section>
		{/each}
	</div>

	<p class="score" aria-live="polite">{done ? s.score(score, done) : ''}</p>

	<section class="sixth" aria-labelledby="sixth-h">
		<h3 id="sixth-h">{s.sixth}</h3>
		<p>{s.sixthText}</p>
		<label class="mine">
			<span class="muted">{s.mine}</span>
			<input type="text" bind:value={mine} placeholder={s.example} maxlength="200" />
		</label>
		{#if mine.trim()}
			<p><a href={mineHref}>{s.build} →</a></p>
		{/if}
	</section>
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
	.cards {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
		gap: 1rem;
	}
	.card {
		border: 1px solid var(--border);
		border-radius: var(--radius);
		padding: 0.5rem 0.75rem 0.75rem;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	/* The right answer gets a thick border, your pick a dashed one: never colour alone. */
	.card.right {
		border: 3px solid var(--series-3);
	}
	.card.chosen:not(.right) {
		border: 2px dashed var(--muted);
	}
	h3 {
		font-size: 0.9rem;
		margin: 0;
	}
	.verdict {
		margin: 0;
		font-weight: 600;
	}
	.answers {
		margin: 0;
		font-size: 0.9rem;
	}
	.score {
		min-height: 1.5em;
		margin: 0.75rem 0 0;
	}
	.muted {
		color: var(--muted);
	}
	.sixth {
		margin-top: 1rem;
		padding-top: 0.75rem;
		border-top: 1px solid var(--border);
	}
	.sixth h3 {
		font-size: 1rem;
	}
	.sixth p {
		margin: 0.4rem 0;
	}
	.mine {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		max-width: 36rem;
	}
	.mine input {
		font: inherit;
		color: var(--ink);
		background: var(--bg);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		padding: 0.3rem 0.45rem;
	}
</style>
