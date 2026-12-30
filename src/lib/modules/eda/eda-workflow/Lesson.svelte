<!-- The EDA loop, four turns: a question, the chart that answers it (drawn by the grammar engine), three
     statements about it of which one is what the chart shows, and the finding that goes into the log.
     The right statement opens the next question; at the end the log holds four findings and the open
     questions they raised. -->
<script lang="ts">
	import { skerryholm } from '#lib/data/index.ts';
	import GGChart from '#lib/gg/GGChart.svelte';
	import { render } from '#lib/gg/render.ts';
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import OpenInBuilder from '#lib/builder/OpenInBuilder.svelte';
	import { OPEN, STEPS } from './steps.ts';

	const S = {
		en: {
			turn: (i: number, n: number) => `Question ${i} of ${n}`,
			see: 'What do you see?',
			right: 'Yes.',
			wrong: 'Not in this chart.',
			next: 'Next question',
			log: 'Your log',
			empty: 'Findings go here as you make them.',
			open: 'Open questions',
			again: 'Start over',
			done: 'Four questions, four findings, and two new questions. That is the loop.',
			weather: 'The weather of 8–16 October',
			cols: ['October', 'wind', 'knots', 'visibility (km)']
		},
		de: {
			turn: (i: number, n: number) => `Frage ${i} von ${n}`,
			see: 'Was siehst du?',
			right: 'Ja.',
			wrong: 'Nicht in diesem Diagramm.',
			next: 'Nächste Frage',
			log: 'Dein Protokoll',
			empty: 'Hier landen die Befunde, sobald du sie hast.',
			open: 'Offene Fragen',
			again: 'Von vorn',
			done: 'Vier Fragen, vier Befunde und zwei neue Fragen. Das ist die Schleife.',
			weather: 'Das Wetter vom 8. bis 16. Oktober',
			cols: ['Oktober', 'Wind', 'Knoten', 'Sicht (km)']
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	/** The turn on screen, and the statements tried in each turn (in order). */
	let at = $state(0);
	let tried = $state<number[][]>(STEPS.map(() => []));

	const step = $derived(STEPS[at]);
	const rendered = $derived(render(step.spec));
	const solved = (i: number) => tried[i].includes(STEPS[i].right);
	const finished = $derived(at === STEPS.length - 1 && solved(at));

	function pick(i: number) {
		if (solved(at) || tried[at].includes(i)) return;
		tried[at] = [...tried[at], i];
	}
	let heading = $state<HTMLElement>();
	/** To the next question, or back to the first: the heading takes the focus (and scrolls in). */
	function goTo(i: number) {
		at = i;
		requestAnimationFrame(() => heading?.focus());
	}
	function restart() {
		tried = STEPS.map(() => []);
		goTo(0);
	}

	// The week of the fall as a table (step 3): the chart shows visibility and wind direction, the
	// table adds the wind speed and gives the direction in words, not in colour only.
	const WEEK = (() => {
		const w = skerryholm.find((t) => t.name === 'weather')!;
		const col = (n: string) => w.columns.findIndex((c) => c.name === n);
		return w.rows
			.filter((r) => String(r[0]) >= '2026-10-08' && String(r[0]) <= '2026-10-16')
			.map((r) => ({
				day: Number(String(r[0]).slice(8)),
				dir: String(r[col('wind_dir')]),
				kn: Number(r[col('wind_kn')]),
				vis: Number(r[col('visibility_km')])
			}));
	})();
</script>

<div class="lesson">
	<div class="main">
		<p class="turn">{s.turn(at + 1, STEPS.length)}</p>
		<h3 class="question" tabindex="-1" bind:this={heading}>{step.question[lang]}</h3>
		<GGChart {rendered} {lang} height={260} />
		{#if step.id === 'weather'}
			<table>
				<caption>{s.weather}</caption>
				<thead>
					<tr>
						{#each s.cols as c (c)}<th scope="col">{c}</th>{/each}
					</tr>
				</thead>
				<tbody>
					{#each WEEK as d (d.day)}
						<tr class:fall={d.day === 14}>
							<th scope="row">{d.day}</th>
							<td>{d.dir}</td>
							<td>{fmt(lang, d.kn, 0)}</td>
							<td>{fmt(lang, d.vis, 0)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{/if}
		<OpenInBuilder spec={step.spec} {lang} />

		<fieldset class="statements">
			<legend>{s.see}</legend>
			{#each step.statements as st, i (i)}
				{@const t = tried[at].includes(i)}
				{@const ok = i === step.right}
				<button
					type="button"
					class="statement"
					class:right={t && ok}
					class:wrong={t && !ok}
					aria-pressed={t}
					disabled={solved(at) && !t}
					onclick={() => pick(i)}
				>
					<span class="mark" aria-hidden="true">{t ? (ok ? '✓' : '✗') : '○'}</span>
					<span>{st.text[lang]}</span>
				</button>
				{#if t}
					<p class="why" role="status">
						<strong>{ok ? s.right : s.wrong}</strong>
						{st.why[lang]}
					</p>
				{/if}
			{/each}
		</fieldset>

		<div class="nav">
			{#if solved(at) && at < STEPS.length - 1}
				<button type="button" class="primary" onclick={() => goTo(at + 1)}>{s.next} →</button>
			{/if}
			{#if finished}<p class="done">{s.done}</p>{/if}
			<button type="button" onclick={restart}>{s.again}</button>
		</div>
	</div>

	<aside class="log" aria-live="polite">
		<h3>{s.log}</h3>
		{#if !solved(0)}
			<p class="muted">{s.empty}</p>
		{:else}
			<ol>
				{#each STEPS as st, i (st.id)}
					{#if solved(i)}
						<li>
							<span class="q">{st.question[lang]}</span>
							<span class="f">{st.finding[lang]}</span>
						</li>
					{/if}
				{/each}
			</ol>
		{/if}
		{#if finished}
			<h4>{s.open}</h4>
			<ul>
				{#each OPEN as q, i (i)}<li>{q[lang]}</li>{/each}
			</ul>
		{/if}
	</aside>
</div>

<style>
	.lesson {
		margin: 1.25rem 0;
		padding: 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(12rem, 17rem);
		gap: 1.25rem;
		align-items: start;
	}
	@media (max-width: 800px) {
		.lesson {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.turn {
		margin: 0;
		color: var(--muted);
		font-size: 0.85rem;
	}
	.question {
		scroll-margin-top: 5rem;
		margin: 0.2rem 0 0.6rem;
		font-size: 1.05rem;
	}
	table {
		border-collapse: collapse;
		font-size: 0.85rem;
		margin: 0.5rem 0;
	}
	caption {
		text-align: left;
		color: var(--muted);
		padding-bottom: 0.2rem;
	}
	th,
	td {
		padding: 0.1rem 0.6rem;
		text-align: right;
		border-bottom: 1px solid var(--border);
	}
	tr.fall {
		font-weight: 700;
	}
	.statements {
		margin: 0.75rem 0 0;
		padding: 0;
		border: none;
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}
	.statements legend {
		font-weight: 600;
		margin-bottom: 0.4rem;
	}
	.statement {
		display: flex;
		gap: 0.5rem;
		align-items: baseline;
		text-align: left;
		font: inherit;
		color: var(--ink);
		background: var(--bg);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		padding: 0.45rem 0.7rem;
		cursor: pointer;
	}
	.statement:hover:not(:disabled) {
		border-color: var(--accent);
	}
	.statement:disabled {
		opacity: 0.55;
		cursor: default;
	}
	/* Right: a thick border; wrong: a dashed one. Never colour alone (the marks ✓ ✗ say it too). */
	.statement.right {
		border: 3px solid var(--series-3);
	}
	.statement.wrong {
		border: 2px dashed var(--muted);
	}
	.mark {
		font-weight: 700;
		width: 1em;
	}
	.why {
		margin: 0 0 0.3rem 1.5rem;
		font-size: 0.9rem;
	}
	.nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		align-items: center;
		margin-top: 0.75rem;
	}
	.nav button {
		font: inherit;
		font-size: 0.9rem;
		padding: 0.35rem 0.8rem;
		color: var(--ink);
		background: var(--surface-2);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		cursor: pointer;
	}
	.nav button.primary {
		font-weight: 600;
		border-color: var(--accent);
	}
	.done {
		margin: 0;
		flex-basis: 100%;
	}
	.log {
		border: 1px solid var(--border);
		border-radius: var(--radius);
		padding: 0.6rem 0.8rem;
		background: var(--bg);
		font-size: 0.9rem;
	}
	.log h3 {
		margin: 0 0 0.4rem;
		font-size: 0.95rem;
	}
	.log h4 {
		margin: 0.75rem 0 0.3rem;
		font-size: 0.9rem;
	}
	.log ol,
	.log ul {
		margin: 0;
		padding-left: 1.2rem;
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}
	.q {
		display: block;
		color: var(--muted);
		font-size: 0.8rem;
	}
	.f {
		display: block;
	}
	.muted {
		color: var(--muted);
		margin: 0;
	}
</style>
