<script lang="ts">
	import { onMount } from 'svelte';
	import PageMeta from '#lib/ui/PageMeta.svelte';
	import { t } from '#lib/i18n/index.ts';
	import { cases } from '#lib/doctor/cases.ts';
	import { doctorProgress } from '#lib/doctor/progress.svelte.ts';
	import { doctorCaseHref } from '#lib/paths.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const lang = $derived(data.lang);

	onMount(() => doctorProgress.load());
</script>

<PageMeta
	title={`${t(lang, 'doctor.title')} – VizLab101`}
	description={t(lang, 'doctor.intro')}
	{lang}
/>

<div class="wrap">
	<header>
		<h1>{t(lang, 'doctor.title')}</h1>
		<p class="lead">{t(lang, 'doctor.intro')}</p>
	</header>

	<ol class="cases">
		{#each cases as c (c.id)}
			{@const status = doctorProgress.of(c.id)}
			<li>
				<a class="panel" class:complete={status.fixed} href={doctorCaseHref(lang, c.id)}>
					<strong>{c.title[lang]}</strong>
					<span class="status">
						{#if status.fixed}
							<span class="check" aria-hidden="true">✓</span>
							{t(lang, 'doctor.fixed')}
						{:else if status.diagnosed}
							{t(lang, 'doctor.diagnosed')}
						{:else}
							{c.faults.length === 1
								? t(lang, 'doctor.caseCountOne')
								: t(lang, 'doctor.caseCount', { n: c.faults.length })}
						{/if}
					</span>
				</a>
			</li>
		{/each}
	</ol>
</div>

<style>
	header {
		max-width: var(--content-width);
		margin-bottom: 1.5rem;
	}
	h1 {
		margin: 0.25rem 0 0.5rem;
	}
	.lead {
		font-size: 1.1rem;
		color: var(--ink-2);
	}
	.cases {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
		gap: 0.75rem;
	}
	.cases a {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		height: 100%;
		padding: 0.8rem 1rem;
		color: inherit;
		text-decoration: none;
	}
	.cases a:hover {
		border-color: var(--accent);
	}
	.cases strong {
		color: var(--accent);
	}
	.status {
		font-size: 0.88rem;
		color: var(--ink-2);
	}
	.complete .status {
		color: var(--ink);
		font-weight: 600;
	}
	.check {
		color: var(--good);
	}
</style>
