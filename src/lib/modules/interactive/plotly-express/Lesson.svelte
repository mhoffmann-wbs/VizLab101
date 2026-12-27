<!-- All 4,499 captures as px.scatter builds them (figure.ts) and plotly.js draws them: the template's
     blue-grey plot area with white grid lines, one trace per colour level in fig.data's order (later
     traces on top), a legend whose entries hide a trace on click and show it alone on double-click
     (the axes then fit what's visible), and a hover label filled in from the trace's hovertemplate.
     The colours are plotly's (content, from the model); the list of traces, the legend's buttons and
     sentences say what to read, so colour is never the only signal. -->
<script lang="ts">
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import { textColor } from '#lib/viz/contrast.ts';
	import { linear } from '#lib/viz/scales.ts';
	import {
		BIRDS,
		COLOURS,
		COLORWAY,
		FAT_RANGE,
		MARKER_PX,
		PLASMA,
		TEMPLATE,
		autorange,
		code,
		extent,
		hoverLines,
		isolate,
		pointColour,
		sharedColours,
		toggle,
		traces,
		type Colour,
		type Trace
	} from './figure.ts';

	const ALL = extent(traces('none'), [true])!;

	const S = {
		en: {
			none: 'none',
			legend: 'Legend: click an entry to hide or show its trace, double-click to show it alone',
			showAll: 'Show all traces',
			hint: 'Click an entry to hide its trace, double-click to show it alone (and again for all).',
			traces: (n: number, type: string) =>
				`fig.data: ${n} trace${n === 1 ? '' : 's'}, type ${type}`,
			read: {
				none: (n: string, top: string) =>
					`One trace, no name, no legend: nothing to click away. ${n} birds, and one of them sits alone at ${top} g, far above the heaviest thrushes. Hover it: the label knows only wing and mass, because that is all the trace holds.`,
				age: (a: string, b: string) =>
					`Two traces, one per age, in the order the file lists them (the first capture is a ${a} bird): ${a} blue, ${b} red. Click one in the legend to hide it.`,
				species: (n: number, k: number) =>
					`${n} traces, one per species in the order they first appear in the file. The template's colorway has ${k} colours, so the 11th and the 21st species start it again: every colour stands for two or three species. ROBIN, CHIFF and LESWH are all the same blue. Which of them is the bird at the top? Hover it, or click ROBIN in the legend.`,
				fat: (lo: number, hi: number) =>
					`One trace again: fat is a number, so marker.color holds every bird's score and a colour axis maps ${lo} to ${hi} onto plasma. A colour bar replaces the legend, and there is nothing to click. The hover label adds fat.`,
				visible: (k: number, n: number, birds: string, x: string, y: string) =>
					`${k} of ${n} traces visible, ${birds} birds. The axes fit them: wing ${x} mm, mass ${y} g.`,
				hidden: 'No trace visible. Click an entry to bring it back.'
			},
			shared: 'Colours shared',
			alt: (read: string) =>
				`Scatter plot of wing length (mm) against mass (g) of the captures, as plotly draws it. ${read}`,
			code: 'Python for this choice'
		},
		de: {
			none: 'keine',
			legend:
				'Legende: Klick auf einen Eintrag blendet seinen Trace aus oder ein, Doppelklick zeigt ihn allein',
			showAll: 'Alle Traces zeigen',
			hint: 'Klick auf einen Eintrag blendet seinen Trace aus, Doppelklick zeigt ihn allein (und noch einmal alle).',
			traces: (n: number, type: string) => `fig.data: ${n} Trace${n === 1 ? '' : 's'}, Typ ${type}`,
			read: {
				none: (n: string, top: string) =>
					`Ein Trace, ohne Namen, ohne Legende: Nichts lässt sich wegklicken. ${n} Vögel, und einer davon sitzt allein bei ${top} g, weit über den schwersten Drosseln. Fahr mit der Maus darüber: Das Label kennt nur Flügel und Masse, denn mehr hält der Trace nicht.`,
				age: (a: string, b: string) =>
					`Zwei Traces, einer pro Alter, in der Reihenfolge der Datei (der erste Fang ist ein Vogel ${a}): ${a} blau, ${b} rot. Klick einen in der Legende an, um ihn auszublenden.`,
				species: (n: number, k: number) =>
					`${n} Traces, einer pro Art in der Reihenfolge, in der sie zuerst in der Datei vorkommen. Die colorway des Templates hat ${k} Farben, also beginnen die 11. und die 21. Art sie von vorn: Jede Farbe steht für zwei oder drei Arten. ROBIN, CHIFF und LESWH sind alle dasselbe Blau. Welche davon ist der Vogel ganz oben? Fahr mit der Maus darüber oder klick ROBIN in der Legende an.`,
				fat: (lo: number, hi: number) =>
					`Wieder ein Trace: fat ist eine Zahl, also hält marker.color den Wert jedes Vogels, und eine Farbachse bildet ${lo} bis ${hi} auf plasma ab. Eine Farbskala ersetzt die Legende, und es gibt nichts anzuklicken. Das Hover-Label nennt zusätzlich fat.`,
				visible: (k: number, n: number, birds: string, x: string, y: string) =>
					`${k} von ${n} Traces sichtbar, ${birds} Vögel. Die Achsen passen sich ihnen an: Flügel ${x} mm, Masse ${y} g.`,
				hidden: 'Kein Trace sichtbar. Klick einen Eintrag an, um ihn zurückzuholen.'
			},
			shared: 'Geteilte Farben',
			alt: (read: string) =>
				`Streudiagramm von Flügellänge (mm) gegen Masse (g) der Fänge, wie plotly es zeichnet. ${read}`,
			code: 'Python für diese Wahl'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const n = (v: number, d = 0) => fmt(lang, v, d);
	const span = ([a, b]: [number, number]) => `${n(a, 1)}–${n(b, 1)}`;

	let colour = $state<Colour>('none');
	const ts = $derived(traces(colour));
	// A new colour is a new figure: every trace visible again (the legend's clicks write to it).
	let visible = $derived(ts.map(() => true));
	const ext = $derived(extent(ts, visible));
	/** The range the axes fit: the visible birds, or the last one while nothing is visible. */
	let fitted = $state(ALL);
	$effect.pre(() => {
		if (ext) fitted = ext;
	});
	const legendOn = $derived(ts.some((t) => t.showlegend));
	const shared = $derived(sharedColours(ts));

	const read = $derived.by(() => {
		const out: string[] = [];
		if (colour === 'none') out.push(s.read.none(n(BIRDS.length), n(ALL.y[1])));
		else if (colour === 'age') out.push(s.read.age(ts[0].name, ts[1].name));
		else if (colour === 'species') out.push(s.read.species(ts.length, COLORWAY.length));
		else out.push(s.read.fat(...FAT_RANGE));
		if (legendOn && visible.some((v) => !v))
			out.push(
				ext
					? s.read.visible(
							visible.filter(Boolean).length,
							ts.length,
							n(ext.birds),
							span(ext.x),
							span(ext.y)
						)
					: s.read.hidden
			);
		return out;
	});

	// ---- Legend clicks, as plotly.js tells a click from a double-click (300 ms) ----------------------
	let pending: ReturnType<typeof setTimeout> | undefined;
	function onEntry(e: MouseEvent, i: number) {
		// A keyboard "click" (detail 0) toggles at once.
		if (e.detail === 0) return void (visible = toggle(visible, i));
		if (pending) {
			clearTimeout(pending);
			pending = undefined;
			visible = isolate(visible, i);
			return;
		}
		pending = setTimeout(() => {
			pending = undefined;
			visible = toggle(visible, i);
		}, 300);
	}

	// ---- Hover: the nearest visible point within 20 px (plotly's hoverdistance) ----------------------
	let hover = $state<{ trace: Trace; row: number } | null>(null);
	function onMove(
		e: PointerEvent,
		x: (v: number) => number,
		y: (v: number) => number,
		w: number,
		h: number
	) {
		const box = (e.currentTarget as SVGRectElement).getBoundingClientRect();
		if (box.width === 0) return;
		const px = ((e.clientX - box.left) / box.width) * w;
		const py = ((e.clientY - box.top) / box.height) * h;
		let best: { trace: Trace; row: number } | null = null;
		let d2 = 20 * 20;
		ts.forEach((t, k) => {
			if (!visible[k]) return;
			for (const row of t.rows) {
				const dx = x(BIRDS[row].wing_mm) - px;
				const dy = y(BIRDS[row].mass_g) - py;
				// `<=`: of two points on one spot the later one (drawn on top) wins.
				if (dx * dx + dy * dy <= d2) {
					d2 = dx * dx + dy * dy;
					best = { trace: t, row };
				}
			}
		});
		hover = best;
	}

	const MARGIN = $derived({ top: 12, right: colour === 'fat' ? 70 : 16, bottom: 44, left: 52 });
	const BAR = { width: 14, gap: 16 };
	const LINE_H = 16;
</script>

<div class="lesson">
	<div class="controls">
		<span class="ctl-label" aria-hidden="true">color</span>
		<SegmentedControl
			label="color"
			options={COLOURS.map((v) => ({ value: v, label: v === 'none' ? s.none : `"${v}"` }))}
			bind:value={colour}
		/>
	</div>

	<p class="summary">
		<code>{s.traces(ts.length, ts[0].type)}</code>
	</p>

	<Chart height={380} margin={MARGIN} label={s.alt(read.join(' '))}>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = linear(autorange(fitted.x, w), [0, w])}
			{@const y = linear(autorange(fitted.y, h), [h, 0])}
			{@const xt = x.ticks(Math.max(3, Math.round(w / 90)))}
			{@const yt = y.ticks(Math.max(3, Math.round(h / 50)))}
			<rect width={w} height={h} fill={TEMPLATE.plotBg} />
			<g class="grid" stroke={TEMPLATE.grid}>
				{#each xt as v (v)}<line x1={x(v)} x2={x(v)} y2={h} />{/each}
				{#each yt as v (v)}<line y1={y(v)} y2={y(v)} x2={w} />{/each}
			</g>
			<AxisY scale={y} innerWidth={w} tickValues={yt} format={(v) => n(v, 0)} label="mass_g" />
			<AxisX scale={x} innerHeight={h} tickValues={xt} format={(v) => n(v, 0)} label="wing_mm" />
			<svg width={w} height={h} class="plot">
				{#each ts as t, k (t.name + k)}
					{#if visible[k]}
						<g>
							{#each t.rows as row (row)}
								<circle
									cx={x(BIRDS[row].wing_mm)}
									cy={y(BIRDS[row].mass_g)}
									r={MARKER_PX / 2}
									fill={pointColour(t, row)}
								/>
							{/each}
						</g>
					{/if}
				{/each}
			</svg>
			{#if hover}
				{@const hx = x(BIRDS[hover.row].wing_mm)}
				{@const hy = y(BIRDS[hover.row].mass_g)}
				{@const lines = hoverLines(hover.trace, hover.row)}
				{@const bg = pointColour(hover.trace, hover.row)}
				{@const bw = Math.max(...lines.map((l) => l.length)) * 7 + 12}
				{@const left = hx + 8 + bw > w ? hx - 8 - bw : hx + 8}
				{@const top = Math.min(Math.max(hy - (lines.length * LINE_H) / 2 - 4, 0), h - 40)}
				<g class="hoverlabel" pointer-events="none">
					<circle cx={hx} cy={hy} r={MARKER_PX / 2 + 2} fill="none" stroke={TEMPLATE.font} />
					<rect
						x={left}
						y={top}
						width={bw}
						height={lines.length * LINE_H + 8}
						fill={bg}
						stroke={textColor('plotly', bg)}
					/>
					{#each lines as l, i (i)}
						<text x={left + 6} y={top + 16 + i * LINE_H} fill={textColor('plotly', bg)}>{l}</text>
					{/each}
				</g>
			{/if}
			<rect
				width={w}
				height={h}
				fill="transparent"
				role="presentation"
				onpointermove={(e) => onMove(e, x, y, w, h)}
				onpointerdown={(e) => onMove(e, x, y, w, h)}
				onpointerleave={() => (hover = null)}
			/>
			{#if colour === 'fat'}
				{@const bar = linear(FAT_RANGE, [h, 0])}
				<g transform="translate({w + BAR.gap},0)" class="colourbar">
					<defs>
						<linearGradient id="plasma" x1="0" x2="0" y1="1" y2="0">
							{#each PLASMA as c, i (c)}
								<stop offset={i / (PLASMA.length - 1)} stop-color={c} />
							{/each}
						</linearGradient>
					</defs>
					<rect width={BAR.width} height={h} fill="url(#plasma)" />
					{#each bar.ticks(FAT_RANGE[1] - FAT_RANGE[0]) as v (v)}
						<text x={BAR.width + 4} y={bar(v) + 4}>{v}</text>
					{/each}
					<text y={-2} class="bar-title">fat</text>
				</g>
			{/if}
		{/snippet}
	</Chart>

	{#if legendOn}
		<div class="legend" role="group" aria-label={s.legend}>
			<span class="legend-title">{colour}</span>
			{#each ts as t, k (t.name)}
				<button
					type="button"
					class="entry"
					class:off={!visible[k]}
					aria-pressed={visible[k]}
					onclick={(e) => onEntry(e, k)}
				>
					<span class="swatch" style:background={t.colour} aria-hidden="true"></span>
					{t.name}
				</button>
			{/each}
			{#if visible.some((v) => !v)}
				<button type="button" class="all" onclick={() => (visible = ts.map(() => true))}>
					{s.showAll}
				</button>
			{/if}
		</div>
		<p class="hint">{s.hint}</p>
	{/if}

	<div class="read" aria-live="polite">
		{#each read as r, i (i)}<p><strong>{r}</strong></p>{/each}
	</div>

	{#if shared.length}
		<div class="shared">
			<span class="legend-title">{s.shared}</span>
			{#each shared as g (g.colour)}
				<span class="level">
					<span class="swatch" style:background={g.colour} aria-hidden="true"></span>
					<code>{g.colour}</code>: {g.names.join(', ')}
				</span>
			{/each}
		</div>
	{/if}

	{#key code(colour)}
		<PythonPanel code={code(colour)} label={s.code} />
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
	.ctl-label {
		font-size: 0.85rem;
		color: var(--muted);
		font-family: var(--mono);
	}
	.summary {
		margin: 0.2rem 0 0.4rem;
		font-size: 0.9rem;
	}
	.plot {
		overflow: hidden;
	}
	.hoverlabel text {
		font-size: 12px;
		font-family: var(--mono);
	}
	.colourbar text {
		font-size: 11px;
		fill: var(--ink);
	}
	.bar-title {
		font-family: var(--mono);
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.25rem 0.4rem;
		margin: 0.5rem 0 0;
		font-size: 0.85rem;
	}
	.legend-title {
		font-weight: 600;
		font-family: var(--mono);
		margin-right: 0.3rem;
	}
	.entry,
	.all {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		padding: 0.1rem 0.45rem;
		font: inherit;
		font-family: var(--mono);
		color: var(--ink);
		background: transparent;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		cursor: pointer;
		user-select: none;
	}
	.entry.off {
		opacity: 0.5;
		text-decoration: line-through;
	}
	.all {
		font-family: inherit;
		color: var(--accent-ink);
	}
	.hint {
		margin: 0.3rem 0 0;
		font-size: 0.85rem;
		color: var(--muted);
	}
	.read p {
		margin: 0.5rem 0;
	}
	.shared {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.2rem 0.9rem;
		font-size: 0.85rem;
	}
	.level {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
	}
	.swatch {
		display: inline-block;
		width: 0.9rem;
		height: 0.9rem;
		border: 1px solid var(--border);
		border-radius: 2px;
	}
</style>
