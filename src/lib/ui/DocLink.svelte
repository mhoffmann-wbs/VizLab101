<!--
	Inline link to the official docs. An API is written as code (<DocLink lib="seaborn" api="histplot" />
	→ `sns.histplot`), a guide by its title (<DocLink lib="altair" guide="marks/bar" />). Use it in content
	wherever an API is named.
-->
<script lang="ts">
	import { docHref, docLabel, type DocRef } from '#lib/docs/index.ts';

	let { label, ...ref }: DocRef & { label?: string } = $props();

	const href = $derived(docHref(ref as DocRef));
	const text = $derived(label ?? docLabel(ref as DocRef));
	const api = $derived('api' in ref);
</script>

<a class="doc" class:api {href} target="_blank" rel="noopener external">
	{#if api}<code>{text}</code>{:else}{text}{/if}
</a>

<style>
	/* The link blue fails AA on the tinted code chip; the text-safe series ink passes in both themes. */
	.doc.api code {
		color: var(--series-1-ink);
	}
</style>
