<!-- The captures per day of the three migration strategies as three lines (days.ts), with the hover
     box plotly.js would show for each hovermode: "closest" (one box, the line nearest the pointer),
     "x" (one box per line, at that date) and "x unified" (one box with all three). The day is set by
     the pointer, by the slider (arrow keys) or by the line buttons, so the lesson works without a
     pointer; the text under the chart says in words what the box says. -->
<script lang="ts">
	import { line } from 'd3';
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import { linear } from '#lib/viz/scales.ts';
	import {
		COLOUR,
		DASH,
		DAYS,
		LABELS,
		MODES,
		MONTH_TICKS,
		SEASON,
		STRATEGIES,
		code,
		dayMonth,
		tip,
		type Box,
		type LabelKind,
		type Mode,
		type Strategy
	} from './days.ts';

	const S = {
		en: {
			mode: 'hovermode',
			label: 'Label',
			labels: { default: 'px default', format: 'with a date format' },
			day: 'Day',
			line: 'Line under the pointer',
			sliderText: (d: string) => d,
			alt: (n: number, peak: string, most: string) =>
				`Line chart of the captures per day from 15 March to 15 November 2026 for three migration strategies: long-distance as a solid line, resident dotted, short-distance dashed. The lines are close to the floor all season, except short-distance, which peaks at ${most} captures on ${peak}. A hover box shows one day of ${n}.`,
			read: {
				closest: (d: string, s: string, v: number, rest: string) =>
					`One box, for the line nearest the pointer: ${s}, ${v} captures on ${d}. The other two lines on that date (${rest}) stay hidden.`,
				x: (d: string, all: string) =>
					`One box per line, all at ${d}: ${all}. The date has its own box.`,
				unified: (d: string, all: string) =>
					`One box for ${d} with a line per strategy: ${all}. The date is its heading.`
			},
			closestNote:
				'Only one line has a box in “closest”: choose it with the buttons or point at it.',
			code: 'Python for this choice'
		},
		de: {
			mode: 'hovermode',
			label: 'Label',
			labels: { default: 'px-Standard', format: 'mit Datumsformat' },
			day: 'Tag',
			line: 'Linie unter dem Zeiger',
			sliderText: (d: string) => d,
			alt: (n: number, peak: string, most: string) =>
				`Liniendiagramm der Fänge pro Tag vom 15. März bis 15. November 2026 für drei Zugstrategien: Langstrecke als durchgezogene Linie, Standvögel gepunktet, Kurzstrecke gestrichelt. Die Linien liegen die ganze Saison nahe am Boden, außer der der Kurzstreckenzieher: Sie erreicht am ${peak} ${most} Fänge. Eine Hover-Box zeigt einen von ${n} Tagen.`,
			read: {
				closest: (d: string, s: string, v: number, rest: string) =>
					`Eine Box, für die Linie am nächsten am Zeiger: ${s}, ${v} Fänge am ${d}. Die anderen zwei Linien an diesem Datum (${rest}) bleiben verborgen.`,
				x: (d: string, all: string) =>
					`Eine Box pro Linie, alle bei ${d}: ${all}. Das Datum hat eine eigene Box.`,
				unified: (d: string, all: string) =>
					`Eine Box für ${d} mit einer Zeile pro Strategie: ${all}. Das Datum ist ihre Überschrift.`
			},
			closestNote:
				'In „closest“ hat nur eine Linie eine Box: Wähle sie mit den Knöpfen oder zeige auf sie.',
			code: 'Python für diese Wahl'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const n = (v: number) => fmt(lang, v, 0);

	const PEAK = DAYS.reduce((a, d) => (d.count[2] > a.count[2] ? d : a));
	let mode = $state<Mode>('x unified');
	let label = $state<LabelKind>('default');
	let dayIdx = $state(DAYS.indexOf(PEAK));
	let strategy = $state<Strategy>('short-distance');

	const day = $derived(DAYS[dayIdx]);
	const dotted = $derived<readonly Strategy[]>(mode === 'closest' ? [strategy] : STRATEGIES);
	const tipNow = $derived(tip(mode, label, day, strategy));
	const value = (k: Strategy) => day.count[STRATEGIES.indexOf(k)];
	const dmy = (iso: string) => {
		const [, m, d] = iso.split('-').map(Number);
		return lang === 'en' ? dayMonth(iso) : `${d}. ${DE_MONTHS[m - 1]}`;
	};
	const DE_MONTHS = [
		'Jan',
		'Feb',
		'März',
		'Apr',
		'Mai',
		'Juni',
		'Juli',
		'Aug',
		'Sep',
		'Okt',
		'Nov',
		'Dez'
	];
	const all = $derived(STRATEGIES.map((k) => `${k} ${n(value(k))}`).join(', '));
	const read = $derived.by(() => {
		if (mode === 'closest') {
			const rest = STRATEGIES.filter((k) => k !== strategy)
				.map((k) => `${k} ${n(value(k))}`)
				.join(', ');
			return s.read.closest(dmy(day.iso), strategy, value(strategy), rest);
		}
		return mode === 'x' ? s.read.x(dmy(day.iso), all) : s.read.unified(dmy(day.iso), all);
	});

	const MARGIN = { top: 12, right: 16, bottom: 44, left: 44 };
	const LINE_H = 16;
	const CHAR_W = 7.3;
	const boxSize = (lines: string[]) => ({
		w: Math.max(...lines.map((l) => l.length)) * CHAR_W + 14,
		h: lines.length * LINE_H + 8
	});

	/** Nearest point within 20 px (plotly's hoverdistance) in `closest`; nearest day in x modes. */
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
		if (mode === 'closest') {
			let best: { i: number; k: Strategy } | undefined;
			let d2 = 20 * 20;
			for (let i = 0; i < DAYS.length; i++)
				for (let j = 0; j < STRATEGIES.length; j++) {
					const dx = x(DAYS[i].n) - px;
					const dy = y(DAYS[i].count[j]) - py;
					if (dx * dx + dy * dy <= d2) {
						d2 = dx * dx + dy * dy;
						best = { i, k: STRATEGIES[j] };
					}
				}
			if (best) {
				dayIdx = best.i;
				strategy = best.k;
			}
		} else {
			let bi = 0;
			DAYS.forEach((d, i) => {
				if (Math.abs(x(d.n) - px) < Math.abs(x(DAYS[bi].n) - px)) bi = i;
			});
			dayIdx = bi;
		}
	}

	/** Boxes of x modes: next to the line they belong to, pushed apart so none covers another. */
	function stack(
		boxes: Box[],
		y: (v: number) => number,
		h: number,
		top: number
	): { box: Box; y: number }[] {
		const items = boxes
			.map((b) => ({ box: b, want: y(value(b.strategy)), h: boxSize(b.lines).h }))
			.sort((a, b) => a.want - b.want);
		let cursor = top;
		const placed = items.map((it) => {
			const t = Math.max(it.want - it.h / 2, cursor);
			cursor = t + it.h + 4;
			return { box: it.box, y: t, h: it.h };
		});
		// Shift the whole stack up when it runs past the bottom.
		const over = Math.max(0, cursor - 4 - h);
		return placed.map((p) => ({ box: p.box, y: Math.max(top, p.y - over) }));
	}

	const pathFor = (k: Strategy, x: (v: number) => number, y: (v: number) => number) =>
		line<number>()
			.x((_, i) => x(DAYS[i].n))
			.y((_, i) => y(DAYS[i].count[STRATEGIES.indexOf(k)]))(DAYS.map((_, i) => i)) ?? '';
</script>

<div class="lesson">
	<div class="controls">
		<span class="ctl-label" aria-hidden="true">hovermode</span>
		<SegmentedControl
			label={s.mode}
			options={MODES.map((v) => ({ value: v, label: `"${v}"` }))}
			bind:value={mode}
		/>
		<span class="ctl-label" aria-hidden="true">{s.label}</span>
		<SegmentedControl
			label={s.label}
			options={LABELS.map((v) => ({ value: v, label: s.labels[v] }))}
			bind:value={label}
		/>
		<label class="ctl-label" for="day-slider">{s.day}</label>
		<div class="slider">
			<input
				id="day-slider"
				type="range"
				min="0"
				max={DAYS.length - 1}
				bind:value={dayIdx}
				aria-valuetext={dmy(day.iso)}
			/>
			<span class="day">{dmy(day.iso)}</span>
		</div>
		<span class="ctl-label" aria-hidden="true">{s.line}</span>
		<SegmentedControl
			label={s.line}
			options={STRATEGIES.map((v) => ({ value: v, label: v }))}
			bind:value={strategy}
			disabled={mode !== 'closest'}
		/>
	</div>

	<Chart height={300} margin={MARGIN} label={s.alt(DAYS.length, dmy(PEAK.iso), n(PEAK.count[2]))}>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = linear([0, SEASON.span], [0, w])}
			{@const y = linear([0, 290], [h, 0])}
			{@const yt = y.ticks(Math.max(3, Math.round(h / 55)))}
			<g class="grid">
				{#each yt as v (v)}<line y1={y(v)} y2={y(v)} x2={w} />{/each}
			</g>
			<AxisY scale={y} innerWidth={w} tickValues={yt} format={(v) => n(v)} label="captures" />
			<AxisX
				scale={x}
				innerHeight={h}
				tickValues={MONTH_TICKS.map((t) => t.n)}
				format={(v) => MONTH_TICKS.find((t) => t.n === v)?.label ?? ''}
				label="day"
			/>
			{#each STRATEGIES as k (k)}
				<path
					d={pathFor(k, x, y)}
					fill="none"
					stroke={COLOUR[k]}
					stroke-width="2"
					stroke-dasharray={DASH[k]}
					stroke-linejoin="round"
				/>
			{/each}
			<line class="cursor" x1={x(day.n)} x2={x(day.n)} y2={h} />
			{#each dotted as k (k)}
				<circle
					cx={x(day.n)}
					cy={y(value(k))}
					r="4.5"
					fill={COLOUR[k]}
					stroke="var(--surface)"
					stroke-width="1.5"
				/>
			{/each}
			{#if tipNow.unified}
				{@const all = tipNow.boxes.flatMap((b) => b.lines)}
				{@const bs = boxSize([tipNow.header ?? '', ...all.map((l) => `   ${l}`)])}
				{@const bh = bs.h + 2}
				{@const left = x(day.n) + 10 + bs.w > w ? x(day.n) - 10 - bs.w : x(day.n) + 10}
				{@const top = Math.min(8, Math.max(0, h - bh))}
				<g class="tipbox" pointer-events="none">
					<rect x={left} y={top} width={bs.w} height={bh} rx="3" class="box" />
					<text x={left + 7} y={top + 16} class="head">{tipNow.header}</text>
					{#each tipNow.boxes as b, i (b.strategy)}
						{@const before = tipNow.boxes.slice(0, i).reduce((a, c) => a + c.lines.length, 0)}
						<line
							x1={left + 7}
							x2={left + 20}
							y1={top + 16 + (before + 1) * LINE_H - 4}
							y2={top + 16 + (before + 1) * LINE_H - 4}
							stroke={COLOUR[b.strategy]}
							stroke-width="2"
							stroke-dasharray={DASH[b.strategy]}
						/>
						{#each b.lines as l, j (j)}
							<text x={left + 26} y={top + 16 + (before + j + 1) * LINE_H}>{l}</text>
						{/each}
					{/each}
				</g>
			{:else}
				{@const placed =
					mode === 'closest'
						? tipNow.boxes.map((b) => ({
								box: b,
								y: Math.min(
									Math.max(y(value(b.strategy)) - boxSize(b.lines).h / 2, 0),
									h - boxSize(b.lines).h
								)
							}))
						: stack(tipNow.boxes, y, h, 30)}
				{@const widest = Math.max(
					...placed.map(
						(p) => boxSize(p.box.lines).w + (p.box.extra ? p.box.extra.length * CHAR_W + 8 : 0)
					)
				)}
				{@const left = x(day.n) + 10 + widest > w ? x(day.n) - 10 - widest : x(day.n) + 10}
				<g class="tipbox" pointer-events="none">
					{#each placed as p (p.box.strategy)}
						{@const b = boxSize(p.box.lines)}
						{@const bx = left + (left < x(day.n) ? widest - b.w : 0)}
						<rect
							x={bx}
							y={p.y}
							width={b.w}
							height={b.h}
							rx="3"
							class="box"
							style:stroke={COLOUR[p.box.strategy]}
						/>
						{#each p.box.lines as l, i (i)}
							<text x={bx + 7} y={p.y + 16 + i * LINE_H}>{l}</text>
						{/each}
						{#if p.box.extra}
							<text
								x={left < x(day.n) ? bx - 4 : bx + b.w + 4}
								y={p.y + 16}
								text-anchor={left < x(day.n) ? 'end' : 'start'}
								class="extra"
								style:fill={COLOUR[p.box.strategy]}
							>
								{p.box.extra}
							</text>
						{/if}
					{/each}
					{#if tipNow.header}
						{@const hb = boxSize([tipNow.header])}
						{@const hx = Math.min(Math.max(x(day.n) - hb.w / 2, 0), w - hb.w)}
						<rect x={hx} y={0} width={hb.w} height={hb.h} rx="3" class="box header" />
						<text x={hx + 7} y={16} class="head">{tipNow.header}</text>
					{/if}
				</g>
			{/if}
			<rect
				width={w}
				height={h}
				fill="transparent"
				role="presentation"
				style="touch-action: pan-y"
				onpointermove={(e) => onMove(e, x, y, w, h)}
				onpointerdown={(e) => onMove(e, x, y, w, h)}
			/>
		{/snippet}
	</Chart>

	<ul class="key" aria-hidden="true">
		{#each STRATEGIES as k (k)}
			<li>
				<svg width="28" height="10" aria-hidden="true">
					<line
						x1="0"
						x2="28"
						y1="5"
						y2="5"
						stroke={COLOUR[k]}
						stroke-width="2"
						stroke-dasharray={DASH[k]}
					/>
				</svg>
				{k}
			</li>
		{/each}
	</ul>

	<p class="read" aria-live="polite"><strong>{read}</strong></p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex (a scrollable region must be focusable) -->
	<pre class="code" tabindex="0"><code>{code(mode, label)}</code></pre>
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
	.slider {
		display: flex;
		align-items: center;
		gap: 0.6rem;
	}
	.slider input {
		flex: 1;
		min-width: 0;
		accent-color: var(--accent-fill);
	}
	.day {
		font-family: var(--mono);
		font-size: 0.85rem;
		min-width: 4.5em;
	}
	.grid line {
		stroke: var(--border);
	}
	.cursor {
		stroke: var(--muted);
		stroke-dasharray: 2 3;
	}
	.tipbox text {
		font-size: 12px;
		font-family: var(--mono);
		fill: var(--ink);
	}
	.tipbox .head {
		font-weight: 700;
	}
	.tipbox .extra {
		font-weight: 600;
	}
	.box {
		fill: var(--surface);
		stroke: var(--muted);
		stroke-width: 1.5;
	}
	.box.header {
		stroke: var(--muted);
	}
	.key {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 1rem;
		margin: 0.2rem 0;
		padding: 0;
		list-style: none;
		font-size: 0.85rem;
	}
	.key li {
		display: flex;
		align-items: center;
		gap: 0.35rem;
	}
	.read {
		margin: 0.5rem 0;
	}
	.code {
		margin: 0.4rem 0 0;
		padding: 0.5rem 0.7rem;
		font-size: 0.85rem;
		overflow-x: auto;
		border: 1px solid var(--border);
		border-radius: var(--radius);
	}
</style>
