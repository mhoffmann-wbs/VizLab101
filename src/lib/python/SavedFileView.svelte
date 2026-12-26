<!--
	A picture file the code saved during the run (figures.ts, SavedFile), shown as it is on disk: a PNG
	at its own pixel size (one file pixel per CSS pixel, scrolling sideways when it is wider than the
	panel), an SVG at the size it states, a PDF only as a link. The dashed outline is the file's edge,
	so what `savefig` cut off is plain to see next to the panel's own figure.
-->
<script lang="ts">
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import type { SavedFile } from './figures.ts';

	let { file }: { file: SavedFile } = $props();
	const lang = $derived(currentLang());

	const MIME = {
		png: 'image/png',
		jpg: 'image/jpeg',
		svg: 'image/svg+xml',
		pdf: 'application/pdf'
	};
	const href = $derived(file.data ? `data:${MIME[file.kind]};base64,${file.data}` : undefined);
	const size = $derived(
		[
			file.width && file.height ? `${file.width} × ${file.height} px` : file.kind.toUpperCase(),
			`${fmt(lang, file.bytes / 1000, 1)} KB`
		].join(' · ')
	);
	const label = $derived(t(lang, 'python.savedFile', { name: file.name, size }));
</script>

<figure class="saved">
	<figcaption>
		<code>{file.name}</code>
		<span class="size">{size}</span>
		{#if href}
			<a {href} download={file.name}>{t(lang, 'python.download')}</a>
		{/if}
	</figcaption>
	{#if href && file.kind !== 'pdf'}
		<!-- Scrollable when wider than the panel: keyboard-reachable (WCAG 2.1.1), hence the tabindex. -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="frame" tabindex="0" role="group" aria-label={label}>
			<img src={href} alt={label} width={file.width} height={file.height} />
		</div>
	{:else if file.kind === 'pdf'}
		<p class="note">{t(lang, 'python.pdfNote')}</p>
	{/if}
</figure>

<style>
	.saved {
		margin: 0.5rem 0 0.75rem;
	}
	figcaption {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.2rem 0.75rem;
		font-size: 0.85rem;
		margin-bottom: 0.3rem;
	}
	.size {
		color: var(--muted);
		font-variant-numeric: tabular-nums;
	}
	.frame {
		overflow: auto;
		max-width: 100%;
		padding: 2px;
	}
	img {
		display: block;
		/* The file's own size, never scaled: what the file holds is the point. */
		max-width: none;
		height: auto;
		/* The library draws on white; keep it in the dark theme too, as FigureView does. */
		background: #fff;
		outline: 1.5px dashed var(--ink);
		outline-offset: 1px;
	}
	.note {
		margin: 0;
		font-size: 0.85rem;
		color: var(--muted);
	}
</style>
