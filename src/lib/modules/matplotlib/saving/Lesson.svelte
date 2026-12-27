<!-- Saving: the captures per month of the three strategies, 6.4 × 3.6 in, the legend outside the Axes
     on the right, saved in one of three layouts, at one of four dpi, as PNG, SVG or PDF (saving.ts).
     The sketch is drawn in points at a fixed scale (1 in = 72 units), so the dpi never changes it:
     the dashed outline is the file's edge, and what lies outside it is dimmed, because it isn't in the
     file. The magnifier shows a quarter inch of one line on the file's pixel grid (or, for a vector
     file, as a shape). Everything the sketch shows is also said in words below it. -->
<script lang="ts">
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import {
		DPIS,
		FIGSIZE,
		FORMATS,
		LAYOUTS,
		LINE_WIDTH,
		SERIES,
		XLIM,
		XTICKS,
		YLIM,
		YTICKS,
		code,
		fileName,
		geometry,
		pixelGrid,
		saved,
		type Box,
		type Dpi,
		type Format,
		type Layout
	} from './saving.ts';

	const S = {
		en: {
			layout: 'Layout',
			layouts: {
				default: 'as it is',
				tight: 'bbox_inches="tight"',
				constrained: 'layout="constrained"'
			} satisfies Record<Layout, string>,
			dpi: 'dpi',
			format: 'Format',
			vectorDpi: 'a vector file has no pixels: dpi changes nothing',
			file: 'File',
			size: 'Size',
			figure: 'Size in inches',
			asked: 'as figsize asked',
			notAsked: (w: string, h: string) => `not the ${w} × ${h} in figsize asked for`,
			weight: 'File size',
			about: (kb: string) => `about ${kb} KB`,
			browserPng: '(the browser’s matplotlib writes a PNG a little larger)',
			legend: 'Legend',
			whole: 'whole, inside the file',
			cut: (p: string) =>
				`cut off at the file’s right edge: ${p} % of it in the file, the line samples but no readable name`,
			px: (w: number, h: number, wi: string, hi: string, dpi: number) =>
				`${w} × ${h} px (${wi} × ${hi} in at ${dpi} dpi)`,
			pt: (w: string, h: string, wi: string, hi: string) =>
				`${w} × ${h} pt (${wi} × ${hi} in), the same at every dpi`,
			edge: 'the file',
			page: 'figsize 6.4 × 3.6 in',
			zoom: (dpi: number) => `A quarter inch of the line, magnified: ${dpi} dpi`,
			zoomVector: 'A quarter inch of the line, magnified: a shape, no pixels',
			zoomPx: (n: number, w: string) => `${n} × ${n} pixels; the line is ${w} px wide`,
			zoomPt: 'drawn sharp at any zoom',
			alt: (layout: string, file: string, size: string, legend: string) =>
				`Sketch of the figure saved ${layout}: the file ${file} is ${size}. Legend: ${legend}.`,
			altZoom: (what: string) => `Magnified quarter inch of the short-distance line: ${what}.`,
			title: 'Captures per month, 2026',
			captures: 'captures',
			strategy: 'strategy',
			code: 'Python for this choice'
		},
		de: {
			layout: 'Layout',
			layouts: {
				default: 'wie sie ist',
				tight: 'bbox_inches="tight"',
				constrained: 'layout="constrained"'
			} satisfies Record<Layout, string>,
			dpi: 'dpi',
			format: 'Format',
			vectorDpi: 'eine Vektordatei hat keine Pixel: dpi ändert nichts',
			file: 'Datei',
			size: 'Größe',
			figure: 'Größe in Zoll',
			asked: 'wie figsize es verlangt',
			notAsked: (w: string, h: string) => `nicht die ${w} × ${h} in, die figsize verlangt`,
			weight: 'Dateigröße',
			about: (kb: string) => `etwa ${kb} KB`,
			browserPng: '(das matplotlib im Browser schreibt ein PNG etwas größer)',
			legend: 'Legende',
			whole: 'ganz, in der Datei',
			cut: (p: string) =>
				`am rechten Rand der Datei abgeschnitten: ${p} % davon in der Datei, die Linienmuster, aber kein lesbarer Name`,
			px: (w: number, h: number, wi: string, hi: string, dpi: number) =>
				`${w} × ${h} px (${wi} × ${hi} in bei ${dpi} dpi)`,
			pt: (w: string, h: string, wi: string, hi: string) =>
				`${w} × ${h} pt (${wi} × ${hi} in), bei jedem dpi-Wert gleich`,
			edge: 'die Datei',
			page: 'figsize 6,4 × 3,6 in',
			zoom: (dpi: number) => `Ein Viertelzoll der Linie, vergrößert: ${dpi} dpi`,
			zoomVector: 'Ein Viertelzoll der Linie, vergrößert: eine Form, keine Pixel',
			zoomPx: (n: number, w: string) => `${n} × ${n} Pixel; die Linie ist ${w} px breit`,
			zoomPt: 'bei jeder Vergrößerung scharf',
			alt: (layout: string, file: string, size: string, legend: string) =>
				`Skizze der Figure, gespeichert ${layout}: die Datei ${file} ist ${size}. Legende: ${legend}.`,
			altZoom: (what: string) => `Vergrößerter Viertelzoll der Linie short-distance: ${what}.`,
			title: 'Captures per month, 2026',
			captures: 'captures',
			strategy: 'strategy',
			code: 'Python für diese Wahl'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const n = (v: number, d = 2) => fmt(lang, v, d);

	let layout = $state<Layout>('default');
	let dpi = $state<Dpi>(100);
	let format = $state<Format>('png');

	const st = $derived(saved(layout, dpi, format));
	const g = $derived(geometry(layout));
	const vector = $derived(format !== 'png');
	const sizeText = $derived(
		st.pixels
			? s.px(st.pixels[0], st.pixels[1], n(st.size[0]), n(st.size[1]), dpi)
			: s.pt(n(st.points![0], 1), n(st.points![1], 1), n(st.size[0]), n(st.size[1]))
	);
	const legendText = $derived(
		st.legendIn >= 1 ? s.whole : s.cut(fmt(lang, Math.round(st.legendIn * 100), 0))
	);
	const kbText = $derived(s.about(fmt(lang, Math.round(st.kb), 0)));

	// The sketch in points (1 in = 72), origin at the figure's bottom left; room for the tight file.
	const K = 72;
	const PADL = 14;
	const PADT = 18;
	const VW = PADL + 7.62 * K + 6;
	const VH = PADT + FIGSIZE.h * K + 14;
	const sx = (x: number) => PADL + x * K;
	const sy = (y: number) => PADT + (FIGSIZE.h - y) * K;
	const rect = (b: Box) => ({
		x: sx(b[0]),
		y: sy(b[3]),
		width: (b[2] - b[0]) * K,
		height: (b[3] - b[1]) * K
	});

	const px = (v: number) =>
		g.axes[0] + ((v - XLIM[0]) / (XLIM[1] - XLIM[0])) * (g.axes[2] - g.axes[0]);
	const py = (v: number) =>
		g.axes[1] + ((v - YLIM[0]) / (YLIM[1] - YLIM[0])) * (g.axes[3] - g.axes[1]);
	const T = 3.5 / 72; // tick length, in inches

	/** Everything outside the file, as one even-odd path. */
	const outside = $derived.by(() => {
		const r = rect(st.box);
		return `M0 0H${VW}V${VH}H0Z M${r.x} ${r.y}h${r.width}v${r.height}h${-r.width}Z`;
	});

	// The magnifier: the short-distance line from September (530) to October (1,338).
	const ZOOM_SIDE = 0.25;
	const short = SERIES[2].points;
	const seg = $derived({
		x0: px(short[6].x),
		y0: py(short[6].y),
		x1: px(short[7].x),
		y1: py(short[7].y)
	});
	const center = $derived({ x: (seg.x0 + seg.x1) / 2, y: (seg.y0 + seg.y1) / 2 });
	const grid = $derived(pixelGrid(dpi, seg, center, ZOOM_SIDE));
	const Z = 150; // the magnifier's size on screen
	/** The vector line as a band, clipped to the magnifier's square. */
	const band = $derived.by(() => {
		const o = { x: center.x - ZOOM_SIDE / 2, y: center.y - ZOOM_SIDE / 2 };
		const zx = (x: number) => ((x - o.x) / ZOOM_SIDE) * Z;
		const zy = (y: number) => Z - ((y - o.y) / ZOOM_SIDE) * Z;
		return { x1: zx(seg.x0), y1: zy(seg.y0), x2: zx(seg.x1), y2: zy(seg.y1) };
	});
	const zoomWhat = $derived(vector ? s.zoomPt : s.zoomPx(grid.n, n((LINE_WIDTH / 72) * dpi, 2)));
	const marker = $derived(
		rect([
			center.x - ZOOM_SIDE / 2,
			center.y - ZOOM_SIDE / 2,
			center.x + ZOOM_SIDE / 2,
			center.y + ZOOM_SIDE / 2
		])
	);
	const baseline = (b: Box) => sy(b[1]) - 2.3; // the text's descent, in points
</script>

<div class="lesson">
	<div class="controls">
		<span class="ctl-label" aria-hidden="true">{s.layout}</span>
		<SegmentedControl
			label={s.layout}
			options={LAYOUTS.map((v) => ({ value: v, label: s.layouts[v] }))}
			bind:value={layout}
		/>
		<span class="ctl-label" aria-hidden="true">{s.format}</span>
		<SegmentedControl
			label={s.format}
			options={FORMATS.map((v) => ({ value: v, label: v.toUpperCase() }))}
			bind:value={format}
		/>
		<span class="ctl-label" aria-hidden="true">{s.dpi}</span>
		<div class="dpi">
			<SegmentedControl
				label={s.dpi}
				options={DPIS.map((v) => ({ value: v, label: String(v) }))}
				bind:value={dpi}
				disabled={vector}
			/>
			{#if vector}<span class="muted">{s.vectorDpi}</span>{/if}
		</div>
	</div>

	<div class="pictures">
		<div class="sketch">
			<svg
				viewBox="0 0 {VW} {VH}"
				style:width="{VW}px"
				role="img"
				aria-label={s.alt(s.layouts[layout], fileName(format), sizeText, legendText)}
			>
				<!-- the figure as matplotlib draws it -->
				<rect class="figure" {...rect([0, 0, FIGSIZE.w, FIGSIZE.h])} />
				<rect class="patch" {...rect(g.axes)} />
				<clipPath id="sv-clip"><rect {...rect(g.axes)} /></clipPath>
				<g clip-path="url(#sv-clip)">
					{#each SERIES as ser, i (ser.strategy)}
						<polyline
							class="data c{i + 1}"
							points={ser.points.map((p) => `${sx(px(p.x))},${sy(py(p.y))}`).join(' ')}
						/>
					{/each}
				</g>
				<rect class="spines" {...rect(g.axes)} />
				{#each YTICKS as t (t)}
					<line
						class="tick"
						x1={sx(g.axes[0] - T)}
						x2={sx(g.axes[0])}
						y1={sy(py(t))}
						y2={sy(py(t))}
					/>
					<text class="tl" x={sx(g.axes[0] - 2 * T)} y={sy(py(t)) + 3.6} text-anchor="end">
						{t}
					</text>
				{/each}
				{#each XTICKS as t (t)}
					<line
						class="tick"
						x1={sx(px(t))}
						x2={sx(px(t))}
						y1={sy(g.axes[1])}
						y2={sy(g.axes[1] - T)}
					/>
					<text class="tl" x={sx(px(t))} y={sy(g.axes[1] - 2 * T) + 8} text-anchor="middle">
						{t}
					</text>
				{/each}
				<text
					class="title"
					x={sx((g.title[0] + g.title[2]) / 2)}
					y={baseline(g.title)}
					text-anchor="middle"
				>
					{s.title}
				</text>
				<text
					class="tl"
					transform="translate({sx(g.ylabel[2]) - 2.3} {sy(
						(g.ylabel[1] + g.ylabel[3]) / 2
					)}) rotate(-90)"
					text-anchor="middle"
				>
					{s.captures}
				</text>
				<rect class="legend" rx="2" {...rect(g.legend)} />
				<text
					class="tl"
					x={sx((g.legendTitle[0] + g.legendTitle[2]) / 2)}
					y={baseline(g.legendTitle)}
					text-anchor="middle"
				>
					{s.strategy}
				</text>
				{#each SERIES as ser, i (ser.strategy)}
					<line
						class="data c{i + 1}"
						x1={sx(g.handles[i][0])}
						x2={sx(g.handles[i][2])}
						y1={sy(g.handles[i][1])}
						y2={sy(g.handles[i][1])}
					/>
					<text class="tl" x={sx(g.texts[i][0])} y={baseline(g.texts[i])}>{ser.strategy}</text>
				{/each}
				<rect class="marker" {...marker} />

				<!-- what isn't in the file, and the file's edge -->
				<path class="outside" d={outside} fill-rule="evenodd" />
				{#if layout === 'tight'}
					<rect class="page" {...rect([0, 0, FIGSIZE.w, FIGSIZE.h])} />
					<text class="note" x={sx(0)} y={sy(0) + 11}>{s.page}</text>
				{/if}
				<rect class="edge" {...rect(st.box)} />
				<text class="edge-label" x={sx(st.box[0])} y={sy(Math.max(st.box[3], FIGSIZE.h)) - 5}>
					{fileName(format)} · {st.pixels
						? `${st.pixels[0]} × ${st.pixels[1]} px`
						: `${n(st.points![0], 1)} × ${n(st.points![1], 1)} pt`}
				</text>
			</svg>
		</div>

		<figure class="zoom">
			<svg viewBox="0 0 {Z} {Z}" width={Z} height={Z} role="img" aria-label={s.altZoom(zoomWhat)}>
				<rect class="zoom-bg" width={Z} height={Z} />
				{#if vector}
					<line class="band c3" {...band} stroke-width={(LINE_WIDTH / 72 / ZOOM_SIDE) * Z} />
				{:else}
					{@const c = Z / grid.n}
					{#each grid.cells as cell (`${cell.i}-${cell.j}`)}
						<rect
							class="pixel"
							x={cell.i * c}
							y={Z - (cell.j + 1) * c}
							width={c + 0.3}
							height={c + 0.3}
							fill-opacity={cell.a}
						/>
					{/each}
					{#if grid.n <= 40}
						{#each Array.from({ length: grid.n - 1 }, (_, k) => (k + 1) * c) as v (v)}
							<line class="gridline" x1={v} x2={v} y1="0" y2={Z} />
							<line class="gridline" y1={v} y2={v} x1="0" x2={Z} />
						{/each}
					{/if}
				{/if}
				<rect class="zoom-frame" width={Z} height={Z} />
			</svg>
			<figcaption>
				{vector ? s.zoomVector : s.zoom(dpi)}<br /><span class="muted">{zoomWhat}</span>
			</figcaption>
		</figure>
	</div>

	<dl class="facts">
		<dt>{s.file}</dt>
		<dd><code>{fileName(format)}</code></dd>
		<dt>{s.size}</dt>
		<dd>{sizeText}</dd>
		<dt>{s.figure}</dt>
		<dd>
			{n(st.size[0])} × {n(st.size[1])} in,
			{#if layout === 'tight'}
				<strong class="warn">{s.notAsked(n(FIGSIZE.w, 1), n(FIGSIZE.h, 1))}</strong>
			{:else}
				{s.asked}
			{/if}
		</dd>
		<dt>{s.weight}</dt>
		<dd>
			{kbText}
			{#if !vector}<span class="muted">{s.browserPng}</span>{/if}
		</dd>
		<dt>{s.legend}</dt>
		<dd aria-live="polite">
			<strong class:warn={st.legendIn < 1}>{legendText}</strong>
		</dd>
	</dl>

	{#key code(layout, dpi, format)}
		<PythonPanel code={code(layout, dpi, format)} label={s.code} />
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
	.controls {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: center;
		gap: 0.5rem 0.6rem;
		margin-bottom: 0.6rem;
	}
	.dpi {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.3rem 0.6rem;
	}
	.ctl-label,
	.muted {
		font-size: 0.85rem;
		color: var(--muted);
	}
	.pictures {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: 1rem;
	}
	.sketch {
		overflow-x: auto;
		flex: 1 1 24rem;
		min-width: 0;
	}
	svg {
		display: block;
		max-width: 100%;
		height: auto;
		font-family: var(--font);
	}
	.figure {
		fill: var(--surface-2);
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
	.tl {
		font-size: 10px;
		fill: var(--ink);
	}
	.title {
		font-size: 12px;
		fill: var(--ink);
	}
	.legend {
		fill: var(--surface);
		stroke: var(--axis);
		stroke-width: 0.8;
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
	.marker {
		fill: none;
		stroke: var(--ink);
		stroke-width: 0.8;
	}
	.outside {
		fill: var(--surface);
		fill-opacity: 0.78;
	}
	.page {
		fill: none;
		stroke: var(--muted);
		stroke-width: 0.8;
		stroke-dasharray: 2 2;
	}
	.note {
		font-size: 9px;
		fill: var(--muted);
	}
	.edge {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.5;
		stroke-dasharray: 5 3;
	}
	.edge-label {
		font-size: 10px;
		font-weight: 600;
		fill: var(--ink);
	}
	.zoom {
		margin: 0;
		flex: 0 0 auto;
		max-width: 12rem;
		font-size: 0.85rem;
	}
	.zoom figcaption {
		margin-top: 0.3rem;
	}
	.zoom-bg {
		fill: var(--surface-2);
	}
	.zoom-frame {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1;
	}
	.pixel {
		fill: var(--series-3);
	}
	.gridline {
		stroke: var(--border);
		stroke-width: 0.5;
	}
	.band {
		stroke-linecap: butt;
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
	.facts dd {
		margin: 0;
	}
	.warn {
		color: var(--critical);
	}
</style>
