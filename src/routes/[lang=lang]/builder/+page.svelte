<!-- The chart builder (lib/builder): one grammar-of-graphics spec from menus, drawn by the engine and
     written for matplotlib, seaborn, plotly and Altair. -->
<script lang="ts">
	import Builder from '#lib/builder/Builder.svelte';
	import Scratchpad from '#lib/builder/Scratchpad.svelte';
	import { t } from '#lib/i18n/index.ts';
	import PageMeta from '#lib/ui/PageMeta.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const lang = $derived(data.lang);
	let scratch = $state<Scratchpad>();
</script>

<PageMeta
	title={`${t(lang, 'nav.builder')} – VizLab101`}
	description={t(lang, 'home.builder')}
	{lang}
/>

<div class="page">
	<h1>{t(lang, 'nav.builder')}</h1>
	<p class="lead">{t(lang, 'builder.intro')}</p>
	<Builder {lang} onscratch={(code) => scratch?.setCode(code)} />
	<Scratchpad {lang} bind:this={scratch} />
</div>

<style>
	.lead {
		max-width: var(--content-width);
		font-size: 1.05rem;
		color: var(--ink-2);
	}
</style>
