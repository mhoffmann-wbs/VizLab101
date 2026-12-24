<!-- Every capture of the year, wing against mass: 4,499 dots. First you guess, from opaque dots, what
     share of the birds are in the small-bird band; then you lower the dots' opacity or count them in
     hexagons (matplotlib's hexbin) and see where the birds really are. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Hexagons from '#lib/viz/Hexagons.svelte';
	import Points from '#lib/viz/Points.svelte';
	import { VIRIDIS, sampleColormap } from '#lib/viz/palettes.ts';
	import { linear, mplAxis } from '#lib/viz/scales.ts';
	import {
		ERRORS,
		FIRST_GRID,
		FIRST_OPACITY,
		GRIDS,
		POINTS,
		SHARE,
		SMALL,
		THRUSHES,
		hexes,
		toSaturate
	} from './captures.ts';

	type Mark = 'dots' | 'hexagons';

	const S = {
		en: {
			mark: 'Mark',
			dots: 'Dots',
			hexagons: 'Hexagons',
			opacity: 'Opacity of each dot',
			grid: 'Hexagons across (gridsize)',
			guess: 'Small birds’ share of all captures',
			check: 'Check',
			question:
				'First a guess, from the chart as it is: what share of the captures are small birds, the band along the bottom (wing under 105 mm, under 40 g)?',
			truth: (p: string, s: string, t: string, k: string) =>
				`${p} %: ${s} small birds against ${t} thrushes, ${k} times as many. The thrush cloud spans about twice the area, so with opaque dots it gets about as much ink.`,
			dotsSay: (a: string, n: string, e: string) =>
				`Each dot is ${a} % ink. It takes ${n} dots on top of each other to reach 95 %: any spot with more looks just as dark. The ${e} typing errors, lone dots, are ${a} % ink each.`,
			hexSay: (h: string, top: string, th: string, ones: string) =>
				`${h} hexagons with birds in them. The densest holds ${top} small birds, the densest thrush hexagon ${th}. ${ones} hexagons hold a single bird; they keep the darkest colour, so the typing errors stay visible.`,
			legend: 'captures per hexagon',
			alt: (m: string) =>
				`Wing length (wing_mm) against body mass (mass_g) of all ${POINTS.length.toLocaleString('en-GB')} captures of 2026, as ${m}. Small birds: wing 45–102 mm, 5–32 g; thrushes: wing 108–153 mm, 53–125 g; five lone dots are typing errors.`
		},
		de: {
			mark: 'Marke',
			dots: 'Punkte',
			hexagons: 'Sechsecke',
			opacity: 'Deckkraft jedes Punkts',
			grid: 'Sechsecke in der Breite (gridsize)',
			guess: 'Anteil der Kleinvögel an allen Fängen',
			check: 'Prüfen',
			question:
				'Erst eine Schätzung, am Diagramm, wie es ist: Welcher Anteil der Fänge sind Kleinvögel, das Band am unteren Rand (Flügel unter 105 mm, unter 40 g)?',
			truth: (p: string, s: string, t: string, k: string) =>
				`${p} %: ${s} Kleinvögel gegen ${t} Drosseln, ${k}-mal so viele. Die Drosselwolke ist etwa doppelt so groß, also bekommt sie mit deckenden Punkten etwa so viel Farbe ab.`,
			dotsSay: (a: string, n: string, e: string) =>
				`Jeder Punkt hat ${a} % Deckkraft. Es braucht ${n} Punkte übereinander, um 95 % zu erreichen: Jede Stelle mit mehr wirkt genauso dunkel. Die ${e} Tippfehler, einzelne Punkte, haben je ${a} %.`,
			hexSay: (h: string, top: string, th: string, ones: string) =>
				`${h} Sechsecke mit Vögeln darin. Das dichteste enthält ${top} Kleinvögel, das dichteste Drosselsechseck ${th}. ${ones} Sechsecke enthalten einen einzigen Vogel; sie behalten die dunkelste Farbe, also bleiben die Tippfehler sichtbar.`,
			legend: 'Fänge pro Sechseck',
			alt: (m: string) =>
				`Flügellänge (wing_mm) gegen Körpermasse (mass_g) aller ${POINTS.length.toLocaleString('de-DE')} Fänge 2026, als ${m}. Kleinvögel: Flügel 45–102 mm, 5–32 g; Drosseln: Flügel 108–153 mm, 53–125 g; fünf einzelne Punkte sind Tippfehler.`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const locale = $derived(lang === 'de' ? 'de-DE' : 'en-GB');
	const fmt = $derived((v: number, digits = 0) =>
		v.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits })
	);

	let mark = $state<Mark>('dots');
	// The opacity slider runs on log10, so 0.02, 0.1 and 1 sit about equally far apart.
	let logOpacity = $state(Math.log10(FIRST_OPACITY));
	let grid = $state<number>(FIRST_GRID);
	let guess = $state(50);
	let checked = $state(false);

	const opacity = $derived(Math.round(10 ** logOpacity * 100) / 100);
	const binned = $derived(hexes(grid));
	const hexMax = $derived(Math.max(...binned.hexes.map((h) => h.count)));
	const thrushMax = $derived(
		Math.max(...binned.hexes.filter((h) => h.x >= 105).map((h) => h.count))
	);
	const ones = $derived(binned.hexes.filter((h) => h.count === 1).length);
	// matplotlib's linear colour scale: the fewest birds the darkest, the most the brightest.
	const fill = $derived((c: number) => sampleColormap(VIRIDIS, (c - 1) / (hexMax - 1)));

	// The axes as matplotlib's scatter draws them (data range + 5 % margins).
	const AX = mplAxis(POINTS.map((p) => p.x));
	const AY = mplAxis(POINTS.map((p) => p.y));
	const MARGIN = { top: 12, right: 16, bottom: 44, left: 52 };
</script>

<div class="lesson">
	<div class="controls">
		<SegmentedControl
			label={s.mark}
			options={[
				{ value: 'dots', label: s.dots },
				{ value: 'hexagons', label: s.hexagons }
			]}
			bind:value={mark}
		/>
		{#if mark === 'dots'}
			<Slider
				label={s.opacity}
				bind:value={logOpacity}
				min={-1.7}
				max={0}
				step={0.01}
				format={() => fmt(opacity, 2)}
			/>
		{:else}
			<Slider label={s.grid} bind:value={grid} min={GRIDS[0]} max={GRIDS[1]} step={5} />
		{/if}
	</div>

	<Chart height={340} margin={MARGIN} label={s.alt(s[mark].toLowerCase())}>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = linear(AX.domain, [0, w])}
			{@const y = linear(AY.domain, [h, 0])}
			<AxisY scale={y} innerWidth={w} tickValues={AY.ticks} label="mass_g" />
			<AxisX scale={x} innerHeight={h} tickValues={AX.ticks} label="wing_mm" />
			{#if mark === 'dots'}
				<Points data={POINTS} xScale={x} yScale={y} r={2.5} {opacity} />
			{:else}
				<Hexagons hexes={binned.hexes} polygon={binned.polygon} xScale={x} yScale={y} {fill} />
			{/if}
		{/snippet}
	</Chart>
	{#if mark === 'hexagons'}
		<div class="ramp-row" aria-hidden="true">
			<span>1</span>
			<span
				class="ramp"
				style:background="linear-gradient(to right, {[0, 0.25, 0.5, 0.75, 1]
					.map((t) => sampleColormap(VIRIDIS, t))
					.join(', ')})"
			></span>
			<span>{fmt(hexMax)}</span>
			<span class="legend-title">{s.legend}</span>
		</div>
	{/if}

	<div class="guess">
		<p>{s.question}</p>
		<div class="row">
			<Slider
				label={s.guess}
				bind:value={guess}
				min={0}
				max={100}
				step={5}
				format={(v) => `${fmt(v)} %`}
			/>
			<Button variant="primary" onclick={() => (checked = true)} disabled={checked}>
				{s.check}
			</Button>
		</div>
		<p aria-live="polite" class="feedback">
			{#if checked}
				{s.truth(
					fmt(SHARE * 100),
					fmt(SMALL.length),
					fmt(THRUSHES.length),
					fmt(SMALL.length / THRUSHES.length, 1)
				)}
			{/if}
		</p>
	</div>

	<p class="readout" aria-live="polite">
		{#if checked}
			{mark === 'dots'
				? s.dotsSay(fmt(opacity * 100), fmt(toSaturate(opacity)), fmt(ERRORS.length))
				: s.hexSay(fmt(binned.hexes.length), fmt(hexMax), fmt(thrushMax), fmt(ones))}
		{/if}
	</p>
</div>

<style>
	.lesson {
		margin: 1.25rem 0;
		padding: 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
	}
	.controls,
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: 0.75rem 1.25rem;
		margin-bottom: 0.75rem;
	}
	.controls :global(.slider),
	.row :global(.slider) {
		flex: 1 1 16rem;
	}
	.ramp-row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.85rem;
		color: var(--ink-2);
		margin: 0.25rem 0 0 52px;
	}
	.ramp {
		width: 140px;
		height: 10px;
		border-radius: 2px;
	}
	.guess {
		margin-top: 0.75rem;
		padding-top: 0.5rem;
		border-top: 1px solid var(--border);
	}
	.guess p {
		margin: 0.25rem 0 0.5rem;
	}
	.feedback,
	.readout {
		min-height: 1.5em;
		margin: 0.5rem 0 0;
	}
	.readout {
		font-weight: 600;
	}
</style>
