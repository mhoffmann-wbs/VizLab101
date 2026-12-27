<!-- Ticks and formatters: the captures per month of the three strategies in a figure W × 3.6 in, the
     months named on the x axis in one of four ways (axis.ts). The sketch is drawn in points at a fixed
     scale, so a narrower figure is a narrower sketch. The ticks the locator returns past each end of
     the view are drawn dashed outside the Axes with the label they were given, which is where
     set_xticklabels' first name goes. A label that names the wrong month is struck through, labels
     that run into each other are marked; both are listed in words below the sketch. -->
<script lang="ts">
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import {
		CLASSES,
		HEIGHT,
		NAMES,
		MONTHS,
		SERIES,
		WAYS,
		WIDTH,
		YFORMATS,
		Y_CLASSES,
		code,
		labelWidth,
		state as axisState,
		type Way,
		type YFormat
	} from './axis.ts';

	const S = {
		en: {
			width: 'Figure width',
			way: 'Month names',
			ways: {
				numbers: 'none',
				labels: 'set_xticklabels',
				ticks: 'set_xticks(…, labels=)',
				formatter: 'set_major_formatter'
			} satisfies Record<Way, string>,
			yformat: 'y labels',
			yformats: { default: 'default', comma: '"{x:,.0f}"' } satisfies Record<YFormat, string>,
			inch: (v: string) => `${v} in`,
			locator: 'x locator',
			formatter: 'x formatter',
			yformatter: 'y formatter',
			ticks: 'ax.get_xticks()',
			hidden: 'outside the view, not drawn',
			verdict: 'Labels',
			ok: 'every label names its month',
			numbers: 'month numbers, no names',
			wrong: (n: number, list: string) => `${n} wrong: ${list}`,
			at: (label: string, m: string) => (label ? `“${label}” at ${m}` : `nothing at ${m}`),
			overlap: (n: number) => `${n} ${n === 1 ? 'pair runs' : 'pairs run'} into each other`,
			unnamed: (list: string) => `no name at ${list} (between two months)`,
			alt: (w: string, labels: string, verdict: string) =>
				`Sketch of the figure, ${w} inches wide: the captures per month of three strategies, with the x tick labels ${labels}. ${verdict}.`,
			title: 'Captures per month, 2026',
			captures: 'captures',
			code: 'Python for this choice'
		},
		de: {
			width: 'Breite der Figure',
			way: 'Monatsnamen',
			ways: {
				numbers: 'keine',
				labels: 'set_xticklabels',
				ticks: 'set_xticks(…, labels=)',
				formatter: 'set_major_formatter'
			} satisfies Record<Way, string>,
			yformat: 'y-Labels',
			yformats: { default: 'Standard', comma: '"{x:,.0f}"' } satisfies Record<YFormat, string>,
			inch: (v: string) => `${v} in`,
			locator: 'x-Locator',
			formatter: 'x-Formatter',
			yformatter: 'y-Formatter',
			ticks: 'ax.get_xticks()',
			hidden: 'außerhalb der Ansicht, nicht gezeichnet',
			verdict: 'Labels',
			ok: 'jedes Label nennt seinen Monat',
			numbers: 'Monatsnummern, keine Namen',
			wrong: (n: number, list: string) => `${n} falsch: ${list}`,
			at: (label: string, m: string) => (label ? `„${label}“ bei ${m}` : `nichts bei ${m}`),
			overlap: (n: number) => `${n} ${n === 1 ? 'Paar läuft' : 'Paare laufen'} ineinander`,
			unnamed: (list: string) => `kein Name bei ${list} (zwischen zwei Monaten)`,
			alt: (w: string, labels: string, verdict: string) =>
				`Skizze der Figure, ${w} Zoll breit: die Fänge pro Monat dreier Strategien, mit den x-Tick-Labels ${labels}. ${verdict}.`,
			title: 'Captures per month, 2026',
			captures: 'captures',
			code: 'Python für diese Wahl'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let width = $state(6.4);
	let way = $state<Way>('labels');
	let yformat = $state<YFormat>('default');

	const st = $derived(axisState(width, way, yformat));
	const n = (v: number) => fmt(lang, v, Number.isInteger(v) ? 0 : 1);
	/** The month a tick sits on, by name, or its number between two months. */
	const monthAt = (x: number) => (MONTHS.includes(x) ? NAMES[MONTHS.indexOf(x)] : n(x));

	const shown = $derived(st.xticks.filter((t) => t.shown));
	const wrongList = $derived(
		shown
			.filter((t) => t.wrong)
			.map((t) => s.at(t.label, monthAt(t.at)))
			.join(', ')
	);
	const unnamed = $derived(
		way === 'formatter' ? shown.filter((t) => !t.label).map((t) => n(t.at)) : []
	);
	const verdict = $derived(
		[
			way === 'numbers' ? s.numbers : st.wrong ? s.wrong(st.wrong, wrongList) : s.ok,
			...(unnamed.length ? [s.unnamed(unnamed.join(', '))] : []),
			...(st.overlaps ? [s.overlap(st.overlaps)] : [])
		].join('; ')
	);
	/** Shown labels that run into a neighbour. */
	const crowded = $derived.by(() => {
		const out: number[] = [];
		const named = shown.filter((t) => t.label);
		for (let i = 1; i < named.length; i++) {
			const gap = st.px(named[i].at) - st.px(named[i - 1].at);
			if (gap < (labelWidth(named[i].label) + labelWidth(named[i - 1].label)) / 2) {
				out.push(named[i].at, named[i - 1].at);
			}
		}
		return out;
	});

	// The figure in points (origin bottom left), with room for the ticks outside the view.
	const H = HEIGHT * 72;
	const PAD = { left: 40, right: 40, top: 4, bottom: 6 };
	const W = $derived(width * 72);
	const vw = $derived(PAD.left + W + PAD.right);
	const vh = PAD.top + H + PAD.bottom;
	const sx = (x: number) => PAD.left + x;
	const sy = (y: number) => PAD.top + H - y;
	const a = $derived(st.axes);
	const T = 3.5;
	const labelY = $derived(sy(a.y) + 2 * T + 7.6);
</script>

<div class="lesson">
	<div class="sliders">
		<Slider label={s.width} bind:value={width} {...WIDTH} format={(v) => s.inch(n(v))} />
	</div>
	<div class="controls">
		<span class="ctl-label" aria-hidden="true">{s.way}</span>
		<SegmentedControl
			label={s.way}
			options={WAYS.map((v) => ({ value: v, label: s.ways[v] }))}
			bind:value={way}
		/>
		<span class="ctl-label" aria-hidden="true">{s.yformat}</span>
		<SegmentedControl
			label={s.yformat}
			options={YFORMATS.map((v) => ({ value: v, label: s.yformats[v] }))}
			bind:value={yformat}
		/>
	</div>

	<div class="sketch">
		<svg
			viewBox="0 0 {vw} {vh}"
			style:width="{vw}px"
			role="img"
			aria-label={s.alt(n(width), shown.map((t) => t.label || '–').join(', '), verdict)}
		>
			<rect class="figure" x={sx(0)} y={sy(H)} width={W} height={H} />
			<rect class="patch" x={sx(a.x)} y={sy(a.y + a.height)} width={a.width} height={a.height} />

			<clipPath id="tf-clip">
				<rect x={sx(a.x)} y={sy(a.y + a.height)} width={a.width} height={a.height} />
			</clipPath>
			<g clip-path="url(#tf-clip)">
				{#each SERIES as ser, i (ser.strategy)}
					<polyline
						class="data c{i + 1}"
						points={ser.points.map((p) => `${sx(st.px(p.x))},${sy(st.py(p.y))}`).join(' ')}
					/>
				{/each}
			</g>
			<rect class="spines" x={sx(a.x)} y={sy(a.y + a.height)} width={a.width} height={a.height} />

			<!-- y ticks -->
			{#each st.yticks as t (t.at)}
				<line
					class="tick"
					x1={sx(a.x) - T}
					x2={sx(a.x)}
					y1={sy(st.py(t.at))}
					y2={sy(st.py(t.at))}
				/>
				<text class="tl" x={sx(a.x) - 2 * T} y={sy(st.py(t.at)) + 3.6} text-anchor="end">
					{t.label}
				</text>
			{/each}
			<text
				class="tl"
				transform="translate({sx(a.x) - 46} {sy(a.y + a.height / 2)}) rotate(-90)"
				text-anchor="middle"
			>
				{s.captures}
			</text>

			<!-- x ticks: drawn inside the view, dashed and muted outside it -->
			{#each st.xticks as t, i (i)}
				{@const x = sx(st.px(t.at))}
				<line class="tick" class:ghost={!t.shown} x1={x} x2={x} y1={sy(a.y)} y2={sy(a.y) + T} />
				{#if t.label}
					<text
						class="tl"
						class:ghost={!t.shown}
						class:wrong={t.wrong}
						class:crowded={crowded.includes(t.at)}
						{x}
						y={labelY}
						text-anchor="middle"
					>
						{t.label}
					</text>
				{/if}
			{/each}

			<text class="title" x={sx(a.x + a.width / 2)} y={sy(a.y + a.height + 6)} text-anchor="middle">
				{s.title}
			</text>
		</svg>
	</div>

	<dl class="facts">
		<dt>{s.locator}</dt>
		<dd><code>{CLASSES[way].locator}</code></dd>
		<dt>{s.formatter}</dt>
		<dd><code>{CLASSES[way].formatter}</code></dd>
		<dt>{s.yformatter}</dt>
		<dd><code>{Y_CLASSES[yformat]}</code></dd>
		<dt><code>{s.ticks}</code></dt>
		<dd>
			{#each st.xticks as t, i (i)}
				<span class:muted={!t.shown}>{n(t.at)}</span>{i < st.xticks.length - 1 ? ', ' : ''}
			{/each}
			{#if st.xticks.some((t) => !t.shown)}
				<span class="muted">
					({s.hidden}: {st.xticks
						.filter((t) => !t.shown)
						.map((t) => n(t.at))
						.join(', ')})
				</span>
			{/if}
		</dd>
		<dt>{s.verdict}</dt>
		<dd aria-live="polite">
			<strong class:warn={st.wrong > 0 || st.overlaps > 0}>{verdict}</strong>
		</dd>
	</dl>

	{#key code(width, way, yformat)}
		<PythonPanel code={code(width, way, yformat)} label={s.code} />
	{/key}
</div>

<style>
	.lesson {
		margin: 1.25rem 0;
		padding: 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
	}
	.sliders {
		max-width: 22rem;
		margin-bottom: 0.75rem;
	}
	.controls {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: center;
		gap: 0.5rem 0.6rem;
		margin-bottom: 0.6rem;
	}
	.ctl-label,
	.muted {
		font-size: 0.85rem;
		color: var(--muted);
	}
	.sketch {
		overflow-x: auto;
	}
	svg {
		display: block;
		max-width: 100%;
		height: auto;
		font-family: var(--font);
	}
	.figure {
		fill: var(--surface-2);
		stroke: var(--axis);
		stroke-width: 1;
	}
	.patch {
		fill: var(--surface);
	}
	.spines {
		fill: none;
		stroke: var(--ink);
		stroke-width: 0.8;
	}
	.tick {
		stroke: var(--ink);
		stroke-width: 0.8;
	}
	.tick.ghost {
		stroke: var(--muted);
		stroke-dasharray: 1.5 1.5;
	}
	.tl {
		font-size: 10px;
		fill: var(--ink);
	}
	.tl.ghost {
		fill: var(--muted);
		font-style: italic;
	}
	.tl.wrong {
		fill: var(--critical);
		font-weight: 700;
		text-decoration: line-through;
	}
	.tl.crowded {
		fill: var(--critical);
	}
	.title {
		font-size: 12px;
		fill: var(--ink);
	}
	.data {
		fill: none;
		stroke-width: 1.5;
	}
	.c1 {
		stroke: var(--series-1);
	}
	.c2 {
		stroke: var(--series-2);
	}
	.c3 {
		stroke: var(--series-3);
	}
	.facts {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: 0.2rem 0.8rem;
		margin: 0.75rem 0;
		font-size: 0.85rem;
	}
	.facts dt {
		color: var(--muted);
	}
	.facts dt code {
		color: var(--ink);
	}
	.facts dd {
		margin: 0;
	}
	.warn {
		color: var(--critical);
	}
</style>
