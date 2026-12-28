<!-- The season as px builds it from one more column (frames.ts): facet_col="month" as nine panels
     on shared axes, or animation_frame="month" as plotly.js plays it: a slider and a play button
     (500 ms a frame), each frame's traces handed to the figure's traces by position (those the
     figure lacks are dropped), the legend and, without range_x/range_y, the axes of the first frame.
     Two switches apply the fixes. The colours are plotly's (content); the legend, the frame's
     traces in text and the sentences say what to read, so colour is never the only signal. -->
<script lang="ts">
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import { linear } from '#lib/viz/scales.ts';
	import { MARKER_PX, TEMPLATE, autorange } from '../plotly-express/figure.ts';
	import {
		BIRDS,
		FIRST,
		FRAME_MS,
		MONTHS,
		RANGE,
		STRATEGIES,
		beyondFirst,
		code,
		colourOf,
		extent,
		facetTraces,
		figureTraces,
		frame,
		panelOf,
		shown,
		type Layout
	} from './frames.ts';

	const ALL = extent(BIRDS.map((_, i) => i));
	const FACETS = facetTraces();
	const countOf = (m: number, s: string) =>
		BIRDS.filter((b) => b.month === m && b.strategy === s).length;
	const LONG = BIRDS.filter((b) => b.strategy === 'long-distance').length;

	const S = {
		en: {
			layout: 'Layout',
			range: 'range_x / range_y',
			filled: 'A row for every month and strategy',
			off: 'off',
			on: 'on',
			play: 'Play',
			stop: 'Stop',
			month: 'Month (animation frame)',
			legend: 'Legend',
			read: {
				facet: (peak: string, oct: string, nov: string) =>
					`Nine panels, one per month, on shared axes. The long-distance migrants arrive in April, peak in August (${peak}) and are nearly gone by November (${nov}); the short-distance migrants peak in October (${oct}). 25 traces: no long-distance bird in March, no short-distance one in July.`,
				frame: (m: number, list: string) => `month=${m}: the frame brings ${list}.`,
				dropped: (n: string, total: string) =>
					`fig.data holds only March’s two traces, so plotly.js has nowhere to put the frame’s third: ${n} long-distance migrants are not drawn. Of all ${total}, the animation never shows one in a colour of their own, except in July.`,
				july: 'July has no short-distance bird, so the frame’s first trace is the residents and its second the long-distance migrants. The figure’s two traces take their points and colours, red and green, but the legend still says short-distance and resident.',
				beyond: (n: number, w: string, g: string) =>
					`The axes keep March’s range, made for birds up to ${w} mm and ${g} g: ${n} birds of this month lie beyond it, at the edge or off the plot.`,
				fixed:
					'Every frame has all three traces in the same order, so each keeps its colour and its legend entry, and the axes hold the whole season.',
				filledOnly: 'Every frame has all three traces now, and the legend all three entries.',
				rangeOnly: 'The axes now hold the whole season, whichever month is shown.'
			},
			alt: (read: string) =>
				`Scatter plot of wing length (mm) against mass (g) of the captures, coloured by migration strategy, as plotly draws it. ${read}`,
			code: 'Python for this choice'
		},
		de: {
			layout: 'Layout',
			range: 'range_x / range_y',
			filled: 'Eine Zeile für jeden Monat und jede Strategie',
			off: 'aus',
			on: 'an',
			play: 'Abspielen',
			stop: 'Stopp',
			month: 'Monat (Animations-Frame)',
			legend: 'Legende',
			read: {
				facet: (peak: string, oct: string, nov: string) =>
					`Neun Panels, eines pro Monat, auf gemeinsamen Achsen. Die Langstreckenzieher kommen im April, erreichen im August ihren Höhepunkt (${peak}) und sind im November fast weg (${nov}); die Kurzstreckenzieher gipfeln im Oktober (${oct}). 25 Traces: kein Langstreckenzieher im März, kein Kurzstreckenzieher im Juli.`,
				frame: (m: number, list: string) => `month=${m}: Der Frame bringt ${list}.`,
				dropped: (n: string, total: string) =>
					`fig.data hält nur die zwei Traces des März, also hat plotly.js keinen Platz für den dritten Trace des Frames: ${n} Langstreckenzieher werden nicht gezeichnet. Von allen ${total} zeigt die Animation keinen in eigener Farbe, außer im Juli.`,
				july: 'Der Juli hat keinen Kurzstreckenzieher, also ist der erste Trace des Frames der der Standvögel und der zweite der der Langstreckenzieher. Die zwei Traces der Figure übernehmen ihre Punkte und Farben, rot und grün, aber die Legende sagt weiter short-distance und resident.',
				beyond: (n: number, w: string, g: string) =>
					`Die Achsen behalten den Bereich des März, gemacht für Vögel bis ${w} mm und ${g} g: ${n} Vögel dieses Monats liegen darüber hinaus, am Rand oder außerhalb.`,
				fixed:
					'Jeder Frame hat alle drei Traces in derselben Reihenfolge, also behält jeder seine Farbe und seinen Legendeneintrag, und die Achsen fassen die ganze Saison.',
				filledOnly: 'Jeder Frame hat jetzt alle drei Traces und die Legende alle drei Einträge.',
				rangeOnly: 'Die Achsen fassen jetzt die ganze Saison, welcher Monat auch gezeigt wird.'
			},
			alt: (read: string) =>
				`Streudiagramm von Flügellänge (mm) gegen Masse (g) der Fänge, gefärbt nach Zugstrategie, wie plotly es zeichnet. ${read}`,
			code: 'Python für diese Wahl'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const n = (v: number, d = 0) => fmt(lang, v, d);

	let layout = $state<Layout>('facet');
	let range = $state<'off' | 'on'>('off');
	let filled = $state<'off' | 'on'>('off');
	let k = $state(0);
	const month = $derived(MONTHS[k]);
	const o = $derived({ range: range === 'on', filled: filled === 'on' });

	// ---- Play: one frame every 500 ms, to the last month, as px's play button --------------------
	let timer: ReturnType<typeof setInterval> | undefined;
	let playing = $state(false);
	function stop() {
		clearInterval(timer);
		timer = undefined;
		playing = false;
	}
	function play() {
		if (k === MONTHS.length - 1) k = 0;
		playing = true;
		timer = setInterval(() => {
			if (k < MONTHS.length - 1) k += 1;
			if (k === MONTHS.length - 1) stop();
		}, FRAME_MS);
	}
	$effect(() => stop);
	$effect(() => {
		if (layout === 'facet') stop();
	});

	const now = $derived(shown(month, o));
	const legend = $derived(
		layout === 'facet'
			? STRATEGIES.map((name) => ({ name, colour: colourOf(name) }))
			: figureTraces(o).map((t) => ({ name: t.name, colour: t.colour }))
	);

	const read = $derived.by(() => {
		if (layout === 'facet')
			return [
				s.read.facet(
					n(countOf(8, 'long-distance')),
					n(countOf(10, 'short-distance')),
					n(countOf(11, 'long-distance'))
				)
			];
		const out = [
			s.read.frame(
				month,
				frame(month, o)
					.map((t) => `${t.name} (${n(t.rows.length)})`)
					.join(', ')
			)
		];
		if (now.dropped.length)
			out.push(s.read.dropped(n(now.dropped.reduce((a, t) => a + t.rows.length, 0)), n(LONG)));
		if (!o.filled && month === 7) out.push(s.read.july);
		if (!o.range && beyondFirst(month) > 0)
			out.push(s.read.beyond(beyondFirst(month), n(FIRST.x[1]), n(FIRST.y[1], 1)));
		if (o.range && o.filled) out.push(s.read.fixed);
		else if (o.filled && month === MONTHS[0]) out.push(s.read.filledOnly);
		else if (o.range && month === MONTHS[0]) out.push(s.read.rangeOnly);
		return out;
	});

	const summary = $derived(
		layout === 'facet'
			? `fig.data: ${FACETS.length} traces · fig.frames: 0`
			: `fig.data: ${figureTraces(o).length} traces · fig.frames: ${MONTHS.length}`
	);

	const MARGIN = { top: 22, right: 12, bottom: 44, left: 52 };
	const GAP = { x: 12, y: 30 };
</script>

<div class="lesson">
	<div class="controls">
		<span class="ctl-label" aria-hidden="true">{s.layout}</span>
		<SegmentedControl
			label={s.layout}
			options={[
				{ value: 'facet', label: 'facet_col="month"' },
				{ value: 'animation', label: 'animation_frame="month"' }
			]}
			bind:value={layout}
		/>
		{#if layout === 'animation'}
			<span class="ctl-label" aria-hidden="true">range_x / range_y</span>
			<SegmentedControl
				label={s.range}
				options={[
					{ value: 'off', label: s.off },
					{ value: 'on', label: s.on }
				]}
				bind:value={range}
			/>
			<span class="ctl-label" aria-hidden="true">{s.filled}</span>
			<SegmentedControl
				label={s.filled}
				options={[
					{ value: 'off', label: s.off },
					{ value: 'on', label: s.on }
				]}
				bind:value={filled}
			/>
		{/if}
	</div>

	<p class="summary"><code>{summary}</code></p>

	<Chart height={layout === 'facet' ? 520 : 380} margin={MARGIN} label={s.alt(read.join(' '))}>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{#if layout === 'facet'}
				{@const pw = (w - 2 * GAP.x) / 3}
				{@const ph = (h - 2 * GAP.y) / 3}
				{@const xd = autorange(ALL.x, pw)}
				{@const yd = autorange(ALL.y, ph)}
				{#each MONTHS as m (m)}
					{@const p = panelOf(m)}
					{@const ox = p.col * (pw + GAP.x)}
					{@const oy = p.row * (ph + GAP.y)}
					{@const x = linear(xd, [ox, ox + pw])}
					{@const y = linear(yd, [oy + ph, oy])}
					{@const xt = x.ticks(Math.max(2, Math.round(pw / 70)))}
					{@const yt = y.ticks(4)}
					<rect x={ox} y={oy} width={pw} height={ph} fill={TEMPLATE.plotBg} />
					<g stroke={TEMPLATE.grid}>
						{#each xt as v (v)}<line x1={x(v)} x2={x(v)} y1={oy} y2={oy + ph} />{/each}
						{#each yt as v (v)}<line y1={y(v)} y2={y(v)} x1={ox} x2={ox + pw} />{/each}
					</g>
					<text class="facet-title" x={ox + pw / 2} y={oy - 6} text-anchor="middle">month={m}</text>
					{#if p.row === 2}
						<AxisX scale={x} innerHeight={h} tickValues={xt} format={(v) => n(v)} label="wing_mm" />
					{/if}
					{#if p.col === 0}
						<AxisY
							scale={y}
							innerWidth={pw}
							grid={false}
							tickValues={yt}
							format={(v) => n(v)}
							label="mass_g"
						/>
					{/if}
					<svg x={ox} y={oy} width={pw} height={ph} class="plot">
						{#each FACETS.filter((t) => t.month === m) as t (t.name)}
							<g fill={t.colour}>
								{#each t.rows as row (row)}
									<circle
										cx={x(BIRDS[row].wing_mm) - ox}
										cy={y(BIRDS[row].mass_g) - oy}
										r={MARKER_PX / 2}
									/>
								{/each}
							</g>
						{/each}
					</svg>
				{/each}
			{:else}
				{@const x = linear(o.range ? RANGE.x : autorange(FIRST.x, w), [0, w])}
				{@const y = linear(o.range ? RANGE.y : autorange(FIRST.y, h), [h, 0])}
				{@const xt = x.ticks(Math.max(3, Math.round(w / 90)))}
				{@const yt = y.ticks(Math.max(3, Math.round(h / 50)))}
				<rect width={w} height={h} fill={TEMPLATE.plotBg} />
				<g stroke={TEMPLATE.grid}>
					{#each xt as v (v)}<line x1={x(v)} x2={x(v)} y2={h} />{/each}
					{#each yt as v (v)}<line y1={y(v)} y2={y(v)} x2={w} />{/each}
				</g>
				<AxisY
					scale={y}
					innerWidth={w}
					grid={false}
					tickValues={yt}
					format={(v) => n(v)}
					label="mass_g"
				/>
				<AxisX scale={x} innerHeight={h} tickValues={xt} format={(v) => n(v)} label="wing_mm" />
				<svg width={w} height={h} class="plot">
					{#each now.drawn as t, i (i)}
						<g fill={t.colour}>
							{#each t.rows as row (row)}
								<circle cx={x(BIRDS[row].wing_mm)} cy={y(BIRDS[row].mass_g)} r={MARKER_PX / 2} />
							{/each}
						</g>
					{/each}
				</svg>
			{/if}
		{/snippet}
	</Chart>

	{#if layout === 'animation'}
		<div class="player">
			<button type="button" class="play" onclick={() => (playing ? stop() : play())}>
				{playing ? `■ ${s.stop}` : `▶ ${s.play}`}
			</button>
			<label class="slider">
				<span class="current">month={month}</span>
				<input
					type="range"
					min="0"
					max={MONTHS.length - 1}
					step="1"
					bind:value={k}
					aria-label={s.month}
					aria-valuetext="month={month}"
					oninput={stop}
				/>
			</label>
		</div>
	{/if}

	<div class="legend" role="group" aria-label={s.legend}>
		<span class="legend-title">strategy</span>
		{#each legend as e (e.name)}
			<span class="entry">
				<span class="swatch" style:background={e.colour} aria-hidden="true"></span>{e.name}
			</span>
		{/each}
	</div>

	<div class="read" aria-live="polite">
		{#each read as r, i (i)}<p><strong>{r}</strong></p>{/each}
	</div>

	{#key code(layout, o)}
		<PythonPanel code={code(layout, o)} label={s.code} />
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
	/* On a narrow screen each label goes above its switch: the switches need the whole width. */
	@media (max-width: 640px) {
		.controls {
			grid-template-columns: minmax(0, 1fr);
			gap: 0.2rem;
		}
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
	.facet-title {
		font-size: 12px;
		font-family: var(--mono);
		fill: var(--ink);
	}
	.player {
		display: flex;
		align-items: center;
		gap: 0.8rem;
		margin: 0.4rem 0;
	}
	.play {
		padding: 0.2rem 0.7rem;
		font: inherit;
		font-size: 0.85rem;
		color: var(--ink);
		background: transparent;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		cursor: pointer;
		white-space: nowrap;
	}
	.slider {
		display: flex;
		flex: 1;
		align-items: center;
		gap: 0.6rem;
	}
	.slider input {
		flex: 1;
		min-width: 0;
	}
	.current {
		font-family: var(--mono);
		font-size: 0.85rem;
		min-width: 5.5rem;
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.25rem 0.9rem;
		margin: 0.5rem 0 0;
		font-size: 0.85rem;
		font-family: var(--mono);
	}
	.legend-title {
		font-weight: 600;
	}
	.entry {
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
	.read p {
		margin: 0.5rem 0;
	}
</style>
