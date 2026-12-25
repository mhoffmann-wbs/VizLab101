<!-- Subplots and layout: the dashboard of layout.ts on a 2 × 2 grid or with the season panel across
     the top, without a layout engine or with constrained layout, in a figure 5–10 in wide. The sketch
     is drawn in points at a fixed scale: the figure grows with the slider, the text around each Axes
     (its decorations, shaded) keeps its size. Where decorations run into each other or off the
     figure the overlap is hatched and named in the facts. -->
<script lang="ts">
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import {
		DEFAULT_WIDTH,
		GRIDS,
		GRID_NAMES,
		LABELS,
		LAYOUTS,
		MARKS,
		WIDTH,
		layout,
		type Gap,
		type Grid,
		type LayoutEngine,
		type Panel
	} from './layout.ts';

	const S = {
		en: {
			grid: 'Grid',
			grids: { square: '2 × 2', wide: 'Season across the top' } satisfies Record<Grid, string>,
			engine: 'Layout',
			engines: { none: 'no engine', constrained: 'constrained' } satisfies Record<
				LayoutEngine,
				string
			>,
			width: 'Figure width',
			inch: (v: string) => `${v} in`,
			code: 'The call',
			figure: 'Figure',
			figureIs: (w: string, h: string) => `${w} × ${h} in`,
			share: 'Axes cover',
			shareIs: (p: string) => `${p} % of the figure`,
			kinds: {
				row: 'Between the rows',
				column: 'Between the columns',
				edge: 'At the figure’s edges'
			},
			fits: (space: string, need: string, spare: string) =>
				`${space} pt of space, the decorations need ${need} pt: they fit, ${spare} pt to spare`,
			clash: (space: string, need: string, over: string) =>
				`${space} pt of space, the decorations need ${need} pt: ${over} pt of overlap`,
			edgeFits: 'everything inside the figure',
			edgeClash: (what: string, over: string) => `${what} cut off by ${over} pt`,
			edgeWhat: {
				left: 'the y label',
				right: 'the right edge',
				bottom: 'the x label',
				top: 'the title'
			} satisfies Record<'left' | 'right' | 'bottom' | 'top', string>,
			legend: 'Shaded: the decorations around each Axes (tick labels, axis labels, title).',
			legendClash: 'Hatched: where they overlap or leave the figure.',
			alt: (grid: string, engine: string, size: string, summary: string) =>
				`Sketch of a figure ${size} with the panels ${grid}, laid out with ${engine}: ${summary}`,
			altPanel: (title: string, w: string, h: string) => `${title} (${w} × ${h} in)`
		},
		de: {
			grid: 'Raster',
			grids: { square: '2 × 2', wide: 'Saison über die ganze Breite' } satisfies Record<
				Grid,
				string
			>,
			engine: 'Layout',
			engines: { none: 'keine Engine', constrained: 'constrained' } satisfies Record<
				LayoutEngine,
				string
			>,
			width: 'Breite der Figure',
			inch: (v: string) => `${v} Zoll`,
			code: 'Der Aufruf',
			figure: 'Figure',
			figureIs: (w: string, h: string) => `${w} × ${h} Zoll`,
			share: 'Axes bedecken',
			shareIs: (p: string) => `${p} % der Figure`,
			kinds: {
				row: 'Zwischen den Zeilen',
				column: 'Zwischen den Spalten',
				edge: 'An den Rändern der Figure'
			},
			fits: (space: string, need: string, spare: string) =>
				`${space} pt Platz, die Beschriftungen brauchen ${need} pt: Sie passen, ${spare} pt Luft`,
			clash: (space: string, need: string, over: string) =>
				`${space} pt Platz, die Beschriftungen brauchen ${need} pt: ${over} pt Überlappung`,
			edgeFits: 'alles innerhalb der Figure',
			edgeClash: (what: string, over: string) => `${what} um ${over} pt abgeschnitten`,
			edgeWhat: {
				left: 'die y-Beschriftung',
				right: 'der rechte Rand',
				bottom: 'die x-Beschriftung',
				top: 'der Titel'
			} satisfies Record<'left' | 'right' | 'bottom' | 'top', string>,
			legend:
				'Schattiert: die Beschriftungen um jede Axes (Tick-Labels, Achsenbeschriftungen, Titel).',
			legendClash: 'Schraffiert: wo sie sich überlappen oder die Figure verlassen.',
			alt: (grid: string, engine: string, size: string, summary: string) =>
				`Skizze einer Figure von ${size} mit den Panels ${grid}, angeordnet mit ${engine}: ${summary}`,
			altPanel: (title: string, w: string, h: string) => `${title} (${w} × ${h} Zoll)`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const n = (v: number, d = 1) => fmt(lang, v, d);

	let grid = $state<Grid>('square');
	let engine = $state<LayoutEngine>('none');
	let width = $state<number>(DEFAULT_WIDTH);
	const l = $derived(layout(grid, engine, width));

	/** The worst gap of each kind: the one with the least room left (negative: overlap). */
	const worst = (gs: Gap[]) =>
		gs.length ? gs.reduce((a, b) => (b.space - b.need < a.space - a.need ? b : a)) : null;
	const rowGap = $derived(worst(l.gaps.filter((g) => g.kind === 'row')));
	const colGap = $derived(worst(l.gaps.filter((g) => g.kind === 'column')));
	const edgeClashes = $derived(
		l.gaps.filter((g) => !['row', 'column'].includes(g.kind) && g.clash)
	);
	const gapText = (g: Gap) =>
		g.need > g.space
			? s.clash(n(g.space), n(g.need), n(g.need - g.space))
			: s.fits(n(g.space), n(g.need), n(g.space - g.need));
	const edgeText = $derived(
		edgeClashes.length
			? edgeClashes
					.map((g) => {
						const k = g.kind as 'left' | 'right' | 'bottom' | 'top';
						return s.edgeClash(`${s.edgeWhat[k]} (${g.panels[0]})`, n(g.need - g.space));
					})
					.join('; ')
			: s.edgeFits
	);

	const mosaicCode = $derived(
		'[' + GRIDS[grid].map((row) => '[' + row.map((p) => `"${p}"`).join(', ') + ']').join(', ') + ']'
	);
	const call = $derived(
		`fig, axd = plt.subplot_mosaic(${mosaicCode}, figsize=(${width}, ${width * 0.75})` +
			(engine === 'constrained' ? ', layout="constrained")' : ')')
	);

	// The sketch: points at a fixed scale, origin bottom left as in matplotlib, with room around the
	// figure for decorations that leave it.
	const PAD = { left: 30, right: 6, top: 8, bottom: 30 };
	const SCALE = 1.15;
	const vw = $derived(PAD.left + l.W + PAD.right);
	const vh = $derived(PAD.top + l.H + PAD.bottom);
	const sx = (x: number) => PAD.left + x;
	const sy = $derived((y: number) => PAD.top + l.H - y);
	const ax = (p: Panel) => l.axes[p]!;

	const summary = $derived(
		[
			rowGap ? `${s.kinds.row}: ${gapText(rowGap)}` : '',
			colGap ? `${s.kinds.column}: ${gapText(colGap)}` : '',
			`${s.kinds.edge}: ${edgeText}`
		]
			.filter(Boolean)
			.join('. ')
	);
	const altText = $derived(
		s.alt(
			l.panels
				.map((p) =>
					s.altPanel(
						LABELS[p].title,
						n((ax(p).x1 - ax(p).x0) / 72, 2),
						n((ax(p).y1 - ax(p).y0) / 72, 2)
					)
				)
				.join(', '),
			s.engines[engine],
			s.figureIs(n(width), n(l.height, l.height % 0.5 ? 2 : 1)),
			summary
		)
	);
</script>

<div class="lesson">
	<div class="controls">
		<span class="ctl-label" aria-hidden="true">{s.grid}</span>
		<SegmentedControl
			label={s.grid}
			options={GRID_NAMES.map((v) => ({ value: v, label: s.grids[v] }))}
			bind:value={grid}
		/>
		<span class="ctl-label" aria-hidden="true">{s.engine}</span>
		<SegmentedControl
			label={s.engine}
			options={LAYOUTS.map((v) => ({ value: v, label: s.engines[v] }))}
			bind:value={engine}
		/>
	</div>
	<div class="sliders">
		<Slider label={s.width} bind:value={width} {...WIDTH} format={(v) => s.inch(n(v))} />
	</div>

	<p class="call">
		<span class="muted">{s.code}</span>
		<code>{call}</code>
	</p>

	<div class="sketch">
		<svg viewBox="0 0 {vw} {vh}" style:width="{vw * SCALE}px" role="img" aria-label={altText}>
			<defs>
				<pattern
					id="sl-hatch"
					width="6"
					height="6"
					patternUnits="userSpaceOnUse"
					patternTransform="rotate(45)"
				>
					<line class="hatch" x1="0" y1="0" x2="0" y2="6" />
				</pattern>
			</defs>
			<rect class="figure" x={sx(0)} y={sy(l.H)} width={l.W} height={l.H} />

			{#each l.panels as p (p)}
				{@const b = ax(p)}
				{@const w = b.x1 - b.x0}
				{@const h = b.y1 - b.y0}
				{@const d = l.deco[p]!}
				<!-- the decorations: y axis left, x axis below, title above -->
				<rect class="deco" x={sx(b.x0 - d.left)} y={sy(b.y1)} width={d.left} height={h} />
				<rect class="deco" x={sx(b.x0)} y={sy(b.y0)} width={w} height={d.bottom} />
				<rect class="deco" x={sx(b.x0)} y={sy(b.y1 + d.top)} width={w} height={d.top} />
				{#if d.right > 0}
					<rect class="deco" x={sx(b.x1)} y={sy(b.y0)} width={d.right} height={d.bottom} />
				{/if}
				<text class="title" x={sx(b.x0 + w / 2)} y={sy(b.y1 + 4)} text-anchor="middle">
					{LABELS[p].title}
				</text>
				<text class="label" x={sx(b.x0 + w / 2)} y={sy(b.y0 - d.bottom + 2.5)} text-anchor="middle">
					{LABELS[p].x}
				</text>
				<text
					class="label"
					transform="translate({sx(b.x0 - d.left) + 8} {sy(b.y0 + h / 2)}) rotate(-90)"
					text-anchor="middle"
				>
					{LABELS[p].y}
				</text>

				<!-- the Axes and its data -->
				<rect class="axes" x={sx(b.x0)} y={sy(b.y1)} width={w} height={h} />
				<g class="marks">
					{#if MARKS[p].line}
						<polyline
							class="line"
							points={MARKS[p]
								.line!.map(([x, y]) => `${sx(b.x0 + x * w)},${sy(b.y0 + y * h)}`)
								.join(' ')}
						/>
					{/if}
					{#each MARKS[p].bars ?? [] as r, i (i)}
						<rect
							class="bar"
							x={sx(b.x0 + r.x0 * w)}
							y={sy(b.y0 + r.y1 * h)}
							width={Math.max(0, (r.x1 - r.x0) * w)}
							height={Math.max(0, (r.y1 - r.y0) * h)}
						/>
					{/each}
				</g>
			{/each}

			<!-- where decorations overlap or leave the figure -->
			{#each l.gaps.filter((g) => g.clash) as g, i (i)}
				{@const c = g.clash!}
				<rect
					class="clash"
					x={sx(Math.min(c.x0, c.x1))}
					y={sy(Math.max(c.y0, c.y1))}
					width={Math.abs(c.x1 - c.x0)}
					height={Math.abs(c.y1 - c.y0)}
				/>
			{/each}
		</svg>
	</div>
	<p class="key">
		<span><span class="swatch deco-swatch" aria-hidden="true"></span>{s.legend}</span>
		<span><span class="swatch clash-swatch" aria-hidden="true"></span>{s.legendClash}</span>
	</p>

	<dl class="facts" aria-live="polite">
		<dt>{s.figure}</dt>
		<dd>{s.figureIs(n(width), n(l.height, l.height % 0.5 ? 2 : 1))}</dd>
		<dt>{s.share}</dt>
		<dd>{s.shareIs(n(l.axesShare * 100, 0))}</dd>
		{#if rowGap}
			<dt>{s.kinds.row}</dt>
			<dd><strong class:warn={rowGap.clash}>{gapText(rowGap)}</strong></dd>
		{/if}
		{#if colGap}
			<dt>{s.kinds.column}</dt>
			<dd><strong class:warn={colGap.clash}>{gapText(colGap)}</strong></dd>
		{/if}
		<dt>{s.kinds.edge}</dt>
		<dd><strong class:warn={edgeClashes.length > 0}>{edgeText}</strong></dd>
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
	.controls {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: center;
		gap: 0.5rem 0.6rem;
		max-width: 34rem;
		margin-bottom: 0.6rem;
	}
	.sliders {
		max-width: 22rem;
		margin-bottom: 0.6rem;
	}
	.ctl-label,
	.muted {
		font-size: 0.85rem;
		color: var(--muted);
	}
	.call {
		margin: 0 0 0.6rem;
		font-size: 0.85rem;
		overflow-wrap: anywhere;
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
	.deco {
		fill: color-mix(in srgb, var(--accent) 14%, transparent);
	}
	.axes {
		fill: var(--surface);
		stroke: var(--ink);
		stroke-width: 0.8;
	}
	.line {
		fill: none;
		stroke: var(--series-1);
		stroke-width: 1.5;
	}
	.bar {
		fill: var(--series-1);
	}
	.title {
		font-size: 12px;
		fill: var(--ink);
	}
	.label {
		font-size: 10px;
		fill: var(--ink);
	}
	.hatch {
		stroke: var(--critical);
		stroke-width: 2;
	}
	.clash {
		fill: url(#sl-hatch);
		stroke: var(--critical);
		stroke-width: 1.2;
	}
	.key {
		display: grid;
		gap: 0.2rem;
		margin: 0.5rem 0 0;
		font-size: 0.8rem;
		color: var(--muted);
	}
	.key > span {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}
	.swatch {
		display: inline-block;
		flex: none;
		width: 1.1rem;
		height: 0.8rem;
		border-radius: 2px;
	}
	.deco-swatch {
		background: color-mix(in srgb, var(--accent) 14%, transparent);
		border: 1px solid var(--border);
	}
	.clash-swatch {
		border: 1px solid var(--critical);
		background: repeating-linear-gradient(45deg, var(--critical) 0 2px, transparent 2px 5px);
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
