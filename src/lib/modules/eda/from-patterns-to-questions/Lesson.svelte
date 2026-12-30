<!-- One question asked four ways. Four switches, each one part of a precise question (which days,
     which measure, the wind of which day, the fall in or out), and the chart and the comparison follow:
     one strip of days per wind direction with its median, easterly days as diamonds; below, the
     question as a sentence and the easterly days against the rest. -->
<script lang="ts">
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisBand from '#lib/viz/AxisBand.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Points from '#lib/viz/Points.svelte';
	import { band, linear } from '#lib/viz/scales.ts';
	import {
		COMPASS,
		byDirection,
		compare,
		measure,
		type DaySet,
		type FallMode,
		type Measure,
		type WindDay
	} from './questions.ts';

	const S = {
		en: {
			days: 'Days',
			dayOpts: { all: 'all ringing days', migration: 'months migrants pass' },
			measure: 'Measure',
			measureOpts: { rate: 'per 100 net-hours', month: 'against its month' },
			wind: 'Wind',
			windOpts: { same: 'that day', before: 'the day before' },
			fall: '14–15 October',
			fallOpts: { in: 'in', out: 'left out' },
			yRate: 'migrants per 100 net-hours',
			yMonth: '× the median day of its month',
			xLabel: (w: WindDay) => (w === 'same' ? 'wind that day' : 'wind the day before'),
			question: (q: { days: DaySet; measure: Measure; wind: WindDay; fall: FallMode }) =>
				`Do ${q.wind === 'same' ? 'days with' : 'days after'} an easterly wind (NE, E, SE) catch more migrants ${q.measure === 'rate' ? 'per 100 net-hours' : 'than the median day of their month'}, ${q.days === 'all' ? 'over the whole season' : 'in April, May and August to October'}${q.fall === 'out' ? ', leaving out 14 and 15 October' : ''}?`,
			cols: ['wind', 'days', 'median'],
			east: 'easterly',
			rest: 'other winds',
			ratio: (r: string) => `Easterly over the rest: ${r} ×`,
			dropped: (n: number) =>
				`${n} June days have no value here: June’s median day caught no migrants, and a ratio to 0 doesn’t exist.`,
			alt: (n: number, x: string, y: string) =>
				`Strip plot of ${n} ringing days, one strip per direction of the ${x}, from N to NW, ${y} on the y axis; easterly days are diamonds, each strip's median a short bar. The table below gives the comparison.`,
			keyEast: 'easterly day',
			keyRest: 'other day',
			keyMedian: 'median'
		},
		de: {
			days: 'Tage',
			dayOpts: { all: 'alle Beringungstage', migration: 'Monate des Zugs' },
			measure: 'Maß',
			measureOpts: { rate: 'pro 100 Netzstunden', month: 'gegen seinen Monat' },
			wind: 'Wind',
			windOpts: { same: 'am selben Tag', before: 'am Vortag' },
			fall: '14.–15. Oktober',
			fallOpts: { in: 'drin', out: 'weggelassen' },
			yRate: 'Zugvögel pro 100 Netzstunden',
			yMonth: '× der Mediantag seines Monats',
			xLabel: (w: WindDay) => (w === 'same' ? 'Wind am selben Tag' : 'Wind am Vortag'),
			question: (q: { days: DaySet; measure: Measure; wind: WindDay; fall: FallMode }) =>
				`Fangen ${q.wind === 'same' ? 'Tage mit' : 'Tage nach'} Ostwind (NE, E, SE) mehr Zugvögel ${q.measure === 'rate' ? 'pro 100 Netzstunden' : 'als der Mediantag ihres Monats'}, ${q.days === 'all' ? 'über die ganze Saison' : 'im April, Mai und August bis Oktober'}${q.fall === 'out' ? ', ohne den 14. und 15. Oktober' : ''}?`,
			cols: ['Wind', 'Tage', 'Median'],
			east: 'Ostwind',
			rest: 'andere Winde',
			ratio: (r: string) => `Ostwind gegen den Rest: ${r} ×`,
			dropped: (n: number) =>
				`${n} Junitage haben hier keinen Wert: Der Mediantag im Juni hat keinen Zugvogel gefangen, und ein Verhältnis zu 0 gibt es nicht.`,
			alt: (n: number, x: string, y: string) =>
				`Streifendiagramm von ${n} Beringungstagen, ein Streifen pro Richtung (${x}) von N bis NW, ${y} auf der y-Achse; Ostwindtage sind Rauten, der Median jedes Streifens ein kurzer Strich. Die Tabelle darunter gibt den Vergleich.`,
			keyEast: 'Ostwindtag',
			keyRest: 'anderer Tag',
			keyMedian: 'Median'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let days = $state<DaySet>('all');
	let measureBy = $state<Measure>('rate');
	let wind = $state<WindDay>('same');
	let fall = $state<FallMode>('in');

	const q = $derived({ days, measure: measureBy, wind, fall });
	const points = $derived(measure(q));
	const cmp = $derived(compare(q));
	const medians = $derived(byDirection(q));
	const top = $derived(Math.max(...points.map((p) => p.value)));
	const yLabel = $derived(measureBy === 'rate' ? s.yRate : s.yMonth);
	const digits = $derived(measureBy === 'rate' ? 1 : 2);

	const DIRS = [...COMPASS];
	// A fixed offset per day within its strip (seaborn's jitter is random on every draw).
	const jitterOf = (date: string) => {
		let h = 0;
		for (const c of date) h = (h * 31 + c.charCodeAt(0)) % 1000;
		return (h / 1000 - 0.5) * 0.55;
	};
</script>

<div class="lesson">
	<div class="controls">
		<SegmentedControl
			label={s.days}
			options={(['all', 'migration'] as const).map((v) => ({ value: v, label: s.dayOpts[v] }))}
			bind:value={days}
		/>
		<SegmentedControl
			label={s.measure}
			options={(['rate', 'month'] as const).map((v) => ({ value: v, label: s.measureOpts[v] }))}
			bind:value={measureBy}
		/>
		<SegmentedControl
			label={s.wind}
			options={(['same', 'before'] as const).map((v) => ({ value: v, label: s.windOpts[v] }))}
			bind:value={wind}
		/>
		<SegmentedControl
			label={s.fall}
			options={(['in', 'out'] as const).map((v) => ({ value: v, label: s.fallOpts[v] }))}
			bind:value={fall}
		/>
	</div>

	<p class="question"><strong>{s.question(q)}</strong></p>

	<div class="chart">
		<Chart
			height={340}
			margin={{ top: 12, right: 16, bottom: 44, left: 56 }}
			label={s.alt(points.length, s.xLabel(wind), yLabel)}
		>
			{#snippet children({ innerWidth: w, innerHeight: h })}
				{@const xb = band(DIRS, [0, w], { padding: 0.1 })}
				{@const xl = linear([-0.5, DIRS.length - 0.5], [0, w])}
				{@const y = linear([0, top], [h, 0]).nice()}
				<g aria-hidden="true">
					{#each DIRS as d, i (d)}
						{#if ['NE', 'E', 'SE'].includes(d)}
							<rect
								x={xl(i - 0.5)}
								y={0}
								width={xl(i + 0.5) - xl(i - 0.5)}
								height={h}
								class="east-band"
							/>
						{/if}
					{/each}
				</g>
				<AxisY
					scale={y}
					innerWidth={w}
					ticks={5}
					format={(v) => fmt(lang, v, measureBy === 'rate' ? 0 : 1)}
					label={yLabel}
				/>
				{#if measureBy === 'month'}
					<line x1={0} x2={w} y1={y(1)} y2={y(1)} class="one" />
				{/if}
				<Points
					data={points
						.filter((p) => !p.easterly)
						.map((p) => ({ x: DIRS.indexOf(p.wind) + jitterOf(p.day.date), y: p.value }))}
					xScale={xl}
					yScale={y}
					r={2.4}
					opacity={0.55}
				/>
				<Points
					data={points
						.filter((p) => p.easterly)
						.map((p) => ({
							x: DIRS.indexOf(p.wind) + jitterOf(p.day.date),
							y: p.value,
							shape: 'diamond' as const
						}))}
					xScale={xl}
					yScale={y}
					r={3.6}
					opacity={0.8}
					color="var(--series-2)"
				/>
				<g aria-hidden="true">
					{#each medians as m, i (m.wind)}
						{#if m.n}
							<line
								x1={xl(i - 0.32)}
								x2={xl(i + 0.32)}
								y1={y(m.median)}
								y2={y(m.median)}
								class="median"
							/>
						{/if}
					{/each}
				</g>
				<AxisBand scale={xb} orient="bottom" innerHeight={h} label={s.xLabel(wind)} />
			{/snippet}
		</Chart>
		<p class="legend muted">
			<span class="key rest" aria-hidden="true">●</span>{s.keyRest}
			<span class="key east" aria-hidden="true">◆</span>{s.keyEast}
			<span class="key median-key" aria-hidden="true"></span>{s.keyMedian}
		</p>
	</div>

	<table>
		<thead>
			<tr>
				{#each s.cols as c (c)}<th scope="col">{c}</th>{/each}
			</tr>
		</thead>
		<tbody>
			<tr>
				<th scope="row">{s.east}</th>
				<td>{cmp.east.n}</td>
				<td>{fmt(lang, cmp.east.median, digits)}</td>
			</tr>
			<tr>
				<th scope="row">{s.rest}</th>
				<td>{cmp.rest.n}</td>
				<td>{fmt(lang, cmp.rest.median, digits)}</td>
			</tr>
		</tbody>
	</table>
	<p class="found" role="status">
		<strong>{s.ratio(fmt(lang, cmp.ratio, 2))}</strong>
		{#if cmp.dropped}<span class="muted">{s.dropped(cmp.dropped)}</span>{/if}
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
	.controls {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: 0.75rem 1.5rem;
	}
	.lesson .question {
		margin: 0.9rem 0 0;
		font-size: 0.95rem;
	}
	.chart {
		margin-top: 0.5rem;
	}
	.east-band {
		fill: var(--surface-2);
	}
	.one {
		stroke: var(--muted);
		stroke-dasharray: 4 4;
	}
	.median {
		stroke: var(--ink);
		stroke-width: 2.5;
	}
	.lesson .legend {
		font-size: 0.8rem;
		margin: 0.25rem 0 0;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.25rem 0.4rem;
	}
	.key {
		display: inline-block;
		width: 1rem;
		margin-left: 0.6rem;
		text-align: center;
	}
	.key.rest {
		color: var(--series-1);
	}
	.key.east {
		color: var(--series-2);
	}
	.median-key {
		height: 2.5px;
		background: var(--ink);
	}
	table {
		border-collapse: collapse;
		font-size: 0.85rem;
		margin-top: 0.75rem;
	}
	th,
	td {
		padding: 0.1rem 0.6rem;
		border-bottom: 1px solid var(--border);
		text-align: right;
		font-weight: normal;
	}
	tbody th {
		text-align: left;
	}
	thead th {
		color: var(--muted);
	}
	.lesson .found {
		margin: 0.5rem 0 0;
		font-size: 0.95rem;
	}
	.muted {
		color: var(--muted);
	}
</style>
