<!--
	One figure from a Python run (figures.ts): a matplotlib/seaborn PNG as an image, a plotly figure with
	plotly.js, an Altair chart with vega-embed. The two JS runtimes are large (plotly.js ~4.7 MB), so they
	are imported only when such a figure arrives, never by a prerendered page.
-->
<script lang="ts">
	import { currentLang, t } from '#lib/i18n/index.ts';
	import type { Figure } from './figures.ts';

	let { figure, n }: { figure: Figure; n: number } = $props();
	const lang = $derived(currentLang());
	const lib = $derived(figure.kind === 'plotly' ? 'plotly' : 'Altair');

	let host = $state<HTMLDivElement>();
	let failed = $state(false);

	$effect(() => {
		const el = host;
		if (!el || figure.kind === 'png') return;
		const { kind, spec } = figure;
		let cancelled = false;
		let cleanup: (() => void) | undefined;
		(async () => {
			if (kind === 'plotly') {
				const { default: Plotly } = await import('plotly.js-dist-min');
				if (cancelled) return;
				// The frames too: without them an animation's play button and slider do nothing.
				const { data, layout, frames } = JSON.parse(spec);
				const config = { responsive: true, displaylogo: false };
				await Plotly.newPlot(el, { data, layout, frames, config });
				cleanup = () => Plotly.purge(el);
			} else {
				const { default: embed } = await import('vega-embed');
				if (cancelled) return;
				const result = await embed(el, JSON.parse(spec), { actions: false });
				cleanup = () => result.finalize();
			}
			if (cancelled) cleanup();
		})().catch(() => (failed = true));
		return () => {
			cancelled = true;
			cleanup?.();
		};
	});
</script>

{#if figure.kind === 'png'}
	<img src="data:image/png;base64,{figure.data}" alt={t(lang, 'python.figure', { n })} />
{:else}
	<div class="chart" role="group" aria-label={t(lang, 'python.figureInteractive', { n, lib })}>
		{#if failed}
			<p class="failed">{t(lang, 'python.figureFailed', { lib })}</p>
		{/if}
		<div bind:this={host}></div>
	</div>
{/if}

<style>
	img,
	.chart {
		display: block;
		max-width: 100%;
		margin: 0.5rem 0;
		border-radius: 6px;
		/* Each library draws on white by default; keep that in the dark theme too, as for the PNGs. */
		background: #fff;
		color: #0b0b0b;
	}
	.chart {
		overflow-x: auto;
		padding: 0.25rem;
	}
	.failed {
		margin: 0.5rem;
		color: #a40000;
	}
</style>
