<!-- The 29-day mean of captures (or the daily counts) in a frame whose shape you set: from twice as high
     as wide to eight times as wide as high. First you judge, in the tall frame, whether autumn passage
     builds up or ends faster; then you bank the line to 45° and watch the two stretches' angles. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Line from '#lib/viz/Line.svelte';
	import { linear } from '#lib/viz/scales.ts';
	import { MONTH_STARTS, monthLabel } from '#lib/modules/choosing/change-over-time/days.ts';
	import {
		BANKED,
		BANKED_DAILY,
		DAILY,
		FALL,
		FIRST_ASPECT,
		MAX_ASPECT,
		MEAN,
		MIN_ASPECT,
		RISE,
		STEEPER,
		angle,
		medianAngle,
		type Pt
	} from './banking.ts';

	type Series = 'mean' | 'daily';
	type Guess = 'rise' | 'fall' | 'same';

	const S = {
		en: {
			series: 'Line',
			mean: '29-day mean',
			daily: 'Per day',
			aspect: 'Frame (width : height)',
			bank: 'Bank to 45°',
			question:
				'Autumn passage builds up from late June to early October, then ends by November. In the chart as it is: which goes faster?',
			guesses: { rise: 'The build-up', fall: 'The end', same: 'About the same' },
			right: 'Right.',
			wrong: 'Not quite.',
			truth: (r: string, f: string, k: string, a: string, b: string) =>
				`The end is faster: it loses ${f} birds a day per day, the build-up gains ${r}, so the end is ${k} times as steep. In the tall frame you started with (1 : 2) the two stand at ${a}° and ${b}°, only a few degrees apart: here every change looks steep. Press “Bank to 45°”.`,
			yLabel: 'captures per day',
			rise: 'build-up',
			fall: 'end',
			frame: (a: string, m: string) =>
				`Frame ${a} : 1. Median angle of the line’s segments: ${m}°.`,
			stretches: (a: string, b: string, d: string) => `Build-up ${a}°, end ${b}°: ${d}° apart.`,
			alt: (what: string, a: string) =>
				`Captures per day at Skerryholm (${what}), 15 March to 15 November, in a frame ${a} times as wide as high. Spring passage peaks in late April and early May, autumn passage builds up from late June to early October and ends within a month.`
		},
		de: {
			series: 'Linie',
			mean: '29-Tage-Mittel',
			daily: 'Pro Tag',
			aspect: 'Rahmen (Breite : Höhe)',
			bank: 'Auf 45° neigen',
			question:
				'Der Herbstzug baut sich von Ende Juni bis Anfang Oktober auf und endet bis November. Im Diagramm, wie es ist: Was geht schneller?',
			guesses: { rise: 'Der Aufbau', fall: 'Das Ende', same: 'Etwa gleich' },
			right: 'Richtig.',
			wrong: 'Nicht ganz.',
			truth: (r: string, f: string, k: string, a: string, b: string) =>
				`Das Ende ist schneller: Es verliert ${f} Vögel pro Tag und Tag, der Aufbau gewinnt ${r}, also ist das Ende ${k}-mal so steil. Im hohen Rahmen vom Anfang (1 : 2) stehen beide bei ${a}° und ${b}°, nur wenige Grad auseinander: Hier wirkt jede Veränderung steil. Drück „Auf 45° neigen“.`,
			yLabel: 'Fänge pro Tag',
			rise: 'Aufbau',
			fall: 'Ende',
			frame: (a: string, m: string) =>
				`Rahmen ${a} : 1. Mittlerer Winkel (Median) der Liniensegmente: ${m}°.`,
			stretches: (a: string, b: string, d: string) =>
				`Aufbau ${a}°, Ende ${b}°: ${d}° Unterschied.`,
			alt: (what: string, a: string) =>
				`Fänge pro Tag auf Skerryholm (${what}), 15. März bis 15. November, in einem Rahmen, der ${a}-mal so breit wie hoch ist. Der Frühjahrszug hat seinen Gipfel Ende April und Anfang Mai, der Herbstzug baut sich von Ende Juni bis Anfang Oktober auf und endet innerhalb eines Monats.`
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

	let series = $state<Series>('mean');
	// The slider runs on log2 of the aspect ratio, so 1 : 2 and 2 : 1 sit equally far from 1 : 1.
	let log = $state(Math.log2(FIRST_ASPECT));
	let guess = $state<Guess>();
	let avail = $state(0);

	const aspect = $derived(2 ** log);
	const pts = $derived<Pt[]>(series === 'mean' ? MEAN : DAILY);
	const median = $derived(medianAngle(pts, aspect));
	const riseAngle = $derived(angle(RISE.slope, aspect));
	const fallAngle = $derived(angle(FALL.slope, aspect));

	const MARGIN = { top: 12, right: 16, bottom: 40, left: 48 };
	const MAX_H = 320;
	// The frame: as wide as the column allows, at most MAX_H high, in the chosen shape.
	const innerW = $derived(
		Math.max(40, Math.min(avail - MARGIN.left - MARGIN.right, MAX_H * aspect))
	);
	const innerH = $derived(innerW / aspect);

	/** A domain with 5 % margins at both ends, as matplotlib draws it (equal margins keep the slopes). */
	const padded = (lo: number, hi: number): [number, number] => {
		const m = (hi - lo) * 0.05;
		return [lo - m, hi + m];
	};
	const xDomain = $derived(padded(pts[0].x, pts.at(-1)!.x));
	const yDomain = $derived(
		padded(Math.min(...pts.map((p) => p.y)), Math.max(...pts.map((p) => p.y)))
	);
	const months = $derived(
		MONTH_STARTS.filter((i) => i >= xDomain[0] && i <= xDomain[1]).filter(
			(_, k) => innerW >= 320 || k % 2 === 0
		)
	);
	const chords = $derived([
		{ st: RISE, label: s.rise, a: riseAngle },
		{ st: FALL, label: s.fall, a: fallAngle }
	]);
</script>

<div class="lesson">
	<div class="controls">
		<SegmentedControl
			label={s.series}
			options={[
				{ value: 'mean', label: s.mean },
				{ value: 'daily', label: s.daily }
			]}
			bind:value={series}
		/>
		<Slider
			label={s.aspect}
			bind:value={log}
			min={Math.log2(MIN_ASPECT)}
			max={Math.log2(MAX_ASPECT)}
			step={0.01}
			format={(v) => `${fmt(2 ** v, 2)} : 1`}
		/>
		<Button onclick={() => (log = Math.log2(series === 'mean' ? BANKED : BANKED_DAILY))}>
			{s.bank}
		</Button>
	</div>

	<div class="stage" bind:clientWidth={avail}>
		<div class="frame" style:width="{innerW + MARGIN.left + MARGIN.right}px">
			<Chart
				height={innerH + MARGIN.top + MARGIN.bottom}
				margin={MARGIN}
				label={s.alt(s[series], fmt(aspect, 2))}
			>
				{#snippet children({ innerWidth: w, innerHeight: h })}
					{@const x = linear(xDomain, [0, w])}
					{@const y = linear(yDomain, [h, 0])}
					<AxisY
						scale={y}
						innerWidth={w}
						ticks={h < 120 ? 2 : 5}
						format={(v) => fmt(v, 0)}
						label={h >= 110 ? s.yLabel : undefined}
					/>
					<AxisX
						scale={x}
						innerHeight={h}
						tickValues={months}
						format={(i) => monthLabel(i, lang)}
					/>
					<Line points={pts} xScale={x} yScale={y} width={series === 'daily' ? 1.25 : 2} />
					{#if guess && series === 'mean'}
						{#each chords as c (c.st.key)}
							<line
								class="chord"
								x1={x(c.st.from.x)}
								y1={y(c.st.from.y)}
								x2={x(c.st.to.x)}
								y2={y(c.st.to.y)}
							/>
							<text
								class="chord-label"
								x={x((c.st.from.x + c.st.to.x) / 2) + (c.st.key === 'rise' ? -6 : 6)}
								y={y((c.st.from.y + c.st.to.y) / 2)}
								text-anchor={c.st.key === 'rise' ? 'end' : 'start'}
							>
								{c.label}
								{fmt(c.a, 0)}°
							</text>
						{/each}
					{/if}
				{/snippet}
			</Chart>
		</div>
	</div>

	<div class="guess">
		<p>{s.question}</p>
		<div class="row" role="group" aria-label={s.question}>
			{#each ['rise', 'fall', 'same'] as const as g (g)}
				<Button
					variant={guess === g ? 'primary' : 'secondary'}
					aria-pressed={guess === g}
					disabled={!!guess}
					onclick={() => (guess = g)}
				>
					{s.guesses[g]}
				</Button>
			{/each}
		</div>
		<p aria-live="polite" class="feedback">
			{#if guess}
				{guess === 'fall' ? s.right : s.wrong}
				{s.truth(
					fmt(RISE.rate, 2),
					fmt(-FALL.rate, 2),
					fmt(STEEPER),
					fmt(angle(RISE.slope, FIRST_ASPECT), 0),
					fmt(angle(FALL.slope, FIRST_ASPECT), 0)
				)}
			{/if}
		</p>
	</div>

	<p class="readout" aria-live="polite">
		{s.frame(fmt(aspect, 2), fmt(median, 0))}
		{#if guess && series === 'mean'}
			{s.stretches(fmt(riseAngle, 0), fmt(fallAngle, 0), fmt(fallAngle - riseAngle, 0))}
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
	.controls :global(.slider) {
		flex: 1 1 16rem;
	}
	.stage {
		display: flex;
		justify-content: center;
		min-height: 120px;
	}
	.frame {
		max-width: 100%;
	}
	.chord {
		stroke: var(--series-2);
		stroke-width: 2;
		stroke-dasharray: 6 4;
	}
	.chord-label {
		font-size: 12px;
		font-weight: 600;
		fill: var(--ink);
		paint-order: stroke;
		stroke: var(--surface);
		stroke-width: 3px;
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
