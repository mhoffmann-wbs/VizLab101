<!-- Mean mass of the robins per fat class, as bars or dots, with the y axis starting wherever you put
     it. First you guess, from bars cut at 16.5 g, how much heavier the fattest robins are; then you
     move the axis start and see how the bars' lengths drift from the masses while the dots don't. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import AxisBand from '#lib/viz/AxisBand.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Bars from '#lib/viz/Bars.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Points from '#lib/viz/Points.svelte';
	import { band, linear } from '#lib/viz/scales.ts';
	import { FIRST_START, MASS_RATIO, MAX_START, MEANS, lengthRatio } from './robins.ts';

	type Mark = 'bars' | 'dots';

	const S = {
		en: {
			mark: 'Mark',
			bars: 'Bars',
			dots: 'Dots',
			start: 'y axis starts at',
			guess: 'Fat 4 robins weigh … times as much as fat 0 robins',
			check: 'Check',
			question:
				'First a guess, from the chart as it is: how many times as much does a robin with fat score 4 weigh as one with fat score 0?',
			truth: (r: string, a: string, b: string, l: string) =>
				`${r} times as much (${a} g against ${b} g). The bars you looked at are ${l} times as long.`,
			barsSay: (l: string, start: string) =>
				`With the axis at ${start} g, the fat-4 bar is ${l} times as long as the fat-0 bar.`,
			dotsSay: (start: string) =>
				`With the axis at ${start} g the dots just move up or down together: you read where they sit on the axis, not how long anything is.`,
			massSays: (r: string, p: string) => `The masses: ${r} times as much (+${p} %).`,
			alt: (m: string, start: string) =>
				`Mean mass of robins (mass_g) by fat score 0 to 4, as ${m}; the y axis starts at ${start} g. Means: ${MEANS.map((d) => `fat ${d.fat} ${d.mass.toFixed(1)} g`).join(', ')}.`
		},
		de: {
			mark: 'Marke',
			bars: 'Balken',
			dots: 'Punkte',
			start: 'y-Achse beginnt bei',
			guess: 'Rotkehlchen mit Fett 4 wiegen …-mal so viel wie mit Fett 0',
			check: 'Prüfen',
			question:
				'Erst eine Schätzung, am Diagramm, wie es ist: Wie viel mal so viel wiegt ein Rotkehlchen mit Fettwert 4 wie eins mit Fettwert 0?',
			truth: (r: string, a: string, b: string, l: string) =>
				`${r}-mal so viel (${a} g gegen ${b} g). Die Balken, die du gesehen hast, sind ${l}-mal so lang.`,
			barsSay: (l: string, start: string) =>
				`Mit der Achse bei ${start} g ist der Balken für Fett 4 ${l}-mal so lang wie der für Fett 0.`,
			dotsSay: (start: string) =>
				`Mit der Achse bei ${start} g rücken die Punkte nur gemeinsam nach oben oder unten: Du liest ab, wo sie auf der Achse sitzen, nicht, wie lang etwas ist.`,
			massSays: (r: string, p: string) => `Die Massen: ${r}-mal so viel (+${p} %).`,
			alt: (m: string, start: string) =>
				`Mittlere Masse von Rotkehlchen (mass_g) nach Fettwert 0 bis 4, als ${m}; die y-Achse beginnt bei ${start} g. Mittelwerte: ${MEANS.map((d) => `Fett ${d.fat} ${d.mass.toFixed(1).replace('.', ',')} g`).join(', ')}.`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const fmt = $derived((v: number, digits = 1) =>
		v.toLocaleString(lang === 'de' ? 'de-DE' : 'en-GB', {
			minimumFractionDigits: digits,
			maximumFractionDigits: digits
		})
	);

	let mark = $state<Mark>('bars');
	let start = $state(FIRST_START);
	let guess = $state(3);
	let checked = $state(false);

	const first = MEANS[0];
	const last = MEANS.at(-1)!;
	const ratio = $derived(lengthRatio(start));
	const MARGIN = { top: 12, right: 16, bottom: 44, left: 52 };
	// The top of the axis stays put: a little above the heaviest mean.
	const TOP = 21;
</script>

<div class="lesson">
	<div class="controls">
		<SegmentedControl
			label={s.mark}
			options={[
				{ value: 'bars', label: s.bars },
				{ value: 'dots', label: s.dots }
			]}
			bind:value={mark}
		/>
		<Slider
			label={s.start}
			bind:value={start}
			min={0}
			max={MAX_START}
			step={0.5}
			format={(v) => `${fmt(v)} g`}
		/>
	</div>

	<Chart height={300} margin={MARGIN} label={s.alt(s[mark].toLowerCase(), fmt(start))}>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = band(
				MEANS.map((d) => d.fat),
				[0, w],
				{ padding: 0.3 }
			)}
			{@const y = linear([start, TOP], [h, 0])}
			<AxisY scale={y} innerWidth={w} ticks={6} label="mass_g" format={(v) => fmt(v, 0)} grid />
			<AxisBand scale={x} innerHeight={h} label="fat" />
			{#if mark === 'bars'}
				<Bars
					data={MEANS.map((d) => ({ key: d.fat, value: d.mass, base: start }))}
					band={x}
					scale={y}
				/>
			{:else}
				<Points data={MEANS.map((d) => ({ x: d.fat, y: d.mass }))} xScale={x} yScale={y} r={6} />
			{/if}
		{/snippet}
	</Chart>

	<div class="guess">
		<p>{s.question}</p>
		<div class="row">
			<Slider
				label={s.guess}
				bind:value={guess}
				min={1}
				max={8}
				step={0.1}
				format={(v) => `${fmt(v)}×`}
			/>
			<Button variant="primary" onclick={() => (checked = true)} disabled={checked}>
				{s.check}
			</Button>
		</div>
		<p aria-live="polite" class="feedback">
			{#if checked}
				{s.truth(
					fmt(MASS_RATIO, 2),
					fmt(last.mass),
					fmt(first.mass),
					fmt(lengthRatio(FIRST_START))
				)}
			{/if}
		</p>
	</div>

	<p class="readout" aria-live="polite">
		{#if checked}
			{mark === 'bars' ? s.barsSay(fmt(ratio), fmt(start)) : s.dotsSay(fmt(start))}
			{s.massSays(fmt(MASS_RATIO, 2), fmt((MASS_RATIO - 1) * 100, 0))}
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
