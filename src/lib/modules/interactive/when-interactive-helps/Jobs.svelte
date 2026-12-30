<!-- Six jobs at the observatory (jobs.ts): for each you pick a static chart, an interactive one or a
     table, and the answer says which form serves the job and why, with the module that shows it. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import { moduleHref } from '#lib/paths.ts';
	import { FORMS, JOBS, verdict, type Form } from './jobs.ts';

	const S = {
		en: {
			caption: 'Six jobs at the observatory',
			form: { static: 'static chart', interactive: 'interactive chart', table: 'table' },
			verdict: { best: 'Yes.', ok: 'Works.', no: 'Not quite.' },
			bestIs: (f: string) => `Best: ${f}.`,
			see: 'See it at work',
			score: (k: number, n: number, b: number) => `${k} of ${n} answered, ${b} with the best form.`
		},
		de: {
			caption: 'Sechs Aufgaben auf der Station',
			form: {
				static: 'statisches Diagramm',
				interactive: 'interaktives Diagramm',
				table: 'Tabelle'
			},
			verdict: { best: 'Ja.', ok: 'Geht.', no: 'Nicht ganz.' },
			bestIs: (f: string) => `Am besten: ${f}.`,
			see: 'So sieht es aus',
			score: (k: number, n: number, b: number) =>
				`${k} von ${n} beantwortet, ${b} mit der besten Form.`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let picks = $state<Record<string, Form | undefined>>({});
	const answered = $derived(JOBS.filter((j) => picks[j.id]));
	const right = $derived(answered.filter((j) => verdict(j, picks[j.id]!) === 'best').length);
</script>

<section class="jobs" aria-label={s.caption}>
	<h3>{s.caption}</h3>
	<ol>
		{#each JOBS as job (job.id)}
			{@const t = job.text[lang]}
			{@const pick = picks[job.id]}
			{@const v = pick ? verdict(job, pick) : null}
			{@const [chapter, slug] = job.link.split('/')}
			<li>
				<p class="job" id="job-{job.id}">{t.job}</p>
				<div class="forms" role="group" aria-labelledby="job-{job.id}">
					{#each FORMS as f (f)}
						<button
							type="button"
							aria-pressed={pick === f}
							onclick={() => (picks = { ...picks, [job.id]: f })}
						>
							{s.form[f]}
						</button>
					{/each}
				</div>
				{#if v}
					<p class="answer" data-verdict={v} aria-live="polite">
						{#if v === 'best'}
							<strong>{s.verdict.best}</strong> {t.why}
						{:else if v === 'ok'}
							<strong>{s.verdict.ok}</strong>
							{t.ok} <strong>{s.bestIs(s.form[job.best])}</strong>
							{t.why}
						{:else}
							<strong>{s.verdict.no} {s.bestIs(s.form[job.best])}</strong> {t.why}
						{/if}
						<a href={moduleHref(lang, chapter, slug)}>{s.see}</a>
					</p>
				{/if}
			</li>
		{/each}
	</ol>
	<p class="score" aria-live="polite">
		{s.score(answered.length, JOBS.length, right)}
	</p>
</section>

<style>
	.jobs {
		margin: 1.25rem 0;
		padding: 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
	}
	h3 {
		margin: 0 0 0.5rem;
		font-size: 1rem;
	}
	ol {
		margin: 0;
		padding-left: 1.4rem;
	}
	li {
		padding: 0.4rem 0;
		border-bottom: 1px solid var(--border);
	}
	.job {
		margin: 0 0 0.35rem;
	}
	.forms {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 0.4rem;
	}
	button {
		padding: 0.15rem 0.5rem;
		font: inherit;
		font-size: 0.85rem;
		color: var(--ink);
		background: transparent;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		cursor: pointer;
	}
	button[aria-pressed='true'] {
		color: var(--accent-ink);
		border-color: var(--accent-fill);
		background: var(--accent-fill);
	}
	.answer {
		margin: 0.4rem 0 0;
		font-size: 0.9rem;
	}
	.score {
		margin: 0.6rem 0 0;
		font-size: 0.85rem;
		color: var(--muted);
	}
</style>
