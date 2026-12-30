<!-- The Python scratchpad (after PandasLab101's sandbox): one panel that runs like a notebook cell in
     its own namespace (variables carry over between runs; "Clear variables" empties it), the six
     tables with their columns and first lines, and a history of the code you ran, kept in
     localStorage. The builder hands its code over with `setCode`. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { datasetCsv, skerryholm } from '#lib/data/index.ts';
	import { fmt, t, type Lang } from '#lib/i18n/index.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import type { RunResult } from '#lib/python/runner.ts';

	let { lang }: { lang: Lang } = $props();

	const START = `import pandas as pd
import altair as alt

captures = pd.read_csv("captures.csv")
captures.head()
`;

	interface Entry {
		code: string;
		ok: boolean;
	}
	const KEY = 'vizlab-scratchpad-history';
	const MAX = 50;

	let panel = $state<PythonPanel>();
	let root = $state<HTMLElement>();
	let history = $state<Entry[]>([]);
	let cleared = $state(false);
	let selected = $state<string | null>(null);

	onMount(() => {
		try {
			const stored = JSON.parse(localStorage.getItem(KEY) ?? '[]');
			if (Array.isArray(stored))
				history = stored.filter(
					(e): e is Entry => typeof e?.code === 'string' && typeof e.ok === 'boolean'
				);
		} catch {
			// Unreadable entry: start with an empty history.
		}
	});

	function save() {
		try {
			localStorage.setItem(KEY, JSON.stringify(history));
		} catch {
			// Storage unavailable: the history lasts for this page view.
		}
	}

	function onran({ code, result }: { code: string; result: RunResult }) {
		cleared = false;
		const text = code.trim();
		if (!text) return;
		history = [
			{ code: text, ok: result.type === 'result' },
			...history.filter((e) => e.code !== text)
		].slice(0, MAX);
		save();
	}

	/** Puts code into the editor and brings the scratchpad into view. */
	export function setCode(code: string) {
		panel?.setCode(code);
		root?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}

	const files = datasetCsv();
	const info = $derived.by(() => {
		const table = skerryholm.find((x) => x.name === selected);
		if (!table) return null;
		const file = `${table.name}.csv`;
		return {
			table,
			file,
			head: files[file].trimEnd().split('\n').slice(0, 6).join('\n')
		};
	});
</script>

<section class="scratch" bind:this={root} aria-labelledby="scratch-h">
	<h2 id="scratch-h">{t(lang, 'scratch.title')}</h2>
	<p class="lead">{t(lang, 'scratch.intro')}</p>

	<PythonPanel
		bind:this={panel}
		code={START}
		scope="scratchpad"
		label={t(lang, 'scratch.editor')}
		{onran}
	>
		{#snippet status()}
			<div class="vars">
				<button
					type="button"
					onclick={() => {
						panel?.resetScope();
						cleared = true;
					}}
				>
					{t(lang, 'scratch.clearVariables')}
				</button>
				<span aria-live="polite">{cleared ? t(lang, 'scratch.variablesCleared') : ''}</span>
			</div>
		{/snippet}
	</PythonPanel>

	<div class="below">
		<section aria-labelledby="data-h">
			<h3 id="data-h">{t(lang, 'scratch.data')}</h3>
			<ul class="tables">
				{#each skerryholm as tb (tb.name)}
					<li>
						<button
							type="button"
							aria-pressed={selected === tb.name}
							onclick={() => (selected = selected === tb.name ? null : tb.name)}
						>
							<code>{tb.name}</code>
						</button>
					</li>
				{/each}
			</ul>
			<div aria-live="polite">
				{#if info}
					<p class="info">
						<strong>{info.file}</strong>: {info.table.description[lang]}
						{t(lang, 'scratch.shape', {
							rows: fmt(lang, info.table.rows.length, 0),
							cols: info.table.columns.length
						})}.
					</p>
					<p class="cols">
						{#each info.table.columns as c (c.name)}
							<span><code>{c.name}</code> <small>{c.type}</small></span>
						{/each}
					</p>
					<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
					<pre
						class="head"
						tabindex="0"
						aria-label={t(lang, 'scratch.head', { file: info.file })}>{info.head}</pre>
					<button
						type="button"
						onclick={() =>
							setCode(
								`import pandas as pd\n\n${info.table.name} = pd.read_csv("${info.file}")\n${info.table.name}.head()\n`
							)}
					>
						{t(lang, 'scratch.load', { file: info.file })}
					</button>
				{:else}
					<p class="muted">{t(lang, 'scratch.hint')}</p>
				{/if}
			</div>
		</section>

		<section class="history" aria-labelledby="history-h">
			<div class="history-head">
				<h3 id="history-h">{t(lang, 'scratch.history')}</h3>
				{#if history.length}
					<button
						type="button"
						onclick={() => {
							history = [];
							save();
						}}
					>
						{t(lang, 'scratch.clearHistory')}
					</button>
				{/if}
			</div>
			{#if history.length}
				<ol>
					{#each history as e (e.code)}
						<li>
							<button type="button" class="entry" onclick={() => panel?.setCode(e.code + '\n')}>
								<code>{e.code}</code>
								{#if !e.ok}<small class="failed">{t(lang, 'scratch.failed')}</small>{/if}
							</button>
						</li>
					{/each}
				</ol>
			{:else}
				<p class="muted">{t(lang, 'scratch.historyEmpty')}</p>
			{/if}
		</section>
	</div>
</section>

<style>
	.scratch {
		margin-top: 2.5rem;
		scroll-margin-top: 4rem;
	}
	h2 {
		font-size: 1.3rem;
		margin: 0 0 0.4rem;
	}
	h3 {
		font-size: 1rem;
		margin: 1.2rem 0 0.5rem;
	}
	.lead {
		max-width: var(--content-width);
		color: var(--ink-2);
	}
	button {
		font: inherit;
		font-size: 0.85rem;
		padding: 0.25rem 0.6rem;
		color: var(--ink);
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		cursor: pointer;
	}
	button:hover,
	button[aria-pressed='true'] {
		border-color: var(--accent);
	}
	.vars {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		flex-wrap: wrap;
		border-top: 1px solid var(--border);
		padding: 0.6rem 1rem;
		color: var(--ink-2);
		font-size: 0.9rem;
	}
	.below {
		display: grid;
		grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
		gap: 1.5rem;
		align-items: start;
	}
	@media (max-width: 1000px) {
		.below {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.tables {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		gap: 0.5rem;
		flex-wrap: wrap;
	}
	.info {
		margin: 1rem 0 0.4rem;
		color: var(--ink-2);
	}
	.info strong {
		color: var(--ink);
		font-family: var(--mono);
	}
	.cols {
		display: flex;
		flex-wrap: wrap;
		column-gap: 0.7rem;
		margin: 0 0 0.5rem;
		line-height: 1.8;
	}
	.cols small {
		color: var(--muted);
	}
	.head {
		overflow-x: auto;
		padding: 0.6rem 0.8rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		font-family: var(--mono);
		font-size: 0.85rem;
	}
	.muted {
		color: var(--muted);
	}
	.history-head {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 0.5rem;
	}
	.history ol {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 0.4rem;
		max-height: 32rem;
		overflow-y: auto;
	}
	.entry {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
		width: 100%;
		text-align: left;
		padding: 0.45rem 0.6rem;
	}
	.entry code {
		font: 0.82rem var(--mono);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
		display: -webkit-box;
		-webkit-line-clamp: 4;
		line-clamp: 4;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	.failed {
		color: var(--critical);
	}
</style>
