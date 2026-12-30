<!-- The chart chooser: pick one or two columns of the captures table. Their kinds (number, category,
     date) decide the candidate charts, drawn by the grammar engine; each says which kind of question it
     answers and what to watch out for. Pick the kind of question you have, and the candidates that
     answer another one step back. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import GGChart from '#lib/gg/GGChart.svelte';
	import { render } from '#lib/gg/render.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import OpenInBuilder from '#lib/builder/OpenInBuilder.svelte';
	import {
		COLUMNS,
		KIND_NAMES,
		NEEDS,
		QUESTION_KINDS,
		QUESTION_NAMES,
		candidates,
		type QuestionKind
	} from './chooser.ts';

	const S = {
		en: {
			first: 'First column',
			second: 'Second column',
			none: 'none',
			question: 'Your question',
			any: 'any',
			same: 'The same column twice is one column.',
			kinds: (k: string) => `Your columns: ${k}.`,
			count: (n: number) => `${n} candidate charts:`,
			answers: 'answers',
			watch: 'Watch out:',
			other: 'answers another question',
			missing: (kind: string, need: string) =>
				`None of these charts answers a question of the kind “${kind}”. It needs ${need}: pick other columns.`
		},
		de: {
			first: 'Erste Spalte',
			second: 'Zweite Spalte',
			none: 'keine',
			question: 'Deine Frage',
			any: 'beliebig',
			same: 'Dieselbe Spalte zweimal ist eine Spalte.',
			kinds: (k: string) => `Deine Spalten: ${k}.`,
			count: (n: number) => `${n} Kandidaten:`,
			answers: 'beantwortet',
			watch: 'Achtung:',
			other: 'beantwortet eine andere Frage',
			missing: (kind: string, need: string) =>
				`Keines dieser Diagramme beantwortet eine Frage der Art „${kind}“. Dafür brauchst du ${need}: Wähle andere Spalten.`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let first = $state('wing_mm');
	let second = $state('none');
	let question = $state<QuestionKind | 'any'>('any');

	const b = $derived(second === 'none' ? undefined : second);
	const list = $derived(candidates(first, b));
	const renders = $derived(list.map((c) => render(c.spec)));
	const fits = $derived(question === 'any' || list.some((c) => c.answers === question));
	const col = (f: string) => COLUMNS.find((c) => c.field === f)!;
	const describeCol = (f: string) =>
		`${f} (${KIND_NAMES[col(f).kind][lang]}, ${col(f).note[lang]})`;
</script>

<div class="lesson">
	<div class="controls">
		<span class="ctl-label" aria-hidden="true">{s.first}</span>
		<SegmentedControl
			label={s.first}
			options={COLUMNS.map((c) => ({ value: c.field, label: c.field }))}
			bind:value={first}
		/>
	</div>
	<div class="controls">
		<span class="ctl-label" aria-hidden="true">{s.second}</span>
		<SegmentedControl
			label={s.second}
			options={[
				{ value: 'none', label: s.none },
				...COLUMNS.map((c) => ({ value: c.field, label: c.field }))
			]}
			bind:value={second}
		/>
	</div>
	<div class="controls">
		<span class="ctl-label" aria-hidden="true">{s.question}</span>
		<SegmentedControl
			label={s.question}
			options={[
				{ value: 'any' as const, label: s.any },
				...QUESTION_KINDS.map((k) => ({ value: k, label: QUESTION_NAMES[k][lang] }))
			]}
			bind:value={question}
		/>
	</div>

	<p class="summary" aria-live="polite">
		{s.kinds(
			(b && b !== first ? [first, b] : [first])
				.map(describeCol)
				.join(lang === 'de' ? ' und ' : ' and ')
		)}
		{#if b === first}{s.same}{/if}
		{s.count(list.length)}
	</p>
	{#if !fits && question !== 'any'}
		<p class="missing" role="status">
			{s.missing(QUESTION_NAMES[question][lang], NEEDS[question].text[lang])}
		</p>
	{/if}

	<ul class="cards">
		{#each list as c, i (c.id)}
			{@const off = question !== 'any' && c.answers !== question}
			<li class="card" class:off class:wide={!!c.spec.column}>
				<h3>{c.name[lang]}</h3>
				<p class="tag">
					{s.answers}: <strong>{QUESTION_NAMES[c.answers][lang]}</strong>
					{#if off}<span class="other">({s.other})</span>{/if}
				</p>
				<GGChart rendered={renders[i]} {lang} height={210} />
				<p>{c.shows[lang]}</p>
				<p class="watch"><strong>{s.watch}</strong> {c.watch[lang]}</p>
				<OpenInBuilder spec={c.spec} {lang} />
			</li>
		{/each}
	</ul>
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
		align-items: center;
		gap: 0.25rem 0.75rem;
		margin-bottom: 0.5rem;
	}
	.ctl-label {
		font-size: 0.85rem;
		color: var(--muted);
	}
	.summary {
		margin: 0.75rem 0 0.5rem;
	}
	.missing {
		margin: 0.5rem 0;
		padding: 0.5rem 0.75rem;
		border-left: 3px solid var(--ink);
	}
	.cards {
		list-style: none;
		padding: 0;
		margin: 0.5rem 0 0;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(270px, 1fr));
		gap: 0.75rem;
	}
	.card {
		padding: 0.75rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--bg);
		min-width: 0;
	}
	/* Answers a different question: faded and labelled, never colour alone. */
	.card.off {
		border-style: dashed;
		border-width: 2px;
		background: var(--surface);
	}
	/* Small multiples need the width of all the cards. */
	.card.wide {
		grid-column: 1 / -1;
	}
	.card h3 {
		margin: 0 0 0.25rem;
		font-size: 1rem;
	}
	.card p {
		margin: 0.35rem 0;
		font-size: 0.92rem;
	}
	.tag {
		color: var(--muted);
	}
	.tag strong {
		color: var(--ink);
	}
	.other {
		margin-left: 0.25rem;
	}
</style>
