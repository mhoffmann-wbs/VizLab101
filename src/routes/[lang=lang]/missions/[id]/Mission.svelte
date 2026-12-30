<!--
	One mission: story, goals, editor, feedback after each run, hints, solution, restart.
	Your code runs as a cell in the mission's own Pyodide namespace. After your first run, each
	goal's reference (the imports, setup and the solution in the mission's library) runs in a fresh
	namespace, and every figure your run drew is compared with those references through its figspec
	(missions/check.ts, missions/compare.ts).
-->
<script lang="ts" module>
	import type { Expected } from '#lib/missions/check.ts';
	// Reference figures per mission, kept while you stay on the site (one worker).
	// Not state: nothing renders from it.
	// eslint-disable-next-line svelte/prefer-svelte-reactivity
	const references = new Map<string, Promise<Expected>>();
</script>

<script lang="ts">
	import { onMount } from 'svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import RichText from '#lib/ui/RichText.svelte';
	import { t, type Lang } from '#lib/i18n/index.ts';
	import {
		accepted,
		feedback,
		LIBRARY_NAMES,
		reachedGoals,
		referenceCode,
		startCode,
		type Feedback
	} from '#lib/missions/check.ts';
	import { figspecsOf } from '#lib/missions/figures.ts';
	import { progress } from '#lib/missions/progress.svelte.ts';
	import type { Goal, Mission } from '#lib/missions/types.ts';
	import type { Library } from '#lib/gg/codegen/common.ts';
	import { missionHref, missionsHref } from '#lib/paths.ts';
	import { runPythonCell, type RunResult } from '#lib/python/runner.ts';

	let { mission, next, lang }: { mission: Mission; next?: Mission; lang: Lang } = $props();

	let panel = $state<PythonPanel>();
	let hintsShown = $state(0);
	let showSolution = $state(false);
	let message = $state<
		| { kind: 'checking' }
		| { kind: 'error' }
		| { kind: 'reached'; goals: string[] }
		| { kind: 'feedback'; feedback: Feedback }
		| { kind: 'restarted' }
		| null
	>(null);

	onMount(() => progress.load());

	const reached = $derived(progress.goals(mission.id));
	const complete = $derived(progress.isComplete(mission));

	function expectedFor(m: Mission): Promise<Expected> {
		let p = references.get(m.id);
		if (!p) {
			p = (async () => {
				const out: Expected = {};
				for (const g of m.goals) {
					const r = await runPythonCell(referenceCode(m, g), { scope: 'reference', fresh: true });
					if (r.type !== 'result') continue;
					const [fs] = await figspecsOf(r.figures);
					if (fs) out[g.id] = fs;
				}
				return out;
			})();
			// A failed download shouldn't stick: the next run tries again.
			p.then((e) => {
				if (Object.keys(e).length < m.goals.length) references.delete(m.id);
			});
			references.set(m.id, p);
		}
		return p;
	}

	async function onran({ result }: { code: string; result: RunResult }) {
		if (result.type === 'error') {
			message = { kind: 'error' };
			return;
		}
		message = { kind: 'checking' };
		const figures = await figspecsOf(result.figures);
		const expected = await expectedFor(mission);
		const hit = reachedGoals(mission.goals, figures, expected);
		const fresh = hit.filter((id) => !reached.includes(id));
		progress.reach(mission.id, hit);
		if (fresh.length) {
			message = { kind: 'reached', goals: fresh };
			return;
		}
		// Once every goal is reached, the success box says it all.
		const open = mission.goals.filter((g) => !progress.goals(mission.id).includes(g.id));
		message = open.length
			? { kind: 'feedback', feedback: feedback(open, figures, expected) }
			: null;
	}

	function restart() {
		progress.restart(mission.id);
		panel?.resetScope();
		hintsShown = 0;
		showSolution = false;
		message = { kind: 'restarted' };
	}

	const label = (id: string) => mission.goals.find((g) => g.id === id)?.label[lang] ?? id;
	const code = (s: string) => '`' + s + '`';
	const list = (xs: string[], max = 8) =>
		xs.length > max ? `${xs.slice(0, max).join(', ')}, …` : xs.join(', ');
	const libraries = (libs: Library[]) => list([...new Set(libs.map((l) => LIBRARY_NAMES[l]))]);
	const others = (g: Goal) => accepted(g).filter((l) => l !== mission.library);

	function feedbackText(f: Feedback): string {
		if (f.kind === 'noFigure') return t(lang, 'missions.feedbackNoFigure');
		if (f.kind === 'none') return t(lang, 'missions.feedbackNone');
		const goal = f.goal.label[lang];
		const mark = (k: string) => t(lang, `missions.mark.${k}` as 'missions.mark.bar');
		switch (f.kind) {
			case 'library':
				return t(lang, 'missions.feedbackLibrary', { goal, libraries: libraries(f.accepted) });
			case 'panels':
				return f.expected.length === 1
					? t(lang, 'missions.feedbackOnePanel', { goal, actual: f.actual })
					: t(lang, 'missions.feedbackPanels', {
							goal,
							values: list(f.expected.map(code)),
							actual: f.actual
						});
			case 'coord':
				return t(lang, f.polar ? 'missions.feedbackPolar' : 'missions.feedbackNotPolar', { goal });
			case 'scale':
				return t(lang, 'missions.feedbackScale', {
					goal,
					axis: f.axis,
					expected: t(lang, `missions.scale.${f.expected}`),
					actual: t(lang, `missions.scale.${f.actual}`)
				});
			case 'categories':
				return t(lang, 'missions.feedbackCategories', {
					goal,
					axis: f.axis,
					categories: list(f.expected.map(code))
				});
			case 'marks':
				return t(lang, 'missions.feedbackMarks', { goal, marks: f.missing.map(mark).join(', ') });
			case 'extra':
				return t(lang, 'missions.feedbackExtra', { goal, marks: f.extra.map(mark).join(', ') });
			case 'count':
				return t(lang, 'missions.feedbackCount', {
					goal,
					expected: f.expected,
					actual: f.actual,
					mark: mark(f.mark)
				});
			case 'values':
				return t(lang, 'missions.feedbackValues', { goal, mark: mark(f.mark) });
			case 'legend':
				return t(lang, 'missions.feedbackLegend', { goal, entries: list(f.entries.map(code)) });
			case 'colorbar':
				return t(lang, 'missions.feedbackColorbar', { goal });
			case 'order':
				return t(lang, 'missions.feedbackOrder', { goal, axis: f.axis });
			case 'colors':
				return t(lang, 'missions.feedbackColors', { goal });
			case 'text': {
				const which = t(lang, `missions.text.${f.which}`);
				return f.expected === null
					? t(lang, 'missions.feedbackTextSet', { goal, which })
					: t(lang, 'missions.feedbackTextSame', { goal, which, text: f.expected });
			}
		}
	}
</script>

<div class="story">
	<RichText text={mission.story[lang]} />
</div>

<section aria-labelledby="goals-h">
	<h2 id="goals-h">{t(lang, 'missions.goals')}</h2>
	<ul class="goals">
		{#each mission.goals as g (g.id)}
			{@const done = reached.includes(g.id)}
			<li class:done>
				<span class="check" aria-hidden="true">{done ? '✓' : ''}</span>
				<span>
					<RichText text={g.label[lang]} inline />
					<span class="libs">
						{t(lang, 'missions.accepts', { libraries: libraries(accepted(g)) })}
					</span>
					<span class="visually-hidden">
						({t(lang, done ? 'missions.goalDone' : 'missions.goalOpen')})
					</span>
				</span>
			</li>
		{/each}
	</ul>
	<p class="how">{t(lang, 'missions.howTo')}</p>
</section>

<PythonPanel
	bind:this={panel}
	code={startCode(mission)}
	scope={`mission:${mission.id}`}
	label={t(lang, 'missions.editor')}
	{onran}
>
	{#snippet status()}
		<div class="messages" aria-live="polite">
			{#if message?.kind === 'reached'}
				<p class="msg reached">
					<span aria-hidden="true">✓</span>
					<RichText
						inline
						text={message.goals.length === 1
							? t(lang, 'missions.reached', { goal: label(message.goals[0]) })
							: t(lang, 'missions.reachedMany', { n: message.goals.length })}
					/>
				</p>
			{:else if message?.kind === 'feedback'}
				<p class="msg hint"><RichText inline text={feedbackText(message.feedback)} /></p>
			{:else if message?.kind === 'checking'}
				<p class="msg">{t(lang, 'missions.checking')}</p>
			{:else if message?.kind === 'error'}
				<p class="msg hint">{t(lang, 'missions.feedbackError')}</p>
			{:else if message?.kind === 'restarted'}
				<p class="msg">{t(lang, 'missions.restartDone')}</p>
			{/if}
		</div>
	{/snippet}
</PythonPanel>

<div class="after" aria-live="polite">
	{#if complete}
		<div class="success panel">
			<h2>{t(lang, 'missions.success')}</h2>
			<RichText text={mission.success[lang]} />
			{#if next}
				<a class="button primary" href={missionHref(lang, next.id)}>
					{t(lang, 'missions.next', { title: next.title[lang] })} →
				</a>
			{:else}
				<a class="button" href={missionsHref(lang)}>{t(lang, 'missions.allDone')}</a>
			{/if}
		</div>
	{/if}
</div>

<section aria-labelledby="hints-h">
	<h2 id="hints-h">{t(lang, 'missions.hints')}</h2>
	{#if hintsShown}
		<ol class="hints">
			{#each mission.hints.slice(0, hintsShown) as h, i (i)}
				<li><RichText text={h[lang]} inline /></li>
			{/each}
		</ol>
	{/if}
	<div class="actions">
		{#if hintsShown < mission.hints.length}
			<button class="button" onclick={() => hintsShown++}>
				{t(lang, hintsShown ? 'missions.anotherHint' : 'missions.hint', {
					shown: hintsShown,
					n: mission.hints.length
				})}
			</button>
		{/if}
		<button
			class="button"
			aria-expanded={showSolution}
			onclick={() => (showSolution = !showSolution)}
		>
			{t(lang, showSolution ? 'missions.hideSolution' : 'missions.solution')}
		</button>
		<button class="button" onclick={restart}>{t(lang, 'missions.restart')}</button>
	</div>
	{#if showSolution}
		<ol class="solution">
			{#each mission.goals as g (g.id)}
				{@const solution = referenceCode(mission, g)}
				<li>
					<p><RichText text={g.label[lang]} inline /></p>
					<pre>{solution}</pre>
					<button class="button small" onclick={() => panel?.setCode(solution)}>
						{t(lang, 'missions.useCode')}
					</button>
					{#if others(g).length}
						<details>
							<summary>{t(lang, 'missions.otherLibraries')}</summary>
							{#each others(g) as lib (lib)}
								{@const other = referenceCode(mission, g, lib)}
								<h3>{LIBRARY_NAMES[lib]}</h3>
								<pre>{other}</pre>
								<button class="button small" onclick={() => panel?.setCode(other)}>
									{t(lang, 'missions.useCode')}
								</button>
							{/each}
						</details>
					{/if}
				</li>
			{/each}
		</ol>
	{/if}
</section>

<style>
	.story :global(p) {
		font-size: 1.05rem;
	}
	h2 {
		font-size: 1.1rem;
		margin: 1.75rem 0 0.6rem;
	}
	.goals {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		gap: 0.4rem;
	}
	.goals li {
		display: flex;
		gap: 0.6rem;
		align-items: baseline;
	}
	.how {
		margin: 0.75rem 0 0;
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.libs {
		margin-left: 0.4rem;
		font-size: 0.82rem;
		color: var(--ink-2);
	}
	details {
		margin-top: 0.5rem;
	}
	summary {
		cursor: pointer;
		font-size: 0.9rem;
		font-weight: 600;
	}
	details h3 {
		font-size: 0.9rem;
		margin: 0.6rem 0 0.25rem;
	}
	.check {
		flex: none;
		display: inline-grid;
		place-items: center;
		width: 1.25rem;
		height: 1.25rem;
		border-radius: 50%;
		border: 2px solid var(--border);
		font-size: 0.8rem;
		font-weight: 700;
		transform: translateY(0.2rem);
	}
	.done .check {
		border-color: var(--good);
		background: var(--good);
		color: var(--page);
	}
	.messages:empty {
		display: none;
	}
	.messages {
		border-top: 1px solid var(--border);
		padding: 0.75rem 1rem;
	}
	.after:empty {
		display: none;
	}
	.msg {
		margin: 0;
		padding: 0.5rem 0.8rem;
		border-left: 3px solid var(--border);
		background: var(--surface-2);
	}
	.msg.reached {
		border-left-color: var(--good);
		background: color-mix(in srgb, var(--good) 10%, transparent);
		font-weight: 600;
	}
	.msg.hint {
		border-left-color: var(--series-2);
		background: color-mix(in srgb, var(--series-2) 8%, transparent);
	}
	.success {
		padding: 1rem 1.2rem;
		border-color: var(--good);
	}
	.success h2 {
		margin-top: 0;
	}
	.actions {
		display: flex;
		gap: 0.5rem;
		flex-wrap: wrap;
	}
	.button {
		display: inline-block;
		font: 600 0.9rem var(--font);
		padding: 0.45rem 0.9rem;
		border-radius: 6px;
		border: 1px solid var(--border);
		background: var(--surface);
		color: var(--ink);
		cursor: pointer;
		text-decoration: none;
	}
	.button:hover {
		border-color: var(--accent);
	}
	.button.primary {
		background: var(--accent-fill);
		border-color: var(--accent-fill);
		color: var(--accent-ink);
	}
	.button.small {
		font-size: 0.82rem;
		padding: 0.25rem 0.6rem;
	}
	.hints {
		margin: 0 0 0.75rem;
		padding-left: 1.4rem;
		display: grid;
		gap: 0.4rem;
	}
	.solution {
		margin: 1rem 0 0;
		padding-left: 1.4rem;
		display: grid;
		gap: 1rem;
	}
	.solution p {
		margin: 0 0 0.3rem;
	}
	.solution pre {
		margin: 0 0 0.4rem;
		padding: 0.5rem 0.75rem;
		white-space: pre-wrap;
		font: 0.88rem var(--mono);
		background: var(--surface-2);
		border-radius: 6px;
	}
</style>
