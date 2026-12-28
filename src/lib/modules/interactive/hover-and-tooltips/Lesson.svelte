<!-- All 4,499 captures in one px.scatter trace (hover.ts), drawn in the template's look as in
     interactive/plotly-express, with the hover label plotly.js would show: the trace's hovertemplate
     filled in for the point nearest the pointer (within 20 px). You choose hover_name and which
     columns go into hover_data (in the order you add them). A table lists the five planted errors
     with the label each would show; its buttons pin that label on the chart, so the lesson works
     without a pointer and the table says in text what the label says. -->
<script lang="ts">
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import { textColor } from '#lib/viz/contrast.ts';
	import { linear } from '#lib/viz/scales.ts';
	import { MARKER_PX, TEMPLATE, autorange } from '../plotly-express/figure.ts';
	import {
		BIRDS,
		EXTRA,
		NAMES,
		RANGE,
		SUSPECTS,
		TRACE_COLOUR,
		code,
		hovertemplate,
		labelLines,
		toggleExtra,
		type Choice,
		type Extra,
		type Name
	} from './hover.ts';

	const S = {
		en: {
			none: 'none',
			extra: 'Columns in hover_data',
			suspects: 'Five birds that cannot be right',
			onChart: 'On the chart',
			says: 'The label says',
			show: (w: string, m: string) => `${w} mm, ${m} g`,
			showLabel: (w: string, m: string) => `Show the label of the bird at ${w} mm, ${m} g`,
			read: {
				bare: 'The label repeats what the chart already shows: wing and mass. You can see that these five birds are wrong, but not which entries in the ringing log to correct.',
				name: (n: string) =>
					`hover_name puts the species on top, in bold: the 192 g bird is a robin. But ${n} robins were caught this season, so the name alone doesn't find the entry.`,
				ring: 'With the ring number each label points at one bird in the log; the time of capture points at the entry for that catch.',
				time: 'The time of capture points at one entry in the log: none of the five shares its minute with another bird.',
				ringer:
					'The five come from three ringers: AK twice, LT twice, EB once. Not one person’s habit, then: ask each of them, with the time of capture to hand.'
			},
			alt: (read: string) =>
				`Scatter plot of wing length (mm) against mass (g) of all 4,499 captures, as plotly draws it, in one colour. Five birds lie apart from the rest: three small birds at 126 to 192 g, one at 63 g with a 55 mm wing, and one with an 8.2 mm wing; every other bird with a wing under 100 mm weighs 30.7 g at most. ${read}`,
			code: 'Python for this choice'
		},
		de: {
			none: 'keins',
			extra: 'Spalten in hover_data',
			suspects: 'Fünf Vögel, die nicht stimmen können',
			onChart: 'Im Diagramm',
			says: 'Das Label sagt',
			show: (w: string, m: string) => `${w} mm, ${m} g`,
			showLabel: (w: string, m: string) => `Label des Vogels bei ${w} mm, ${m} g zeigen`,
			read: {
				bare: 'Das Label wiederholt, was das Diagramm schon zeigt: Flügel und Masse. Du siehst, dass diese fünf Vögel falsch sind, aber nicht, welche Einträge im Beringungsprotokoll du korrigieren musst.',
				name: (n: string) =>
					`hover_name setzt die Art fett obenan: Der 192-g-Vogel ist ein Rotkehlchen. Aber in dieser Saison wurden ${n} Rotkehlchen gefangen, der Name allein findet den Eintrag also nicht.`,
				ring: 'Mit der Ringnummer zeigt jedes Label auf einen Vogel im Protokoll; die Fangzeit zeigt auf den Eintrag dieses Fangs.',
				time: 'Die Fangzeit zeigt auf einen Eintrag im Protokoll: Keiner der fünf teilt seine Minute mit einem anderen Vogel.',
				ringer:
					'Die fünf stammen von drei Beringern: zweimal AK, zweimal LT, einmal EB. Also nicht die Angewohnheit einer Person: Frag jeden von ihnen, die Fangzeit zur Hand.'
			},
			alt: (read: string) =>
				`Streudiagramm von Flügellänge (mm) gegen Masse (g) aller 4.499 Fänge, wie plotly es zeichnet, in einer Farbe. Fünf Vögel liegen abseits: drei kleine Vögel bei 126 bis 192 g, einer bei 63 g mit 55 mm Flügel und einer mit 8,2 mm Flügel; jeder andere Vogel mit weniger als 100 mm Flügel wiegt höchstens 30,7 g. ${read}`,
			code: 'Python für diese Wahl'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const n = (v: number, d = 0) => fmt(lang, v, d);
	const dec = (v: number) => n(v, Number.isInteger(v) ? 0 : 1);

	let name = $state<Name>('none');
	let data = $state<Extra[]>([]);
	const choice = $derived<Choice>({ name, data });
	const robins = BIRDS.filter((b) => b.species === 'ROBIN').length;

	const read = $derived.by(() => {
		const out: string[] = [];
		if (name === 'none' && !data.length) out.push(s.read.bare);
		if (name !== 'none') out.push(s.read.name(n(robins)));
		if (data.includes('ring')) out.push(s.read.ring);
		else if (data.includes('caught_at')) out.push(s.read.time);
		if (data.includes('ringer')) out.push(s.read.ringer);
		return out;
	});
	const dataCode = $derived(`hover_data=[${data.map((c) => `"${c}"`).join(', ')}]`);

	// ---- Hover: the nearest point within 20 px (plotly's hoverdistance); a pin from the table -------
	let hover = $state<number | null>(null);
	let pinned = $state<number | null>(null);
	const shown = $derived(hover ?? pinned);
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
		let best: number | null = null;
		let d2 = 20 * 20;
		BIRDS.forEach((b, row) => {
			const dx = x(b.wing_mm) - px;
			const dy = y(b.mass_g) - py;
			// `<=`: of two points on one spot the later one (drawn on top) wins.
			if (dx * dx + dy * dy <= d2) {
				d2 = dx * dx + dy * dy;
				best = row;
			}
		});
		hover = best;
	}

	const MARGIN = { top: 12, right: 16, bottom: 44, left: 52 };
	const LINE_H = 16;
	const FG = textColor('plotly', TRACE_COLOUR);
</script>

<div class="lesson">
	<div class="controls">
		<span class="ctl-label" aria-hidden="true">hover_name</span>
		<SegmentedControl
			label="hover_name"
			options={NAMES.map((v) => ({ value: v, label: v === 'none' ? s.none : `"${v}"` }))}
			bind:value={name}
		/>
		<span class="ctl-label" aria-hidden="true">hover_data</span>
		<div class="extras" role="group" aria-label={s.extra}>
			{#each EXTRA as c (c)}
				<button
					type="button"
					class="extra"
					aria-pressed={data.includes(c)}
					onclick={() => (data = toggleExtra(data, c))}
				>
					"{c}"
				</button>
			{/each}
			{#if data.length}<code class="list">{dataCode}</code>{/if}
		</div>
	</div>

	<p class="summary"><code>hovertemplate = {JSON.stringify(hovertemplate(choice))}</code></p>

	<Chart height={360} margin={MARGIN} label={s.alt(read.join(' '))}>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = linear(autorange(RANGE.x, w), [0, w])}
			{@const y = linear(autorange(RANGE.y, h), [h, 0])}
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
				<g fill={TRACE_COLOUR}>
					{#each BIRDS as b, row (row)}
						<circle cx={x(b.wing_mm)} cy={y(b.mass_g)} r={MARKER_PX / 2} />
					{/each}
				</g>
			</svg>
			{#if shown !== null}
				{@const hx = x(BIRDS[shown].wing_mm)}
				{@const hy = y(BIRDS[shown].mass_g)}
				{@const lines = labelLines(choice, shown)}
				{@const bw = Math.max(...lines.map((l) => l.text.length)) * 7.4 + 14}
				{@const bh = lines.length * LINE_H + 8}
				{@const left = hx + 8 + bw > w ? Math.max(hx - 8 - bw, -MARGIN.left) : hx + 8}
				{@const top = Math.min(Math.max(hy - bh / 2, 0), h - bh)}
				<g class="hoverlabel" pointer-events="none">
					<circle cx={hx} cy={hy} r={MARKER_PX / 2 + 2} fill="none" stroke={TEMPLATE.font} />
					<rect x={left} y={top} width={bw} height={bh} fill={TRACE_COLOUR} stroke={FG} />
					{#each lines as l, i (i)}
						<text x={left + 6} y={top + 16 + i * LINE_H} fill={FG} font-weight={l.bold ? 700 : 400}>
							{l.text}
						</text>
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
		{/snippet}
	</Chart>

	<div class="read" aria-live="polite">
		{#each read as r, i (i)}<p><strong>{r}</strong></p>{/each}
	</div>

	<table class="suspects">
		<caption>{s.suspects}</caption>
		<thead>
			<tr><th scope="col">{s.onChart}</th><th scope="col">{s.says}</th></tr>
		</thead>
		<tbody>
			{#each SUSPECTS as row (row)}
				{@const b = BIRDS[row]}
				<tr class:on={pinned === row}>
					<th scope="row">
						<button
							type="button"
							aria-pressed={pinned === row}
							aria-label={s.showLabel(dec(b.wing_mm), dec(b.mass_g))}
							onclick={() => (pinned = pinned === row ? null : row)}
						>
							{s.show(dec(b.wing_mm), dec(b.mass_g))}
						</button>
					</th>
					<td>
						<code>
							{labelLines(choice, row)
								.map((l) => l.text)
								.filter(Boolean)
								.join(' · ')}
						</code>
					</td>
				</tr>
			{/each}
		</tbody>
	</table>

	{#key code(choice)}
		<PythonPanel code={code(choice)} label={s.code} />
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
	.extras {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.3rem 0.4rem;
	}
	.extra,
	.suspects button {
		padding: 0.15rem 0.5rem;
		font: inherit;
		font-size: 0.85rem;
		font-family: var(--mono);
		color: var(--ink);
		background: transparent;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		cursor: pointer;
	}
	.extra[aria-pressed='true'],
	.suspects button[aria-pressed='true'] {
		color: var(--accent-ink);
		border-color: var(--accent-fill);
		background: var(--accent-fill);
	}
	.list {
		font-size: 0.85rem;
	}
	.summary {
		margin: 0.2rem 0 0.4rem;
		font-size: 0.85rem;
		overflow-wrap: anywhere;
	}
	.plot {
		overflow: hidden;
	}
	.hoverlabel text {
		font-size: 12px;
		font-family: var(--mono);
	}
	.read p {
		margin: 0.5rem 0;
	}
	.suspects {
		width: 100%;
		margin: 0.6rem 0;
		border-collapse: collapse;
		font-size: 0.85rem;
	}
	.suspects caption {
		text-align: left;
		font-weight: 600;
		padding-bottom: 0.3rem;
	}
	.suspects th,
	.suspects td {
		padding: 0.25rem 0.4rem;
		border-bottom: 1px solid var(--border);
		text-align: left;
		vertical-align: top;
	}
	.suspects thead th {
		color: var(--muted);
		font-weight: 600;
	}
	.suspects td code {
		overflow-wrap: anywhere;
	}
</style>
