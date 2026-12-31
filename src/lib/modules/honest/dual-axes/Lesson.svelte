<!-- Captures per month and mean temperature per month on Skerryholm, March to November. On twin axes
     you pick the month where the two lines should meet and the right axis moves to make it so; the
     crossings are ringed and listed. Two panels on a shared x axis show the same lines with nothing
     to cross. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisBand from '#lib/viz/AxisBand.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Line from '#lib/viz/Line.svelte';
	import Points from '#lib/viz/Points.svelte';
	import { band, linear } from '#lib/viz/scales.ts';
	import { mplTicks } from '#lib/viz/ticks.ts';
	import {
		CAPTURES,
		LEFT,
		MONTHS,
		MONTH_LABEL,
		R,
		RIGHT_DEFAULT,
		TEMPS,
		crossingPoint,
		crossings,
		rightAxis,
		type Crossing,
		type Meet
	} from './twin.ts';

	type View = 'twin' | 'panels';

	const S = {
		en: {
			view: 'View',
			views: { twin: 'Twin y axes', panels: 'Two panels' },
			meet: 'Where the lines meet',
			auto: 'matplotlib’s choice',
			captures: 'captures',
			temperature: 'temperature (°C)',
			left: 'left axis',
			right: 'right axis',
			month: 'month',
			list: (items: string[]) =>
				items.length < 2
					? items.join('')
					: `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`,
			between: (a: string, b: string) => `between ${a} and ${b}`,
			in: (m: string) => `in ${m}`,
			auto_: (lo: string, hi: string, where: string) =>
				`matplotlib fits each axis to its own line, so temperature runs from ${lo} to ${hi} °C on the right. The lines cross ${where}. Nothing happens to the birds or the weather there: that is where two independent axes happen to put them.`,
			moved: (m: string, lo: string, hi: string) =>
				`To meet in ${m}, the right axis runs from ${lo} to ${hi} °C.`,
			also: (where: string) => `The lines also cross ${where}.`,
			only: 'They cross nowhere else.',
			plausible:
				'Nothing on the chart gives the choice away: every tick label is a temperature Skerryholm could have.',
			absurd: (v: string) =>
				`Here the trick shows: the axis has to reach ${v} °C to put the temperature line there.`,
			same: 'The data haven’t changed, only the right axis.',
			panels: (c: string, t: string, r: string) =>
				`One x axis, two y axes, one per panel and each labelled. Nothing can cross, so no crossing can mislead. Compare the shapes: captures peak in October (${c}), temperature in July (${t} °C). Over the nine months r = ${r}: the temperature tells you little about the catch.`,
			altTwin: (lo: string, hi: string, where: string) =>
				`Line chart with two y axes, March to November: captures per month on the left axis (29 to 1,459), mean temperature on the right axis (${lo} to ${hi} °C, dashed line). The lines cross ${where}. Captures: ${values(CAPTURES, 0)}. Temperature: ${values(TEMPS, 1)}.`,
			altPanels: () =>
				`Two line charts stacked on one x axis, March to November. Top: captures per month, ${values(CAPTURES, 0)}. Bottom: mean temperature, ${values(TEMPS, 1)} °C.`
		},
		de: {
			view: 'Ansicht',
			views: { twin: 'Zwei y-Achsen', panels: 'Zwei Felder' },
			meet: 'Wo sich die Linien treffen',
			auto: 'Wahl von matplotlib',
			captures: 'Fänge',
			temperature: 'Temperatur (°C)',
			left: 'linke Achse',
			right: 'rechte Achse',
			month: 'Monat',
			list: (items: string[]) =>
				items.length < 2
					? items.join('')
					: `${items.slice(0, -1).join(', ')} und ${items[items.length - 1]}`,
			between: (a: string, b: string) => `zwischen ${a} und ${b}`,
			in: (m: string) => `im ${m}`,
			auto_: (lo: string, hi: string, where: string) =>
				`matplotlib passt jede Achse an ihre eigene Linie an, die Temperatur reicht rechts also von ${lo} bis ${hi} °C. Die Linien kreuzen sich ${where}. Mit den Vögeln oder dem Wetter passiert dort nichts: Dort setzen zwei unabhängige Achsen sie zufällig hin.`,
			moved: (m: string, lo: string, hi: string) =>
				`Damit sie sich im ${m} treffen, reicht die rechte Achse von ${lo} bis ${hi} °C.`,
			also: (where: string) => `Außerdem kreuzen sich die Linien ${where}.`,
			only: 'Sonst kreuzen sie sich nirgends.',
			plausible:
				'Nichts im Diagramm verrät die Wahl: Jede Beschriftung der Achse ist eine Temperatur, die Skerryholm haben könnte.',
			absurd: (v: string) =>
				`Hier fällt der Trick auf: Die Achse muss bis ${v} °C reichen, um die Temperaturlinie dorthin zu setzen.`,
			same: 'Die Daten haben sich nicht geändert, nur die rechte Achse.',
			panels: (c: string, t: string, r: string) =>
				`Eine x-Achse, zwei y-Achsen, eine pro Feld und jede beschriftet. Nichts kann sich kreuzen, also kann auch keine Kreuzung täuschen. Vergleich die Formen: Die Fänge erreichen ihren Gipfel im Oktober (${c}), die Temperatur im Juli (${t} °C). Über die neun Monate ist r = ${r}: Die Temperatur sagt wenig über den Fang.`,
			altTwin: (lo: string, hi: string, where: string) =>
				`Liniendiagramm mit zwei y-Achsen, März bis November: Fänge pro Monat an der linken Achse (29 bis 1.459), mittlere Temperatur an der rechten Achse (${lo} bis ${hi} °C, gestrichelte Linie). Die Linien kreuzen sich ${where}. Fänge: ${values(CAPTURES, 0)}. Temperatur: ${values(TEMPS, 1)}.`,
			altPanels: () =>
				`Zwei Liniendiagramme übereinander auf einer x-Achse, März bis November. Oben: Fänge pro Monat, ${values(CAPTURES, 0)}. Unten: mittlere Temperatur, ${values(TEMPS, 1)} °C.`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const names = $derived(MONTH_LABEL[lang]);
	/** Month names in the readout's sentences. */
	const FULL = {
		en: ['March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November'],
		de: ['März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November']
	};
	const full = $derived(FULL[lang]);
	const fmt = (v: number, digits = 1) =>
		v
			.toLocaleString(currentLang() === 'de' ? 'de-DE' : 'en-GB', {
				minimumFractionDigits: digits,
				maximumFractionDigits: digits
			})
			.replace('-', '−');
	function values(v: number[], digits: number) {
		return v.map((n, i) => `${MONTH_LABEL[currentLang()][i]} ${fmt(n, digits)}`).join(', ');
	}

	let view = $state<View>('twin');
	let meet = $state<Meet>('default');

	const right = $derived(rightAxis(meet));
	const crossed = $derived(crossings(right.domain));
	const where = (cs: Crossing[]) =>
		s.list(
			cs.map((c) =>
				'at' in c ? s.in(full[c.at]) : s.between(full[c.between[0]], full[c.between[1]])
			)
		);

	const readout = $derived.by(() => {
		if (view === 'panels')
			return s.panels(fmt(Math.max(...CAPTURES), 0), fmt(Math.max(...TEMPS)), fmt(R, 2));
		const [lo, hi] = right.domain;
		if (meet === 'default') return s.auto_(fmt(lo), fmt(hi), where(crossed));
		const k = MONTHS.indexOf(meet);
		const others = crossed.filter((c) => !('at' in c && c.at === k));
		const far = hi > 40 ? hi : lo < -30 ? lo : null;
		return [
			s.moved(full[k], fmt(lo), fmt(hi)),
			others.length ? s.also(where(others)) : s.only,
			far === null ? s.plausible : s.absurd(fmt(far, 0)),
			s.same
		].join(' ');
	});

	const MARGIN = { top: 12, right: 60, bottom: 44, left: 60 };
	const GAP = 28;
	const PANEL_TICKS = {
		captures: mplTicks(...LEFT.domain, { nbins: 5 }),
		temps: mplTicks(...RIGHT_DEFAULT.domain, { nbins: 5 })
	};
	const tickFmt = (digits: number) => (v: number) => fmt(v, digits);
	/** One decimal on an axis when any of its ticks needs it (7.5, 12.5). */
	const digits = (ticks: number[]) => (ticks.some((t) => !Number.isInteger(t)) ? 1 : 0);
	const rightDigits = $derived(digits(right.ticks));
</script>

<div class="lesson">
	<div class="controls">
		<SegmentedControl
			label={s.view}
			options={[
				{ value: 'twin', label: s.views.twin },
				{ value: 'panels', label: s.views.panels }
			]}
			bind:value={view}
		/>
		{#if view === 'twin'}
			<div class="field">
				<span class="caption" aria-hidden="true">{s.meet}</span>
				<SegmentedControl
					label={s.meet}
					options={[
						{ value: 'default', label: s.auto },
						...MONTHS.map((m, i) => ({ value: m, label: names[i] }))
					]}
					bind:value={meet}
				/>
			</div>
		{/if}
	</div>

	<Legend
		items={[
			{ label: `${s.captures}${view === 'twin' ? ` (${s.left})` : ''}`, color: 'var(--series-1)' },
			{
				label: `${s.temperature}${view === 'twin' ? ` (${s.right})` : ''}`,
				color: 'var(--series-2)',
				dashed: true
			}
		]}
	/>

	<Chart
		height={view === 'twin' ? 320 : 380}
		margin={MARGIN}
		label={view === 'twin'
			? s.altTwin(fmt(right.domain[0]), fmt(right.domain[1]), where(crossed))
			: s.altPanels()}
	>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = band(names, [0, w], { padding: 0.2 })}
			{@const centre = linear(
				[0, MONTHS.length - 1],
				[x(names[0])! + x.bandwidth() / 2, x(names[MONTHS.length - 1])! + x.bandwidth() / 2]
			)}
			{@const capturePoints = CAPTURES.map((v, i) => ({ x: i, y: v }))}
			{@const tempPoints = TEMPS.map((v, i) => ({ x: i, y: v }))}
			<AxisBand scale={x} innerHeight={h} label={s.month} />
			{#if view === 'twin'}
				{@const yl = linear(LEFT.domain, [h, 0])}
				{@const yr = linear(right.domain, [h, 0])}
				<AxisY
					scale={yl}
					innerWidth={w}
					tickValues={LEFT.ticks}
					label={s.captures}
					format={tickFmt(0)}
				/>
				<AxisY
					scale={yr}
					innerWidth={w}
					tickValues={right.ticks}
					label={s.temperature}
					format={tickFmt(rightDigits)}
					grid={false}
					side="right"
				/>
				<Line points={capturePoints} xScale={centre} yScale={yl} />
				<Points data={capturePoints.map((p) => ({ ...p, x: names[p.x] }))} xScale={x} yScale={yl} />
				<Line points={tempPoints} xScale={centre} yScale={yr} color="var(--series-2)" dashed />
				<Points
					data={tempPoints.map((p) => ({ ...p, x: names[p.x], shape: 'square' as const }))}
					xScale={x}
					yScale={yr}
					color="var(--series-2)"
				/>
				{#each crossed as c (JSON.stringify(c))}
					{@const pt = crossingPoint(c, right.domain)}
					<circle class="ring" cx={centre(pt.x)} cy={yl(pt.y)} r={9} />
				{/each}
			{:else}
				{@const half = (h - GAP) / 2}
				{@const yt = linear(LEFT.domain, [half, 0])}
				{@const yb = linear(RIGHT_DEFAULT.domain, [h, half + GAP])}
				<AxisY
					scale={yt}
					innerWidth={w}
					tickValues={PANEL_TICKS.captures}
					label={s.captures}
					format={tickFmt(0)}
				/>
				<AxisY
					scale={yb}
					innerWidth={w}
					tickValues={PANEL_TICKS.temps}
					label={s.temperature}
					format={tickFmt(digits(PANEL_TICKS.temps))}
				/>
				<Line points={capturePoints} xScale={centre} yScale={yt} />
				<Points data={capturePoints.map((p) => ({ ...p, x: names[p.x] }))} xScale={x} yScale={yt} />
				<Line points={tempPoints} xScale={centre} yScale={yb} color="var(--series-2)" dashed />
				<Points
					data={tempPoints.map((p) => ({ ...p, x: names[p.x], shape: 'square' as const }))}
					xScale={x}
					yScale={yb}
					color="var(--series-2)"
				/>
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
	.controls {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: 0.75rem 1.25rem;
		margin-bottom: 0.75rem;
	}
	.field {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	.caption {
		font-size: 0.85rem;
		color: var(--muted);
	}
	.ring {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.5;
	}
	.readout {
		min-height: 1.5em;
		margin: 0.5rem 0 0;
		font-weight: 600;
	}
</style>
