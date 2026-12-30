<!-- "Open in the builder": a lesson's chart as a link to the chart builder (the state in `?c=`), where
     you change its columns and marks yourself. Shows nothing when the builder can't carry the whole
     chart (a layer, polar coordinates …), so the link never opens a different picture. -->
<script lang="ts">
	import type { ChartSpec } from '#lib/gg/spec.ts';
	import type { Lang } from '#lib/i18n/index.ts';
	import { builderHref } from '#lib/paths.ts';
	import { specParam } from './url.ts';

	let { spec, lang, label }: { spec: ChartSpec; lang: Lang; label?: string } = $props();

	const param = $derived(specParam(spec));
	const text = $derived(
		label ?? { en: 'Open in the chart builder', de: 'Im Diagramm-Baukasten öffnen' }[lang]
	);
</script>

{#if param}
	<p class="open-builder"><a href={`${builderHref(lang)}?c=${param}`}>{text} →</a></p>
{/if}

<style>
	.open-builder {
		margin: 0.4rem 0 0;
		font-size: 0.9rem;
	}
</style>
