<!-- Linked brushing as Altair's code draws it in vega-embed (brush.ts): above, the captures per day
     with an interval brush on x; below, all 4,499 captures, wing against mass, coloured, layered or
     filtered by the brush. You drag over the days (or use the buttons, which work without a pointer); a click
     without a drag clears the brush, as in Vega. The brush snaps to whole days and covers the left
     edge of each bar it selects, Vega's rule (brush.ts). The lesson's PythonPanel holds the Altair
     code for the state, with the brush as the selection's `value`, so the drawn chart opens with it. -->
<script lang="ts">
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import { dateOf, doyOf } from '#lib/data/skerryholm.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import { linear, vegaAxis } from '#lib/viz/scales.ts';
	import {
		BIRDS,
		FIRST,
		LAST,
		LINKS,
		PER_DAY,
		PRESETS,
		THRUSH_WING,
		VEGA,
		code,
		inBrush,
		picked,
		type Bird,
		type Brush,
		type Link,
		type Preset
	} from './brush.ts';

	const S = {
		en: {
			presets: {
				none: 'no brush',
				may: 'May',
				aug: 'August',
				oct: 'October',
				fall: '14 October'
			} satisfies Record<Preset, string>,
			brush: 'Brush',
			link: 'The scatter plot',
			links: {
				highlight: 'colour: alt.when(brush)',
				layer: 'on top: alt.layer(grey, filtered)',
				filter: 'filter: transform_filter(brush)'
			} satisfies Record<Link, string>,
			drag: 'Drag across the days to brush them; a click clears the brush.',
			span: (a: string, b: string) => (a === b ? a : `${a} to ${b}`),
			none: 'No brush: the selection is empty, and an empty selection lets every bird through (empty=True, the default). All 4,499 are blue.',
			count: (span: string, n: string, days: string, th: string, pct: string) =>
				`${span}: ${n} of 4,499 birds from ${days}, ${th} of them with a wing over 100 mm (${pct}).`,
			empty: (span: string) =>
				`${span}: no bird was caught on these days, so the filter leaves nothing to draw.`,
			axes: (x: string, y: string) =>
				`The filter keeps only these birds, and the axes fit them: wing 0–${x} mm, mass 0–${y} g.`,
			kept: 'The colour keeps every bird in its place and the axes as they are for the season, but Vega draws the birds in the order of the rows, by time: grey birds of later days cover the blue ones.',
			onTop:
				'The layers keep every bird in its place and the axes as they are for the season, and the brushed birds lie on top, in their own layer.',
			days: (n: number) => (n === 1 ? '1 day' : `${n} days`),
			dayAlt: (span: string) =>
				`Bar chart of the captures per day, 15 March to 15 November, up to 286 on 14 October. ${span}`,
			dayAltBrush: (span: string) =>
				`The days from ${span} are brushed, in blue; the rest are grey.`,
			dayAltNone: 'No days are brushed; all bars are blue.',
			birdsAlt: (read: string) =>
				`Scatter plot of wing length (mm) against mass (g) of the captures. Two clouds: small birds with wings of 45 to 100 mm and thrushes with wings over 100 mm. ${read}`,
			code: 'Python for this brush'
		},
		de: {
			presets: {
				none: 'kein Pinsel',
				may: 'Mai',
				aug: 'August',
				oct: 'Oktober',
				fall: '14. Oktober'
			} satisfies Record<Preset, string>,
			brush: 'Pinsel',
			link: 'Das Streudiagramm',
			links: {
				highlight: 'färben: alt.when(brush)',
				layer: 'obenauf: alt.layer(grau, gefiltert)',
				filter: 'filtern: transform_filter(brush)'
			} satisfies Record<Link, string>,
			drag: 'Zieh über die Tage, um sie zu markieren; ein Klick löscht den Pinsel.',
			span: (a: string, b: string) => (a === b ? a : `${a} bis ${b}`),
			none: 'Kein Pinsel: Die Auswahl ist leer, und eine leere Auswahl lässt jeden Vogel durch (empty=True, der Standard). Alle 4.499 sind blau.',
			count: (span: string, n: string, days: string, th: string, pct: string) =>
				`${span}: ${n} von 4.499 Vögeln an ${days}, ${th} davon mit mehr als 100 mm Flügel (${pct}).`,
			empty: (span: string) =>
				`${span}: An diesen Tagen wurde kein Vogel gefangen, der Filter lässt nichts zum Zeichnen übrig.`,
			axes: (x: string, y: string) =>
				`Der Filter behält nur diese Vögel, und die Achsen passen sich an: Flügel 0–${x} mm, Masse 0–${y} g.`,
			kept: 'Die Farbe lässt jeden Vogel an seinem Platz und die Achsen wie für die ganze Saison, aber Vega zeichnet die Vögel in der Reihenfolge der Zeilen, nach der Zeit: Graue Vögel späterer Tage verdecken die blauen.',
			onTop:
				'Die Ebenen lassen jeden Vogel an seinem Platz und die Achsen wie für die ganze Saison, und die markierten Vögel liegen obenauf, in ihrer eigenen Ebene.',
			days: (n: number) => (n === 1 ? '1 Tag' : `${n} Tagen`),
			dayAlt: (span: string) =>
				`Balkendiagramm der Fänge pro Tag, 15. März bis 15. November, bis zu 286 am 14. Oktober. ${span}`,
			dayAltBrush: (span: string) =>
				`Die Tage ${span} sind markiert, in Blau; die übrigen sind grau.`,
			dayAltNone: 'Kein Tag ist markiert; alle Balken sind blau.',
			birdsAlt: (read: string) =>
				`Streudiagramm von Flügellänge (mm) gegen Masse (g) der Fänge. Zwei Wolken: kleine Vögel mit 45 bis 100 mm Flügel und Drosseln mit mehr als 100 mm. ${read}`,
			code: 'Python für diesen Pinsel'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const n = (v: number, d = 0) => fmt(lang, v, d);
	const day = (doy: number) =>
		new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(
			new Date(`${dateOf(doy)}T00:00:00Z`)
		);
	const monthName = (doy: number) =>
		new Intl.DateTimeFormat(lang, { month: 'short', timeZone: 'UTC' }).format(
			new Date(`${dateOf(doy)}T00:00:00Z`)
		);

	let brush = $state<Brush>(null);
	let link = $state<Link>('highlight');
	const preset = $derived(
		(Object.keys(PRESETS) as Preset[]).find((p) => {
			const b = PRESETS[p] as Brush;
			return b === brush || (b && brush && b.from === brush.from && b.to === brush.to);
		})
	);

	const chosen = $derived(picked(brush));
	const spanText = $derived(brush ? s.span(day(brush.from), day(brush.to)) : '');
	const read = $derived.by(() => {
		if (brush === null) return [s.none];
		if (!chosen.length) return [s.empty(spanText)];
		const th = chosen.filter((b) => b.wing_mm > THRUSH_WING).length;
		const days = new Set(chosen.map((b) => b.doy)).size;
		const out = [
			s.count(
				spanText,
				n(chosen.length),
				s.days(days),
				n(th),
				`${n((100 * th) / chosen.length, 1)}\u00a0%`
			)
		];
		if (link === 'filter') out.push(s.axes(n(xAxis.domain[1]), n(yAxis.domain[1])));
		else out.push(link === 'layer' ? s.onTop : s.kept);
		return out;
	});

	// ---- Axes: the season's, or (filter) the brushed birds' as Vega-Lite fits them -----------------
	const shown = $derived(link === 'filter' && chosen.length ? chosen : BIRDS);
	// The domain doesn't depend on the axis' length (d3's nice with its default count); the ticks do.
	const wings = $derived(shown.map((b) => b.wing_mm));
	const masses = $derived(shown.map((b) => b.mass_g));
	const xAxis = $derived(vegaAxis(wings, 500));
	const yAxis = $derived(vegaAxis(masses, 280));
	// The points in Vega's drawing order, each blue or grey: the rows in order (colour), a grey layer
	// of all with the brushed birds on top (layer), or the brushed birds only (filter).
	const drawn = $derived.by((): [Bird, boolean][] => {
		if (link === 'filter') return chosen.map((b) => [b, true]);
		if (link === 'layer')
			return [
				...BIRDS.map((b): [Bird, boolean] => [b, false]),
				...chosen.map((b): [Bird, boolean] => [b, true])
			];
		return BIRDS.map((b) => [b, inBrush(brush, b.doy)]);
	});

	const counts = [...PER_DAY.values()];
	const months = Array.from({ length: 8 }, (_, i) =>
		doyOf(`2026-${String(i + 4).padStart(2, '0')}-01`)
	);

	// ---- The brush: drag over the days, snapped to whole days -------------------------------------
	let anchor: number | null = null;
	let moved = false;
	function dayAt(e: PointerEvent, x: { invert(p: number): number }, w: number) {
		const box = (e.currentTarget as SVGRectElement).getBoundingClientRect();
		const px = ((e.clientX - box.left) / Math.max(box.width, 1)) * w;
		return Math.min(LAST, Math.max(FIRST, Math.floor(x.invert(px))));
	}
	function down(e: PointerEvent, x: { invert(p: number): number }, w: number) {
		(e.currentTarget as SVGRectElement).setPointerCapture?.(e.pointerId);
		anchor = dayAt(e, x, w);
		moved = false;
	}
	function move(e: PointerEvent, x: { invert(p: number): number }, w: number) {
		if (anchor === null) return;
		const d = dayAt(e, x, w);
		if (d !== anchor) moved = true;
		if (moved) brush = { from: Math.min(anchor, d), to: Math.max(anchor, d) };
	}
	function up() {
		if (anchor !== null && !moved) brush = null;
		anchor = null;
	}

	const DAY_MARGIN = { top: 8, right: 16, bottom: 30, left: 52 };
	const MARGIN = { top: 12, right: 16, bottom: 44, left: 52 };
	const r = Math.sqrt(VEGA.size / Math.PI);
</script>

<div class="lesson">
	<div class="controls">
		<span class="ctl-label">{s.brush}</span>
		<div class="presets" role="group" aria-label={s.brush}>
			{#each Object.keys(PRESETS) as Preset[] as p (p)}
				<button
					type="button"
					aria-pressed={preset === p}
					onclick={() => (brush = PRESETS[p] as Brush)}
				>
					{s.presets[p]}
				</button>
			{/each}
		</div>
		<span class="ctl-label">{s.link}</span>
		<SegmentedControl
			label={s.link}
			options={LINKS.map((v) => ({ value: v, label: s.links[v] }))}
			bind:value={link}
		/>
	</div>
	<p class="hint">{s.drag}</p>

	<Chart
		height={140}
		margin={DAY_MARGIN}
		label={s.dayAlt(brush ? s.dayAltBrush(spanText) : s.dayAltNone)}
	>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = linear([FIRST, LAST + 1], [0, w])}
			{@const ya = vegaAxis(counts, h)}
			{@const y = linear(ya.domain, [h, 0])}
			<rect width={w} height={h} fill={VEGA.background} />
			<AxisY
				scale={y}
				innerWidth={w}
				tickValues={ya.ticks}
				format={(v) => n(v, 0)}
				label="captures"
			/>
			<AxisX
				scale={x}
				innerHeight={h}
				tickValues={months}
				format={(v) => monthName(v)}
				label="day"
			/>
			<g>
				{#each PER_DAY as [d, c] (d)}
					<rect
						x={x(d)}
						width={Math.max(x(d + 1) - x(d) - 0.5, 0.5)}
						y={y(c)}
						height={h - y(c)}
						fill={inBrush(brush, d) ? VEGA.blue : VEGA.grey}
					/>
				{/each}
			</g>
			{#if brush}
				<rect
					x={x(brush.from)}
					width={x(brush.to + 0.5) - x(brush.from)}
					height={h}
					fill={VEGA.brush}
					fill-opacity={VEGA.brushOpacity}
					pointer-events="none"
				/>
			{/if}
			<rect
				class="drag"
				width={w}
				height={h}
				fill="transparent"
				role="presentation"
				onpointerdown={(e) => down(e, x, w)}
				onpointermove={(e) => move(e, x, w)}
				onpointerup={up}
				onpointercancel={up}
			/>
		{/snippet}
	</Chart>

	<Chart height={340} margin={MARGIN} label={s.birdsAlt(read.join(' '))}>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = linear(xAxis.domain, [0, w])}
			{@const y = linear(yAxis.domain, [h, 0])}
			{@const xt = vegaAxis(wings, w).ticks}
			{@const yt = vegaAxis(masses, h).ticks}
			<rect width={w} height={h} fill={VEGA.background} />
			<AxisY scale={y} innerWidth={w} tickValues={yt} format={(v) => n(v, 0)} label="mass_g" />
			<AxisX scale={x} innerHeight={h} tickValues={xt} format={(v) => n(v, 0)} label="wing_mm" />
			<svg width={w} height={h} class="plot">
				<g fill-opacity={VEGA.opacity}>
					{#each drawn as [b, blue], i (i)}
						<circle cx={x(b.wing_mm)} cy={y(b.mass_g)} {r} fill={blue ? VEGA.blue : VEGA.grey} />
					{/each}
				</g>
			</svg>
		{/snippet}
	</Chart>

	<div class="read" aria-live="polite">
		{#each read as line, i (i)}<p><strong>{line}</strong></p>{/each}
	</div>

	{#key code(brush, link)}
		<PythonPanel code={code(brush, link)} label={s.code} />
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
	}
	.ctl-label {
		font-size: 0.85rem;
		color: var(--muted);
	}
	.presets {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 0.4rem;
	}
	.presets button {
		padding: 0.15rem 0.5rem;
		font: inherit;
		font-size: 0.85rem;
		color: var(--ink);
		background: transparent;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		cursor: pointer;
	}
	.presets button[aria-pressed='true'] {
		color: var(--accent-ink);
		border-color: var(--accent-fill);
		background: var(--accent-fill);
	}
	.hint {
		margin: 0.5rem 0 0.2rem;
		font-size: 0.85rem;
		color: var(--muted);
	}
	.drag {
		cursor: crosshair;
		touch-action: none;
	}
	.plot {
		overflow: hidden;
	}
	.read p {
		margin: 0.5rem 0;
	}
</style>
