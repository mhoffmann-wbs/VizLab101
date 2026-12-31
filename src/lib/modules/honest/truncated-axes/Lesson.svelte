<!-- The mean temperature per month on Skerryholm as a line, an area or bars, in °C, °F or K, on an
     axis from zero or one that fits the data. First you answer from the bars in °C whether July is
     twice as warm as April; then you switch unit, mark and axis and watch which pictures change. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import Area from '#lib/viz/Area.svelte';
	import AxisBand from '#lib/viz/AxisBand.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Bars from '#lib/viz/Bars.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Line from '#lib/viz/Line.svelte';
	import Points from '#lib/viz/Points.svelte';
	import { band, linear } from '#lib/viz/scales.ts';
	import {
		APR,
		JUL,
		MEANS_C,
		MONTH_LABEL,
		UNIT_LABEL,
		axisFor,
		difference,
		heightRatio,
		lineSpan,
		means,
		type AxisMode,
		type Mark,
		type Unit
	} from './temps.ts';

	type Answer = 'two' | 'f' | 'neither';

	const S = {
		en: {
			mark: 'Mark',
			marks: { line: 'Line', area: 'Area', bars: 'Bars' },
			unit: 'Unit',
			axis: 'y axis',
			axes: { zero: 'from zero', fit: 'fits the data' },
			question: (apr: string, jul: string) =>
				`April averages ${apr} °C on Skerryholm, July ${jul} °C, and July’s bar is twice as tall. Is July twice as warm as April?`,
			answer: 'Your answer',
			answers: { two: 'Yes, 2×', f: 'No, 1.3×', neither: 'The question has no answer' },
			check: 'Check',
			truth: (c: string, f: string, k: string, d: string, df: string) =>
				`“Times as warm” has no answer: the ratio is ${c} in °C, ${f} in °F and ${k} in K. A ratio needs a zero that means none, and 0 °C is only where water freezes. What every unit agrees on is the difference: July is ${d} degrees warmer than April (${df} °F).`,
			heights: (what: string, r: string, u: string) =>
				`July’s ${what} is ${r} times as tall as April’s: its height is measured from 0 ${u}.`,
			notNone: (u: string) => `And 0 ${u} is not “no temperature”, so that height means nothing.`,
			kelvin: (bars: boolean) =>
				`0 K is no temperature at all, so here the ratio is real, and it says nothing about the weather: ${bars ? 'twelve bars of almost the same height' : 'an area of almost the same height all year'}.`,
			fitHeights: (what: string, r: string, b: string, u: string) =>
				`July’s ${what} is ${r} times as tall as April’s, in every unit: its height is measured from ${b} ${u}, where matplotlib’s margin happened to put the bottom of the axis.`,
			what: { area: 'area', bars: 'bar' },
			lineFit: (lo: string, hi: string, u: string, d: string) =>
				`The line looks the same in every unit: from ${lo} ${u} in February to ${hi} ${u} in July. Only the tick labels change. July is ${d} ${u} warmer than April.`,
			lineZero: (p: string, u: string) =>
				`From 0 ${u} the line fills only ${p} % of the frame’s height. Nothing on a line is measured from the bottom, so the zero adds only empty space.`,
			alt: (m: string, u: string, a: string, lo: string, hi: string, v: string[]) =>
				`Mean temperature per month on Skerryholm in 2026, as ${m}, in ${u}, y axis ${a} (${lo} to ${hi}). Means: ${MONTH_LABEL.en.map((n, i) => `${n} ${v[i]}`).join(', ')}.`,
			month: 'month',
			temperature: 'temperature'
		},
		de: {
			mark: 'Marke',
			marks: { line: 'Linie', area: 'Fläche', bars: 'Balken' },
			unit: 'Einheit',
			axis: 'y-Achse',
			axes: { zero: 'ab null', fit: 'passend zu den Daten' },
			question: (apr: string, jul: string) =>
				`Im April misst Skerryholm im Mittel ${apr} °C, im Juli ${jul} °C, und der Juli-Balken ist doppelt so hoch. Ist der Juli doppelt so warm wie der April?`,
			answer: 'Deine Antwort',
			answers: { two: 'Ja, 2×', f: 'Nein, 1,3×', neither: 'Die Frage hat keine Antwort' },
			check: 'Prüfen',
			truth: (c: string, f: string, k: string, d: string, df: string) =>
				`„Wie viel mal so warm“ hat keine Antwort: Das Verhältnis ist ${c} in °C, ${f} in °F und ${k} in K. Ein Verhältnis braucht eine Null, die „nichts“ bedeutet, und bei 0 °C gefriert nur Wasser. Einig sind sich alle Einheiten beim Unterschied: Der Juli ist ${d} Grad wärmer als der April (${df} °F).`,
			heights: (what: string, r: string, u: string) =>
				`Im Juli ist ${what} ${r}-mal so hoch wie im April: Die Höhe wird ab 0 ${u} gemessen.`,
			notNone: (u: string) =>
				`Und 0 ${u} heißt nicht „keine Temperatur“, also bedeutet diese Höhe nichts.`,
			kelvin: (bars: boolean) =>
				`0 K ist gar keine Temperatur, hier ist das Verhältnis also echt, und es sagt nichts über das Wetter: ${bars ? 'zwölf fast gleich hohe Balken' : 'eine das ganze Jahr fast gleich hohe Fläche'}.`,
			fitHeights: (what: string, r: string, b: string, u: string) =>
				`Im Juli ist ${what} ${r}-mal so hoch wie im April, in jeder Einheit: Die Höhe wird ab ${b} ${u} gemessen, wo matplotlibs Rand den Fuß der Achse zufällig hingesetzt hat.`,
			what: { area: 'die Fläche', bars: 'der Balken' },
			lineFit: (lo: string, hi: string, u: string, d: string) =>
				`Die Linie sieht in jeder Einheit gleich aus: von ${lo} ${u} im Februar bis ${hi} ${u} im Juli. Nur die Beschriftung der Achse ändert sich. Der Juli ist ${d} ${u} wärmer als der April.`,
			lineZero: (p: string, u: string) =>
				`Ab 0 ${u} füllt die Linie nur ${p} % der Höhe. An einer Linie wird nichts vom Fuß der Achse aus gemessen, die Null bringt also nur leeren Raum.`,
			alt: (m: string, u: string, a: string, lo: string, hi: string, v: string[]) =>
				`Mittlere Temperatur pro Monat auf Skerryholm 2026, als ${m}, in ${u}, y-Achse ${a} (${lo} bis ${hi}). Mittelwerte: ${MONTH_LABEL.de.map((n, i) => `${n} ${v[i]}`).join(', ')}.`,
			month: 'Monat',
			temperature: 'Temperatur'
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
	let unit = $state<Unit>('C');
	let axisMode = $state<AxisMode>('zero');
	let answer = $state<Answer>('two');
	let checked = $state(false);

	const values = $derived(means(unit));
	const axis = $derived(axisFor(unit, axisMode));
	const u = $derived(UNIT_LABEL[unit]);
	const span = $derived(lineSpan(unit, axisMode));

	const readout = $derived.by(() => {
		if (mark === 'line') {
			return axisMode === 'fit'
				? s.lineFit(fmt(Math.min(...values)), fmt(Math.max(...values)), u, fmt(difference(unit)))
				: s.lineZero(fmt((span[1] - span[0]) * 100, 0), u);
		}
		const what = s.what[mark];
		const r = fmt(heightRatio(unit, axisMode), 2);
		if (axisMode === 'fit') return s.fitHeights(what, r, fmt(axis.domain[0], 2), u);
		return `${s.heights(what, r, u)} ${unit === 'K' ? s.kelvin(mark === 'bars') : s.notNone(u)}`;
	});

	const MARGIN = { top: 12, right: 16, bottom: 44, left: 56 };
</script>

<div class="lesson">
	<div class="guess">
		<p>{s.question(fmt(MEANS_C[APR]), fmt(MEANS_C[JUL]))}</p>
		<div class="row">
			<SegmentedControl
				label={s.answer}
				options={[
					{ value: 'two', label: s.answers.two },
					{ value: 'f', label: s.answers.f },
					{ value: 'neither', label: s.answers.neither }
				]}
				bind:value={answer}
				disabled={checked}
			/>
			<Button variant="primary" onclick={() => (checked = true)} disabled={checked}>
				{s.check}
			</Button>
		</div>
		<p aria-live="polite" class="feedback">
			{#if checked}
				{s.truth(
					fmt(heightRatio('C', 'zero'), 2),
					fmt(heightRatio('F', 'zero'), 2),
					fmt(heightRatio('K', 'zero'), 2),
					fmt(difference('C')),
					fmt(difference('F'))
				)}
			{/if}
		</p>
	</div>

	<div class="controls">
		<SegmentedControl
			label={s.mark}
			options={[
				{ value: 'line', label: s.marks.line },
				{ value: 'area', label: s.marks.area },
				{ value: 'bars', label: s.marks.bars }
			]}
			bind:value={mark}
		/>
		<SegmentedControl
			label={s.unit}
			options={[
				{ value: 'C', label: '°C' },
				{ value: 'F', label: '°F' },
				{ value: 'K', label: 'K' }
			]}
			bind:value={unit}
		/>
		<SegmentedControl
			label={s.axis}
			options={[
				{ value: 'zero', label: s.axes.zero },
				{ value: 'fit', label: s.axes.fit }
			]}
			bind:value={axisMode}
		/>
	</div>

	<Chart
		height={300}
		margin={MARGIN}
		label={s.alt(
			s.marks[mark].toLowerCase(),
			u,
			s.axes[axisMode],
			fmt(axis.domain[0], 1),
			fmt(axis.domain[1], 1),
			values.map((v) => fmt(v))
		)}
	>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const names = MONTH_LABEL[lang]}
			{@const x = band(names, [0, w], { padding: 0.2 })}
			{@const centre = linear(
				[0, 11],
				[x(names[0])! + x.bandwidth() / 2, x(names[11])! + x.bandwidth() / 2]
			)}
			{@const y = linear(axis.domain, [h, 0])}
			<AxisY
				scale={y}
				innerWidth={w}
				tickValues={axis.ticks}
				label={`${s.temperature} (${u})`}
				format={(v) => fmt(v, 0)}
				grid
			/>
			<AxisBand scale={x} innerHeight={h} label={s.month} />
			{#if mark === 'bars'}
				<Bars
					data={values.map((v, i) => ({ key: names[i], value: v, base: axis.domain[0] }))}
					band={x}
					scale={y}
				/>
			{:else}
				{#if mark === 'area'}
					<Area
						data={values.map((v, i) => ({ x: i, y0: axis.domain[0], y1: v }))}
						xScale={centre}
						yScale={y}
						opacity={0.45}
					/>
				{/if}
				<Line points={values.map((v, i) => ({ x: i, y: v }))} xScale={centre} yScale={y} />
				{#if mark === 'line'}
					<Points
						data={values.map((v, i) => ({ x: names[i], y: v }))}
						xScale={x}
						yScale={y}
						r={4}
					/>
				{/if}
			{/if}
		{/snippet}
	</Chart>

	<p class="readout" aria-live="polite">{readout}</p>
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
	.guess {
		margin-bottom: 0.75rem;
		padding-bottom: 0.5rem;
		border-bottom: 1px solid var(--border);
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
