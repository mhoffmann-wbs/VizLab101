<!--
	One Chart Doctor case: the story, the broken chart's code, then two steps. 1. Diagnosis: tick the
	faults from the fixed list and check them against the case's (doctor/check.ts diagnose). 2.
	Treatment, once the diagnosis is complete: every run is compared with the fix's reference figure
	(the solution in the case's library, run in a fresh namespace) and checked for every fault a
	detector can see (doctor/check.ts treat, doctor/faults.ts).
-->
<script lang="ts" module>
	import type { FigSpec } from '#lib/python/figspec.ts';
	// Reference figures per case, kept while you stay on the site (one worker). Not state.
	// eslint-disable-next-line svelte/prefer-svelte-reactivity
	const references = new Map<string, Promise<FigSpec | null>>();
</script>

<script lang="ts">
	import { onMount } from 'svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import RichText from '#lib/ui/RichText.svelte';
	import { t, type Lang } from '#lib/i18n/index.ts';
	import {
		brokenCode,
		diagnose,
		fixCode,
		treat,
		type Diagnosis,
		type Treatment
	} from '#lib/doctor/check.ts';
	import { FAULTS, faultOf, type FaultId } from '#lib/doctor/faults.ts';
	import { doctorProgress } from '#lib/doctor/progress.svelte.ts';
	import type { DoctorCase } from '#lib/doctor/types.ts';
	import { accepted, LIBRARY_NAMES } from '#lib/missions/check.ts';
	import { feedbackText, libraries } from '#lib/missions/feedback.ts';
	import { figspecsOf } from '#lib/missions/figures.ts';
	import { getModule } from '#lib/modules/registry.ts';
	import { doctorCaseHref, doctorHref, moduleHref } from '#lib/paths.ts';
	import { runPythonCell, type RunResult } from '#lib/python/runner.ts';

	let {
		doctorCase: c,
		next,
		lang
	}: { doctorCase: DoctorCase; next?: DoctorCase; lang: Lang } = $props();

	let panel = $state<PythonPanel>();
	let ticked = $state<FaultId[]>([]);
	let result = $state<Diagnosis | null>(null);
	let hintsShown = $state(0);
	let showSolution = $state(false);
	let message = $state<
		| { kind: 'checking' }
		| { kind: 'error' }
		| { kind: 'treatment'; treatment: Treatment }
		| { kind: 'restarted' }
		| null
	>(null);

	onMount(() => doctorProgress.load());

	const status = $derived(doctorProgress.of(c.id));

	function check() {
		result = diagnose(c, ticked);
		if (result.complete) doctorProgress.set(c.id, { diagnosed: true });
	}
	function reveal() {
		ticked = [...c.faults];
		check();
	}

	function referenceFor(dc: DoctorCase): Promise<FigSpec | null> {
		let p = references.get(dc.id);
		if (!p) {
			p = (async () => {
				const r = await runPythonCell(fixCode(dc), { scope: 'reference', fresh: true });
				if (r.type !== 'result') return null;
				return (await figspecsOf(r.figures))[0] ?? null;
			})();
			// A failed download shouldn't stick: the next run tries again.
			p.then((fs) => {
				if (!fs) references.delete(dc.id);
			});
			references.set(dc.id, p);
		}
		return p;
	}

	async function onran({ result: run }: { code: string; result: RunResult }) {
		if (!doctorProgress.of(c.id).diagnosed) return;
		if (run.type === 'error') {
			message = { kind: 'error' };
			return;
		}
		message = { kind: 'checking' };
		const figures = await figspecsOf(run.figures);
		const reference = await referenceFor(c);
		if (!reference) {
			message = null;
			return;
		}
		const treatment = treat(c, figures, reference);
		if (treatment.kind === 'fixed') doctorProgress.set(c.id, { fixed: true });
		message = { kind: 'treatment', treatment };
	}

	function restart() {
		doctorProgress.restart(c.id);
		panel?.setCode(brokenCode(c));
		panel?.resetScope();
		ticked = [];
		result = null;
		hintsShown = 0;
		showSolution = false;
		message = { kind: 'restarted' };
	}

	const names = (ids: FaultId[]) => ids.map((id) => faultOf(id).name[lang]).join('; ');
	const moduleOf = (path: string) => {
		const [chapter, slug] = path.split('/');
		return {
			href: moduleHref(lang, chapter, slug),
			title: getModule(chapter, slug)?.title[lang] ?? path
		};
	};
	const others = $derived(accepted(c.fix).filter((l) => l !== c.library));
</script>

<div class="story">
	<RichText text={c.story[lang]} />
</div>

<PythonPanel
	bind:this={panel}
	code={brokenCode(c)}
	scope={`doctor:${c.id}`}
	label={t(lang, 'doctor.editor')}
	{onran}
>
	{#snippet status()}
		<div class="messages" aria-live="polite">
			{#if message?.kind === 'treatment'}
				{@const tr = message.treatment}
				{#if tr.kind === 'fixed'}
					<p class="msg reached"><span aria-hidden="true">✓</span> {t(lang, 'doctor.cured')}</p>
				{:else if tr.kind === 'fault'}
					<p class="msg hint">
						{t(lang, 'doctor.stillThere', { fault: faultOf(tr.fault).name[lang] })}
					</p>
				{:else}
					<p class="msg hint"><RichText inline text={feedbackText(lang, tr.feedback)} /></p>
				{/if}
			{:else if message?.kind === 'checking'}
				<p class="msg">{t(lang, 'doctor.checking')}</p>
			{:else if message?.kind === 'error'}
				<p class="msg hint">{t(lang, 'missions.feedbackError')}</p>
			{:else if message?.kind === 'restarted'}
				<p class="msg">{t(lang, 'doctor.restartDone')}</p>
			{/if}
		</div>
	{/snippet}
</PythonPanel>

<section aria-labelledby="step1-h">
	<h2 id="step1-h">{t(lang, 'doctor.step1')}</h2>
	{#if status.diagnosed}
		<p class="done"><span class="check" aria-hidden="true">✓</span> {t(lang, 'doctor.complete')}</p>
		<h3>{t(lang, 'doctor.whatItDoes')}</h3>
		<ul class="why">
			{#each c.faults as id (id)}
				{@const f = faultOf(id)}
				{@const m = moduleOf(f.module)}
				<li>
					<strong>{f.name[lang]}.</strong>
					{f.why[lang]}
					<a href={m.href}>{t(lang, 'doctor.learnMore', { module: m.title })}</a>
				</li>
			{/each}
		</ul>
	{:else}
		<p>{t(lang, 'doctor.step1Intro')}</p>
		<fieldset>
			<legend class="visually-hidden">{t(lang, 'doctor.faultList')}</legend>
			{#each FAULTS as f (f.id)}
				<label class="fault">
					<input type="checkbox" value={f.id} bind:group={ticked} />
					<span>{f.name[lang]}</span>
				</label>
			{/each}
		</fieldset>
		<div class="actions">
			<button class="button primary" onclick={check}>{t(lang, 'doctor.check')}</button>
			<button class="button" onclick={reveal}>{t(lang, 'doctor.showDiagnosis')}</button>
		</div>
		<div aria-live="polite">
			{#if result && !result.complete}
				<div class="msg hint result">
					{#if result.found.length}<p>
							{t(lang, 'doctor.found', { faults: names(result.found) })}
						</p>{/if}
					{#if result.missed.length}<p>
							{t(lang, 'doctor.missed', { n: result.missed.length })}
						</p>{/if}
					{#if result.wrong.length}<p>
							{t(lang, 'doctor.wrong', { faults: names(result.wrong) })}
						</p>{/if}
				</div>
			{/if}
		</div>
	{/if}
</section>

<section aria-labelledby="step2-h">
	<h2 id="step2-h">{t(lang, 'doctor.step2')}</h2>
	{#if status.diagnosed}
		<p>{t(lang, 'doctor.step2Intro')}</p>
		<p class="goal">
			<span class="check" class:on={status.fixed} aria-hidden="true">
				{status.fixed ? '✓' : ''}
			</span>
			<span>
				<RichText text={c.fix.label[lang]} inline />
				<span class="libs">
					{t(lang, 'doctor.accepts', { libraries: libraries(accepted(c.fix)) })}
				</span>
			</span>
		</p>
	{:else}
		<p class="locked">{t(lang, 'doctor.step2Locked')}</p>
	{/if}
</section>

<div class="after" aria-live="polite">
	{#if status.fixed}
		<div class="success panel">
			<h2>{t(lang, 'doctor.success')}</h2>
			<RichText text={c.success[lang]} />
			{#if next}
				<a class="button primary" href={doctorCaseHref(lang, next.id)}>
					{t(lang, 'doctor.next', { title: next.title[lang] })} →
				</a>
			{:else}
				<a class="button" href={doctorHref(lang)}>{t(lang, 'doctor.allDone')}</a>
			{/if}
		</div>
	{/if}
</div>

{#if status.diagnosed}
	<section aria-labelledby="hints-h">
		<h2 id="hints-h">{t(lang, 'missions.hints')}</h2>
		{#if hintsShown}
			<ol class="hints">
				{#each c.hints.slice(0, hintsShown) as h, i (i)}
					<li><RichText text={h[lang]} inline /></li>
				{/each}
			</ol>
		{/if}
		<div class="actions">
			{#if hintsShown < c.hints.length}
				<button class="button" onclick={() => hintsShown++}>
					{t(lang, hintsShown ? 'missions.anotherHint' : 'missions.hint', {
						shown: hintsShown,
						n: c.hints.length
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
			<button class="button" onclick={restart}>{t(lang, 'doctor.restart')}</button>
		</div>
		{#if showSolution}
			{@const solution = fixCode(c)}
			<div class="solution">
				<pre>{solution}</pre>
				<button class="button small" onclick={() => panel?.setCode(solution)}>
					{t(lang, 'missions.useCode')}
				</button>
				{#if others.length}
					<details>
						<summary>{t(lang, 'missions.otherLibraries')}</summary>
						{#each others as lib (lib)}
							{@const other = fixCode(c, lib)}
							<h3>{LIBRARY_NAMES[lib]}</h3>
							<pre>{other}</pre>
							<button class="button small" onclick={() => panel?.setCode(other)}>
								{t(lang, 'missions.useCode')}
							</button>
						{/each}
					</details>
				{/if}
			</div>
		{/if}
	</section>
{/if}

<style>
	.story :global(p) {
		font-size: 1.05rem;
	}
	h2 {
		font-size: 1.1rem;
		margin: 1.75rem 0 0.6rem;
	}
	h3 {
		font-size: 0.95rem;
		margin: 0.75rem 0 0.4rem;
	}
	fieldset {
		border: none;
		padding: 0;
		margin: 0 0 0.75rem;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
		gap: 0.35rem 1rem;
	}
	.fault {
		display: flex;
		gap: 0.5rem;
		align-items: baseline;
		cursor: pointer;
	}
	.why {
		margin: 0;
		padding-left: 1.2rem;
		display: grid;
		gap: 0.5rem;
	}
	.done,
	.goal {
		display: flex;
		gap: 0.6rem;
		align-items: baseline;
		margin: 0;
	}
	.done {
		font-weight: 600;
	}
	.locked {
		color: var(--ink-2);
	}
	.libs {
		margin-left: 0.4rem;
		font-size: 0.82rem;
		color: var(--ink-2);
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
	.done .check,
	.check.on {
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
	.result {
		margin-top: 0.75rem;
	}
	.result p {
		margin: 0.15rem 0;
	}
	.success {
		padding: 1rem 1.2rem;
		border-color: var(--good);
		margin-top: 1.25rem;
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
		margin-top: 1rem;
	}
	.solution pre {
		margin: 0 0 0.4rem;
		padding: 0.5rem 0.75rem;
		white-space: pre-wrap;
		font: 0.88rem var(--mono);
		background: var(--surface-2);
		border-radius: 6px;
	}
	details {
		margin-top: 0.5rem;
	}
	summary {
		cursor: pointer;
		font-size: 0.9rem;
		font-weight: 600;
	}
</style>
