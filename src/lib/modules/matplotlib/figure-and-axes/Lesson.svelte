<!-- Figure and Axes: the captures per month of the three strategies, drawn as matplotlib lays them out
     for a figure W × H inches at a dpi (anatomy.ts). The sketch is drawn in points at a fixed scale,
     so a wider figure is a wider sketch, while dpi changes nothing on it but the pixel count in the
     facts. The Axes keeps its fractions of the figure, the text keeps its size in points; text that
     ends up past the figure's edge is marked. Pick a part to see its class and how to reach it. -->
<script lang="ts">
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import {
		ARTISTS,
		DEFAULTS,
		DPIS,
		HEIGHT,
		PARTS,
		SERIES,
		TEXT,
		WIDTH,
		layout,
		partBox,
		type Part
	} from './anatomy.ts';

	const S = {
		en: {
			width: 'Width (figsize)',
			height: 'Height (figsize)',
			dpi: 'dpi',
			part: 'Part',
			parts: {
				figure: 'Figure',
				axes: 'Axes',
				title: 'title',
				xaxis: 'x axis',
				yaxis: 'y axis',
				spines: 'spines',
				lines: 'lines',
				legend: 'legend'
			} satisfies Record<Part, string>,
			inch: (v: string) => `${v} in`,
			figure: 'Figure',
			figureIs: (w: string, h: string, dpi: number, pw: number, ph: number) =>
				`${w} × ${h} in at ${dpi} dpi = ${pw} × ${ph} px`,
			axes: 'Axes',
			axesIs: (w: string, h: string) =>
				`left 12.5 %, bottom 11 %, 77.5 % × 77 % of the figure = ${w} × ${h} in`,
			text: 'Text',
			textIs: (px: string, dpi: number) => `10 pt = ${px} px at ${dpi} dpi, at every figure size`,
			ticks: 'Ticks',
			ticksIs: (x: number, y: number) => `${x} on x, ${y} on y`,
			legend: 'Legend',
			legendIs: (pct: string) => `108 × 63 pt, ${pct} % of the Axes`,
			edge: 'Past the figure’s edge',
			nothing: 'nothing',
			out: { yLabel: 'the y label', xLabel: 'the x label', title: 'the title' },
			by: (pt: string) => `by ${pt} pt`,
			cls: 'class',
			reach: 'reach it with',
			alt: (w: string, h: string, x: number, y: number, edge: string) =>
				`Sketch of a matplotlib figure ${w} × ${h} inches: one Axes with three lines, the captures per month of long-distance migrants, residents and short-distance migrants, with ${x} ticks on x, ${y} on y, a title and a legend in the upper left. Past the figure’s edge: ${edge}.`,
			title: 'Captures per month, 2026',
			month: 'month',
			captures: 'captures',
			strategy: 'strategy'
		},
		de: {
			width: 'Breite (figsize)',
			height: 'Höhe (figsize)',
			dpi: 'dpi',
			part: 'Teil',
			parts: {
				figure: 'Figure',
				axes: 'Axes',
				title: 'Titel',
				xaxis: 'x-Achse',
				yaxis: 'y-Achse',
				spines: 'Spines',
				lines: 'Linien',
				legend: 'Legende'
			} satisfies Record<Part, string>,
			inch: (v: string) => `${v} in`,
			figure: 'Figure',
			figureIs: (w: string, h: string, dpi: number, pw: number, ph: number) =>
				`${w} × ${h} in bei ${dpi} dpi = ${pw} × ${ph} px`,
			axes: 'Axes',
			axesIs: (w: string, h: string) =>
				`links 12,5 %, unten 11 %, 77,5 % × 77 % der Figure = ${w} × ${h} in`,
			text: 'Text',
			textIs: (px: string, dpi: number) =>
				`10 pt = ${px} px bei ${dpi} dpi, bei jeder Figure-Größe`,
			ticks: 'Ticks',
			ticksIs: (x: number, y: number) => `${x} auf x, ${y} auf y`,
			legend: 'Legende',
			legendIs: (pct: string) => `108 × 63 pt, ${pct} % der Axes`,
			edge: 'Über den Rand der Figure hinaus',
			nothing: 'nichts',
			out: { yLabel: 'die y-Beschriftung', xLabel: 'die x-Beschriftung', title: 'der Titel' },
			by: (pt: string) => `um ${pt} pt`,
			cls: 'Klasse',
			reach: 'erreichbar über',
			alt: (w: string, h: string, x: number, y: number, edge: string) =>
				`Skizze einer matplotlib-Figure, ${w} × ${h} Zoll: eine Axes mit drei Linien, den Fängen pro Monat der Langstreckenzieher, Standvögel und Kurzstreckenzieher, mit ${x} Ticks auf x, ${y} auf y, einem Titel und einer Legende oben links. Über den Rand hinaus: ${edge}.`,
			title: 'Captures per month, 2026',
			month: 'month',
			captures: 'captures',
			strategy: 'strategy'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let width = $state<number>(DEFAULTS.width);
	let height = $state<number>(DEFAULTS.height);
	let dpi = $state<number>(DEFAULTS.dpi);
	let part = $state<Part>('axes');

	const l = $derived(layout(width, height, dpi));
	const n = (v: number, d = 1) => fmt(lang, v, d);

	/** Room around the figure for text that ends up outside it. */
	const PAD = { left: 52, right: 6, top: 6, bottom: 18 };
	const vw = $derived(PAD.left + l.figure.width + PAD.right);
	const vh = $derived(PAD.top + l.figure.height + PAD.bottom);
	/** On screen: about 1 px per point, so a figure twice as wide is a sketch twice as wide. */
	const SCALE = 1.05;
	/** Points (origin bottom left, as matplotlib) → the SVG's coordinates. */
	const sx = (x: number) => PAD.left + x;
	const sy = $derived((y: number) => PAD.top + l.figure.height - y);

	const outside = $derived(
		(['yLabel', 'xLabel', 'title'] as const).filter((k) => l.text[k].out > 0)
	);
	const edge = $derived(
		outside.length
			? outside.map((k) => `${s.out[k]} (${s.by(n(l.text[k].out))})`).join(', ')
			: s.nothing
	);
	const box = $derived(partBox(l, part));
	const tickLabel = (v: number) => String(v).replace('-', '−');
	const axesTop = $derived(l.axes.y + l.axes.height);
	const T = 3.5; // tick length and pad, pt
</script>

<div class="lesson">
	<div class="sliders">
		<Slider label={s.width} bind:value={width} {...WIDTH} format={(v) => s.inch(n(v))} />
		<Slider label={s.height} bind:value={height} {...HEIGHT} format={(v) => s.inch(n(v))} />
	</div>
	<div class="controls">
		<span class="ctl-label" aria-hidden="true">{s.dpi}</span>
		<SegmentedControl
			label={s.dpi}
			options={DPIS.map((v) => ({ value: v, label: String(v) }))}
			bind:value={dpi}
		/>
		<span class="ctl-label" aria-hidden="true">{s.part}</span>
		<SegmentedControl
			label={s.part}
			options={PARTS.map((v) => ({ value: v, label: s.parts[v] }))}
			bind:value={part}
		/>
	</div>

	<p class="artist">
		<span class="muted">{s.cls}</span> <code>{ARTISTS[part].cls}</code>
		<span class="muted">· {s.reach}</span> <code>{ARTISTS[part].code}</code>
	</p>

	<div class="sketch">
		<svg
			viewBox="0 0 {vw} {vh}"
			style:width="{vw * SCALE}px"
			role="img"
			aria-label={s.alt(n(width), n(height), l.xticks.length, l.yticks.length, edge)}
		>
			<rect
				class="figure"
				class:on={part === 'figure'}
				x={sx(0)}
				y={sy(l.figure.height)}
				width={l.figure.width}
				height={l.figure.height}
			/>

			<!-- the Axes' background (ax.patch), under the data -->
			<rect
				class="patch"
				x={sx(l.axes.x)}
				y={sy(axesTop)}
				width={l.axes.width}
				height={l.axes.height}
			/>

			<!-- the data, clipped to the Axes as matplotlib does -->
			<clipPath id="fa-clip">
				<rect x={sx(l.axes.x)} y={sy(axesTop)} width={l.axes.width} height={l.axes.height} />
			</clipPath>
			<g clip-path="url(#fa-clip)">
				{#each SERIES as ser, i (ser.strategy)}
					<polyline
						class="data c{i + 1}"
						class:on={part === 'lines'}
						points={ser.points.map((p) => `${sx(l.px(p.x))},${sy(l.py(p.y))}`).join(' ')}
					/>
				{/each}
			</g>

			<!-- spines -->
			<rect
				class="spines"
				class:on={part === 'spines'}
				x={sx(l.axes.x)}
				y={sy(axesTop)}
				width={l.axes.width}
				height={l.axes.height}
			/>

			<!-- ticks and tick labels -->
			{#each l.xticks as t (t)}
				<line
					class="tick"
					x1={sx(l.px(t))}
					x2={sx(l.px(t))}
					y1={sy(l.axes.y)}
					y2={sy(l.axes.y) + T}
				/>
				<text class="tl" x={sx(l.px(t))} y={sy(l.axes.y) + 2 * T + 7.6} text-anchor="middle">
					{tickLabel(t)}
				</text>
			{/each}
			{#each l.yticks as t (t)}
				<line
					class="tick"
					x1={sx(l.axes.x) - T}
					x2={sx(l.axes.x)}
					y1={sy(l.py(t))}
					y2={sy(l.py(t))}
				/>
				<text class="tl" x={sx(l.axes.x) - 2 * T} y={sy(l.py(t)) + 3.6} text-anchor="end">
					{tickLabel(t)}
				</text>
			{/each}

			<!-- axis labels and title; marked when they lie past the figure's edge -->
			<text
				class="label"
				class:out={l.text.xLabel.out > 0}
				x={sx(l.axes.x + l.axes.width / 2)}
				y={sy(l.text.xLabel.y) - 2.4}
				text-anchor="middle"
			>
				{s.month}
			</text>
			<text
				class="label"
				class:out={l.text.yLabel.out > 0}
				transform="translate({sx(l.text.yLabel.x) + 7.6} {sy(
					l.axes.y + l.axes.height / 2
				)}) rotate(-90)"
				text-anchor="middle"
			>
				{s.captures}
			</text>
			<text
				class="title"
				class:out={l.text.title.out > 0}
				x={sx(l.axes.x + l.axes.width / 2)}
				y={sy(axesTop + 6)}
				text-anchor="middle"
			>
				{s.title}
			</text>

			<!-- legend: title and three entries, 5 pt in from the Axes' upper left corner -->
			<g class="legend">
				<rect
					x={sx(l.legend.x)}
					y={sy(l.legend.y + l.legend.height)}
					width={l.legend.width}
					height={l.legend.height}
					rx="2"
				/>
				<text
					class="tl"
					x={sx(l.legend.x + l.legend.width / 2)}
					y={sy(l.legend.y + l.legend.height) + 13}
					text-anchor="middle"
				>
					{s.strategy}
				</text>
				{#each SERIES as ser, i (ser.strategy)}
					{@const y = sy(l.legend.y + l.legend.height) + 27 + i * 13.5}
					<line
						class="data c{i + 1}"
						x1={sx(l.legend.x) + 5}
						x2={sx(l.legend.x) + 25}
						y1={y - 3.5}
						y2={y - 3.5}
					/>
					<text class="tl" x={sx(l.legend.x) + 33} {y}>{ser.strategy}</text>
				{/each}
			</g>

			<!-- the chosen part -->
			<rect
				class="pick"
				x={sx(box.x) - 2}
				y={sy(box.y + box.height) - 2}
				width={box.width + 4}
				height={box.height + 4}
			/>
		</svg>
	</div>

	<dl class="facts">
		<dt>{s.figure}</dt>
		<dd>{s.figureIs(n(width), n(height), dpi, l.pixels.width, l.pixels.height)}</dd>
		<dt>{s.axes}</dt>
		<dd>{s.axesIs(n(l.axes.width / 72, 2), n(l.axes.height / 72, 2))}</dd>
		<dt>{s.text}</dt>
		<dd>{s.textIs(n((TEXT.fontSize * dpi) / 72), dpi)}</dd>
		<dt>{s.ticks}</dt>
		<dd>{s.ticksIs(l.xticks.length, l.yticks.length)}</dd>
		<dt>{s.legend}</dt>
		<dd>{s.legendIs(n(l.legendShare * 100, 0))}</dd>
		<dt>{s.edge}</dt>
		<dd aria-live="polite"><strong class:warn={outside.length > 0}>{edge}</strong></dd>
	</dl>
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
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
		gap: 0.5rem 1.25rem;
		max-width: 34rem;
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
	.artist {
		margin: 0 0 0.6rem;
		font-size: 0.85rem;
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
	.figure.on {
		stroke: var(--accent);
		stroke-width: 2;
	}
	.patch {
		fill: var(--surface);
	}
	.spines {
		fill: none;
		stroke: var(--ink);
		stroke-width: 0.8;
	}
	.spines.on {
		stroke: var(--accent);
		stroke-width: 2.5;
	}
	.tick {
		stroke: var(--ink);
		stroke-width: 0.8;
	}
	.tl,
	.label {
		font-size: 10px;
		fill: var(--ink);
	}
	.title {
		font-size: 12px;
		fill: var(--ink);
	}
	.out {
		fill: var(--critical);
		font-weight: 700;
	}
	.data {
		fill: none;
		stroke-width: 1.5;
	}
	.data.on {
		stroke-width: 3.5;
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
	.legend rect {
		fill: var(--surface);
		stroke: var(--axis);
		stroke-width: 0.8;
	}
	.pick {
		fill: none;
		stroke: var(--accent);
		stroke-width: 1.5;
		stroke-dasharray: 4 3;
	}
	.facts {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: 0.2rem 0.8rem;
		margin: 0.75rem 0 0;
		font-size: 0.85rem;
	}
	.facts dt {
		color: var(--muted);
	}
	.facts dd {
		margin: 0;
	}
	.warn {
		color: var(--critical);
	}
</style>
