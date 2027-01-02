<!-- Subplots and layout, second example: two panels on one figure (captures per day over the daily
     wind), drawn to scale in points at figsize=(8, 6). The reader picks the height ratio, a shared
     or separate x axis and a colour bar on the lower panel; the Axes boxes are where constrained
     layout puts them (ratios.ts, measured in .venv). With sharex the upper panel loses its tick
     labels and gains their room. -->
<script lang="ts">
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import {
		DAYS,
		FIG,
		MONTH_TICKS,
		PER_DAY,
		RATIOS,
		STATES,
		WIND,
		key,
		sizeIn,
		type Toggle
	} from './ratios.ts';

	const S = {
		en: {
			ratio: 'height_ratios',
			ratios: (r: number) => `${r} : 1`,
			share: 'sharex',
			bar: 'Colour bar',
			on: 'on',
			off: 'off',
			code: 'The call',
			top: 'Upper Axes',
			bottom: 'Lower Axes',
			size: (w: string, h: string) => `${w} × ${h} in`,
			achieved: 'Heights of the Axes',
			achievedIs: (r: string, asked: number) => `${r} : 1 (asked for ${asked} : 1)`,
			ticks: 'x tick labels',
			ticksShared: 'lower panel only: the upper one is hidden',
			ticksOwn: 'on both panels',
			barWidth: 'Colour bar',
			barWidthIs: (w: string, h: string) =>
				`${w} pt wide, ${h} in long (aspect 20: a twentieth of its length)`,
			noBar: 'none: the Axes use the full width',
			titleTop: 'Captures per day',
			yTop: 'captures',
			yBottom: 'wind (kn)',
			sup: 'date, 2026',
			barLabel: 'temperature (°C)',
			alt: (ratio: number, shared: boolean, bar: boolean, a: string, b: string, t: string) =>
				`Sketch of a figure with two panels, captures per day above wind speed below, height_ratios ${ratio} to 1, ${
					shared ? 'shared x axis' : 'separate x axes'
				}, ${bar ? 'with a colour bar beside the lower panel' : 'without a colour bar'}. Upper Axes ${a}, lower Axes ${b}. x tick labels: ${t}.`
		},
		de: {
			ratio: 'height_ratios',
			ratios: (r: number) => `${r} : 1`,
			share: 'sharex',
			bar: 'Farbleiste',
			on: 'an',
			off: 'aus',
			code: 'Der Aufruf',
			top: 'Obere Axes',
			bottom: 'Untere Axes',
			size: (w: string, h: string) => `${w} × ${h} Zoll`,
			achieved: 'Höhen der Axes',
			achievedIs: (r: string, asked: number) => `${r} : 1 (verlangt: ${asked} : 1)`,
			ticks: 'x-Tick-Labels',
			ticksShared: 'nur am unteren Panel: das obere ist ausgeblendet',
			ticksOwn: 'an beiden Panels',
			barWidth: 'Farbleiste',
			barWidthIs: (w: string, h: string) =>
				`${w} pt breit, ${h} Zoll lang (aspect 20: ein Zwanzigstel ihrer Länge)`,
			noBar: 'keine: die Axes nutzen die volle Breite',
			titleTop: 'Captures per day',
			yTop: 'captures',
			yBottom: 'wind (kn)',
			sup: 'date, 2026',
			barLabel: 'temperature (°C)',
			alt: (ratio: number, shared: boolean, bar: boolean, a: string, b: string, t: string) =>
				`Skizze einer Figure mit zwei Panels, oben Fänge pro Tag, unten Windstärke, height_ratios ${ratio} zu 1, ${
					shared ? 'gemeinsame x-Achse' : 'getrennte x-Achsen'
				}, ${bar ? 'mit Farbleiste neben dem unteren Panel' : 'ohne Farbleiste'}. Obere Axes ${a}, untere Axes ${b}. x-Tick-Labels: ${t}.`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const n = (v: number, d = 1) => fmt(lang, v, d);

	let ratio = $state('3');
	let sharex = $state<Toggle>('on');
	let bar = $state<Toggle>('on');

	const shared = $derived(sharex === 'on');
	const hasBar = $derived(bar === 'on');
	const st = $derived(STATES[key(Number(ratio), shared, hasBar)]);
	const topIn = $derived(sizeIn(st.top));
	const bottomIn = $derived(sizeIn(st.bottom));
	const barIn = $derived(st.bar ? sizeIn(st.bar) : null);

	const call = $derived(
		`plt.subplots(2, 1, figsize=(8, 6), sharex=${shared ? 'True' : 'False'}, height_ratios=[${ratio}, 1], layout="constrained")`
	);

	// The sketch in points, origin bottom left as in matplotlib, with room for the labels around.
	const PAD = { left: 4, right: 4, top: 4, bottom: 4 };
	const SCALE = 1.2;
	const vw = PAD.left + FIG.W + PAD.right;
	const vh = PAD.top + FIG.H + PAD.bottom;
	const sx = (x: number) => PAD.left + x * FIG.W;
	const sy = (y: number) => PAD.top + FIG.H - y * FIG.H;
	const MAX_CAPTURES = Math.max(...PER_DAY);
	const MAX_WIND = Math.max(...WIND);

	const altText = $derived(
		s.alt(
			Number(ratio),
			shared,
			hasBar,
			s.size(n(topIn.w, 2), n(topIn.h, 2)),
			s.size(n(bottomIn.w, 2), n(bottomIn.h, 2)),
			shared ? s.ticksShared : s.ticksOwn
		)
	);
</script>

<div class="lesson">
	<div class="controls">
		<span class="ctl-label" aria-hidden="true">{s.ratio}</span>
		<SegmentedControl
			label={s.ratio}
			options={RATIOS.map((r) => ({ value: String(r), label: s.ratios(r) }))}
			bind:value={ratio}
		/>
		<span class="ctl-label" aria-hidden="true">{s.share}</span>
		<SegmentedControl
			label={s.share}
			options={[
				{ value: 'on', label: s.on },
				{ value: 'off', label: s.off }
			]}
			bind:value={sharex}
		/>
		<span class="ctl-label" aria-hidden="true">{s.bar}</span>
		<SegmentedControl
			label={s.bar}
			options={[
				{ value: 'on', label: s.on },
				{ value: 'off', label: s.off }
			]}
			bind:value={bar}
		/>
	</div>

	<p class="call">
		<span class="muted">{s.code}</span>
		<code>{call}</code>
	</p>

	<div class="sketch">
		<svg viewBox="0 0 {vw} {vh}" style:width="{vw * SCALE}px" role="img" aria-label={altText}>
			<defs>
				<linearGradient id="sl-cbar" x1="0" y1="1" x2="0" y2="0">
					<stop offset="0" class="cold" />
					<stop offset="1" class="warm" />
				</linearGradient>
			</defs>
			<rect class="figure" x={sx(0)} y={sy(1)} width={FIG.W} height={FIG.H} />

			{#each [{ b: st.top, id: 'top' }, { b: st.bottom, id: 'bottom' }] as p (p.id)}
				{@const [x0, y0, x1, y1] = p.b}
				{@const w = (x1 - x0) * FIG.W}
				{@const h = (y1 - y0) * FIG.H}
				<rect class="axes" x={sx(x0)} y={sy(y1)} width={w} height={h} />
				<g class="marks">
					{#if p.id === 'top'}
						{#each PER_DAY as c, i (i)}
							<rect
								class="bar"
								x={sx(x0) + (i / DAYS) * w}
								y={sy(y0) - (c / (MAX_CAPTURES * 1.05)) * h}
								width={Math.max(0.5, w / DAYS)}
								height={(c / (MAX_CAPTURES * 1.05)) * h}
							/>
						{/each}
					{:else}
						{#each WIND as k, i (i)}
							<circle
								class="dot"
								cx={sx(x0) + ((i + 0.5) / DAYS) * w}
								cy={sy(y0) - (k / (MAX_WIND * 1.1)) * h}
								r="1.6"
							/>
						{/each}
					{/if}
				</g>
				<text
					class="label"
					transform="translate({sx(x0) - 26} {sy(y0) - h / 2}) rotate(-90)"
					text-anchor="middle"
				>
					{p.id === 'top' ? s.yTop : s.yBottom}
				</text>
				{#if p.id === 'top'}
					<text class="title" x={sx(x0) + w / 2} y={sy(y1) - 5} text-anchor="middle">
						{s.titleTop}
					</text>
				{/if}
				{#if p.id === 'bottom' || !shared}
					{#each MONTH_TICKS as t (t.label)}
						<text
							class="tick"
							x={sx(x0) + ((t.day + 0.5) / DAYS) * w}
							y={sy(y0) + 12}
							text-anchor="middle"
						>
							{t.label}
						</text>
					{/each}
				{/if}
			{/each}

			{#if st.bar}
				{@const [bx0, by0, bx1, by1] = st.bar}
				<rect
					class="cbar"
					x={sx(bx0)}
					y={sy(by1)}
					width={Math.max(1, (bx1 - bx0) * FIG.W)}
					height={(by1 - by0) * FIG.H}
				/>
				<text
					class="label"
					transform="translate({sx(bx1) + 12} {sy((by0 + by1) / 2)}) rotate(-90)"
					text-anchor="middle"
				>
					{s.barLabel}
				</text>
			{/if}

			<text class="label" x={sx(0.5)} y={sy(0.01)} text-anchor="middle">{s.sup}</text>
		</svg>
	</div>

	<dl class="facts" aria-live="polite">
		<dt>{s.top}</dt>
		<dd>{s.size(n(topIn.w, 2), n(topIn.h, 2))}</dd>
		<dt>{s.bottom}</dt>
		<dd>{s.size(n(bottomIn.w, 2), n(bottomIn.h, 2))}</dd>
		<dt>{s.achieved}</dt>
		<dd>{s.achievedIs(n(topIn.h / bottomIn.h, 2), Number(ratio))}</dd>
		<dt>{s.ticks}</dt>
		<dd>{shared ? s.ticksShared : s.ticksOwn}</dd>
		<dt>{s.barWidth}</dt>
		<dd>
			{#if barIn}
				{s.barWidthIs(n((barIn.h * 72) / 20, 1), n(barIn.h, 2))}
			{:else}
				{s.noBar}
			{/if}
		</dd>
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
	.axes {
		fill: var(--surface);
		stroke: var(--ink);
		stroke-width: 0.8;
	}
	.bar {
		fill: var(--series-1);
	}
	.dot {
		fill: var(--series-2);
	}
	.cold {
		stop-color: var(--surface);
	}
	.warm {
		stop-color: var(--series-2);
	}
	.cbar {
		fill: url(#sl-cbar);
		stroke: var(--ink);
		stroke-width: 0.6;
	}
	.title {
		font-size: 12px;
		fill: var(--ink);
	}
	.label {
		font-size: 10px;
		fill: var(--ink);
	}
	.tick {
		font-size: 8px;
		fill: var(--muted);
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
</style>
