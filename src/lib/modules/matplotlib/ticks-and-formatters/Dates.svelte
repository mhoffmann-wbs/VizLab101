<!-- Dates on the axis: the captures per day of the season (or their cumulative share) in a figure
     W × 3.6 in, the x tick labels written in one of four ways (dates.ts), the view zoomed to the whole
     season, October or one week. Drawn in points at a fixed scale, like the first lesson, so a narrower
     figure is a narrower sketch. The tick dates and their text come from matplotlib (AutoDateLocator
     reads the range of the view, not the width); what the width changes is the room between labels:
     labels that run into their neighbours are marked, and listed in words below the sketch. -->
<script lang="ts">
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import {
		CLASSES,
		DAILY,
		HEIGHT,
		SHARE,
		VIEWS,
		WAYS,
		WIDTH,
		YS,
		Y_CLASSES,
		code,
		state as dateState,
		type View,
		type Way,
		type Y
	} from './dates.ts';

	const S = {
		en: {
			width: 'Figure width',
			view: 'Visible range',
			views: {
				season: 'whole season',
				october: 'October',
				week: 'one week, 12–19 Oct'
			} satisfies Record<View, string>,
			way: 'x labels',
			ways: {
				default: 'defaults',
				rotated: 'tick_params(rotation=45)',
				month: 'MonthLocator + "%b"',
				concise: 'ConciseDateFormatter'
			} satisfies Record<Way, string>,
			y: 'y axis',
			ys: { count: 'captures per day', share: 'share so far' } satisfies Record<Y, string>,
			inch: (v: string) => `${v} in`,
			locator: 'x locator',
			formatter: 'x formatter',
			yformatter: 'y formatter',
			ticks: 'ax.get_xticks() as dates',
			offset: 'offset text',
			none: 'none',
			verdict: 'Labels',
			ok: 'every label has room',
			overlap: (n: number) => `${n} ${n === 1 ? 'pair runs' : 'pairs run'} into each other`,
			alt: (w: string, labels: string, verdict: string) =>
				`Sketch of the figure, ${w} inches wide: a line over the 2026 season with the x tick labels ${labels}. ${verdict}.`,
			titles: {
				count: 'Captures per day, 2026',
				share: 'Share of the season’s captures so far, 2026'
			},
			code: 'Python for this choice'
		},
		de: {
			width: 'Breite der Figure',
			view: 'Sichtbarer Bereich',
			views: {
				season: 'ganze Saison',
				october: 'Oktober',
				week: 'eine Woche, 12.–19. Okt'
			} satisfies Record<View, string>,
			way: 'x-Labels',
			ways: {
				default: 'Standard',
				rotated: 'tick_params(rotation=45)',
				month: 'MonthLocator + "%b"',
				concise: 'ConciseDateFormatter'
			} satisfies Record<Way, string>,
			y: 'y-Achse',
			ys: { count: 'Fänge pro Tag', share: 'Anteil bisher' } satisfies Record<Y, string>,
			inch: (v: string) => `${v} in`,
			locator: 'x-Locator',
			formatter: 'x-Formatter',
			yformatter: 'y-Formatter',
			ticks: 'ax.get_xticks() als Datum',
			offset: 'Offset-Text',
			none: 'keiner',
			verdict: 'Labels',
			ok: 'jedes Label hat Platz',
			overlap: (n: number) => `${n} ${n === 1 ? 'Paar läuft' : 'Paare laufen'} ineinander`,
			alt: (w: string, labels: string, verdict: string) =>
				`Skizze der Figure, ${w} Zoll breit: eine Linie über die Saison 2026 mit den x-Tick-Labels ${labels}. ${verdict}.`,
			titles: {
				count: 'Captures per day, 2026',
				share: 'Share of the season’s captures so far, 2026'
			},
			code: 'Python für diese Wahl'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let width = $state(6.4);
	let view = $state<View>('season');
	let way = $state<Way>('default');
	let y = $state<Y>('count');

	const st = $derived(dateState(width, view, way, y));
	const n = (v: number) => fmt(lang, v, Number.isInteger(v) ? 0 : 1);
	/** The ISO date of a day number. */
	const iso = (day: number) => new Date(day * 864e5).toISOString().slice(0, 10);

	const verdict = $derived(st.overlaps ? s.overlap(st.overlaps) : s.ok);
	/** Labels that run into a neighbour. */
	const crowded = $derived.by(() => {
		const out: number[] = [];
		for (let i = 1; i < st.xticks.length; i++) {
			const a = st.xticks[i - 1];
			const b = st.xticks[i];
			if (st.px(b.at) - st.px(a.at) < (a.width + b.width) / 2) {
				out.push(i - 1, i);
			}
		}
		return out;
	});

	// The line: the daily counts, or their running share of the season's total.
	const line = $derived(
		(y === 'share' ? SHARE : DAILY.map((d) => ({ day: d.day, n: d.n })))
			.map((d) => `${sx(st.px(d.day))},${sy(st.py(d.n))}`)
			.join(' ')
	);

	// The figure in points (origin bottom left), with room under it for labels turned by 45 degrees.
	const H = HEIGHT * 72;
	const PAD = { left: 40, right: 12, top: 4 };
	/** Room under the figure: the offset text, or the labels turned by 45 degrees. */
	const padBottom = $derived(way === 'rotated' ? 62 : 34);
	const W = $derived(width * 72);
	const vw = $derived(PAD.left + W + PAD.right);
	const vh = $derived(PAD.top + H + padBottom);
	const sx = (x: number) => PAD.left + x;
	const sy = (v: number) => PAD.top + H - v;
	const a = $derived(st.axes);
	const T = 3.5;
	const labelY = $derived(sy(a.y) + 2 * T + 7.6);
	/** Centre of a turned label's box: its top sits 2 T under the axes. */
	const turned = (w: number) => sy(a.y) + 2 * T + (w + 10) / (2 * Math.SQRT2);
	const offsetY = $derived(way === 'rotated' ? sy(a.y) + 2 * T + 12 : labelY + 12 + 3);
</script>

<div class="lesson">
	<div class="sliders">
		<Slider label={s.width} bind:value={width} {...WIDTH} format={(v) => s.inch(n(v))} />
	</div>
	<div class="controls">
		<span class="ctl-label" aria-hidden="true">{s.view}</span>
		<SegmentedControl
			label={s.view}
			options={VIEWS.map((v) => ({ value: v, label: s.views[v] }))}
			bind:value={view}
		/>
		<span class="ctl-label" aria-hidden="true">{s.way}</span>
		<SegmentedControl
			label={s.way}
			options={WAYS.map((v) => ({ value: v, label: s.ways[v] }))}
			bind:value={way}
		/>
		<span class="ctl-label" aria-hidden="true">{s.y}</span>
		<SegmentedControl
			label={s.y}
			options={YS.map((v) => ({ value: v, label: s.ys[v] }))}
			bind:value={y}
		/>
	</div>

	<div class="sketch">
		<svg
			viewBox="0 0 {vw} {vh}"
			style:width="{vw}px"
			role="img"
			aria-label={s.alt(n(width), st.xticks.map((t) => t.label).join(', '), verdict)}
		>
			<rect class="figure" x={sx(0)} y={sy(H)} width={W} height={H} />
			<rect class="patch" x={sx(a.x)} y={sy(a.y + a.height)} width={a.width} height={a.height} />

			<clipPath id="dt-clip">
				<rect x={sx(a.x)} y={sy(a.y + a.height)} width={a.width} height={a.height} />
			</clipPath>
			<g clip-path="url(#dt-clip)">
				<polyline class="data" points={line} />
			</g>
			<rect class="spines" x={sx(a.x)} y={sy(a.y + a.height)} width={a.width} height={a.height} />

			<!-- y ticks: only those inside the view are drawn -->
			{#each st.yticks.filter((t) => t.shown) as t (t.at)}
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

			<!-- x ticks -->
			{#each st.xticks as t, i (i)}
				{@const x = sx(st.px(t.at))}
				<line class="tick" x1={x} x2={x} y1={sy(a.y)} y2={sy(a.y) + T} />
				{#if way === 'rotated'}
					<text
						class="tl"
						class:crowded={crowded.includes(i)}
						transform="translate({x} {turned(t.width)}) rotate(-45)"
						text-anchor="middle"
						dy="3.6"
					>
						{t.label}
					</text>
				{:else}
					<text class="tl" class:crowded={crowded.includes(i)} {x} y={labelY} text-anchor="middle">
						{t.label}
					</text>
				{/if}
			{/each}
			{#if st.offset}
				<text class="tl" x={sx(a.x + a.width)} y={offsetY} text-anchor="end">{st.offset}</text>
			{/if}

			<text class="title" x={sx(a.x + a.width / 2)} y={sy(a.y + a.height + 6)} text-anchor="middle">
				{s.titles[y]}
			</text>
		</svg>
	</div>

	<dl class="facts">
		<dt>{s.locator}</dt>
		<dd><code>{CLASSES[way].locator}</code></dd>
		<dt>{s.formatter}</dt>
		<dd><code>{CLASSES[way].formatter}</code></dd>
		<dt>{s.yformatter}</dt>
		<dd><code>{Y_CLASSES[y]}</code></dd>
		<dt><code>{s.ticks}</code></dt>
		<dd>{st.xticks.map((t) => iso(t.at)).join(', ')}</dd>
		<dt>{s.offset}</dt>
		<dd>{st.offset ? `“${st.offset}”` : s.none}</dd>
		<dt>{s.verdict}</dt>
		<dd aria-live="polite">
			<strong class:warn={st.overlaps > 0}>{verdict}</strong>
		</dd>
	</dl>

	{#key code(width, view, way, y)}
		<PythonPanel code={code(width, view, way, y)} label={s.code} />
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
	.ctl-label {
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
	.tl {
		font-size: 10px;
		fill: var(--ink);
	}
	.tl.crowded {
		fill: var(--critical);
		font-weight: 700;
	}
	.title {
		font-size: 12px;
		fill: var(--ink);
	}
	.data {
		fill: none;
		stroke: var(--series-1);
		stroke-width: 1.5;
		stroke-linejoin: round;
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
