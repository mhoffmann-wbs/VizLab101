<!-- What does the band of sns.lineplot mean? The captures per day of the three strategies, averaged per
     month with seaborn's own band (daily.ts), and the days behind any point: pick a strategy and a
     month and see the rows the mean and the band stand on. -->
<script lang="ts">
	import { line } from 'd3';
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import Area from '#lib/viz/Area.svelte';
	import AxisBand from '#lib/viz/AxisBand.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import { band, linear, vegaAxis } from '#lib/viz/scales.ts';
	import {
		BAND_SEED0,
		DAILY,
		MEANS,
		MONTHS,
		MONTH_NAMES,
		STRATEGIES,
		summary,
		type Month,
		type Strategy
	} from './daily.ts';

	const S = {
		en: {
			errorbar: 'errorbar',
			ci: '("ci", 95)',
			none: 'None',
			style: 'style',
			styleOpt: { on: 'strategy', off: 'none' },
			strategy: 'Strategy',
			month: 'Month',
			y: 'captures per day',
			x: 'month',
			alt: (band: boolean, dashes: boolean) =>
				`Mean captures per day in each month from March to November for long-distance migrants, residents and short-distance migrants${band ? ', each with its 95 % bootstrap band' : ', without a band'}${dashes ? '; the three lines differ in dash pattern as well as colour' : ''}. The short-distance line is highest in October, with the widest band.`,
			altDays: (s: string, m: string) =>
				`Captures on each day of ${m} for the ${s} birds, as bars, with the mean.`,
			days: (s: string, m: string) => `The days behind ${s}, ${m}`,
			what: (d: ReturnType<typeof summary>, on: boolean, f: (v: number) => string) =>
				`${d.days} days, ${d.total.toLocaleString('en')} captures. The mean is ${f(d.mean)} a day` +
				(on ? `, its band runs from ${f(d.lo)} to ${f(d.hi)} (${f(d.width)} wide)` : '') +
				`. The days themselves vary by a standard deviation of ${f(d.sd)}; the busiest has ${d.max}, and the three busiest hold ${Math.round(d.top3Share * 100)} % of the month.`,
			mean: 'mean',
			band: 'band',
			num: (v: number) => v.toFixed(1),
			long: 'long-distance',
			resident: 'resident',
			short: 'short-distance',
			dayOfMonth: 'day of the month'
		},
		de: {
			errorbar: 'errorbar',
			ci: '("ci", 95)',
			none: 'None',
			style: 'style',
			styleOpt: { on: 'strategy', off: 'none' },
			strategy: 'Strategie',
			month: 'Monat',
			y: 'Fänge pro Tag',
			x: 'Monat',
			alt: (band: boolean, dashes: boolean) =>
				`Mittlere Fänge pro Tag in jedem Monat von März bis November für Langstrecken-, Standvögel und Kurzstreckenzieher${band ? ', jede Linie mit ihrem 95-%-Bootstrap-Band' : ', ohne Band'}${dashes ? '; die drei Linien unterscheiden sich auch im Strichmuster, nicht nur in der Farbe' : ''}. Die Linie der Kurzstreckenzieher liegt im Oktober am höchsten, mit dem breitesten Band.`,
			altDays: (s: string, m: string) =>
				`Fänge an jedem Tag im ${m} für die ${s}, als Balken, mit dem Mittelwert.`,
			days: (s: string, m: string) => `Die Tage hinter ${s}, ${m}`,
			what: (d: ReturnType<typeof summary>, on: boolean, f: (v: number) => string) =>
				`${d.days} Tage, ${d.total.toLocaleString('de')} Fänge. Der Mittelwert ist ${f(d.mean)} pro Tag` +
				(on ? `, sein Band reicht von ${f(d.lo)} bis ${f(d.hi)} (${f(d.width)} breit)` : '') +
				`. Die Tage selbst streuen mit einer Standardabweichung von ${f(d.sd)}; der stärkste hat ${d.max}, und die drei stärksten vereinen ${Math.round(d.top3Share * 100)} % des Monats.`,
			mean: 'Mittelwert',
			band: 'Band',
			num: (v: number) => v.toFixed(1).replace('.', ','),
			long: 'long-distance',
			resident: 'resident',
			short: 'short-distance',
			dayOfMonth: 'Tag des Monats'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const names = $derived(MONTH_NAMES[lang]);

	let errorbar = $state<'ci' | 'none'>('ci');
	let dashes = $state<'on' | 'off'>('on');
	let strategy = $state<Strategy>('short-distance');
	let month = $state<string>('10');

	const bandOn = $derived(errorbar === 'ci');
	const m = $derived(Number(month) as Month);
	const mi = $derived(MONTHS.indexOf(m));
	const detail = $derived(summary(strategy, m));
	const monthName = $derived(names[mi]);

	/** seaborn's default dashes, as dash arrays in px: solid, then dashed, then dotted. */
	const DASH: Record<Strategy, string | undefined> = {
		'long-distance': undefined,
		resident: '7 3',
		'short-distance': '2 3'
	};
	const COLOR: Record<Strategy, string> = {
		'long-distance': 'var(--series-1)',
		resident: 'var(--series-2)',
		'short-distance': 'var(--series-3)'
	};
	const means = Object.fromEntries(STRATEGIES.map((k) => [k, MEANS(k)])) as Record<
		Strategy,
		number[]
	>;
	const top = Math.max(...STRATEGIES.flatMap((k) => BAND_SEED0[k].map((b) => b[1])));
	const days = $derived(DAILY[strategy][m]);
</script>

<div class="lesson">
	<div class="controls">
		<SegmentedControl
			label={s.errorbar}
			options={[
				{ value: 'ci', label: s.ci },
				{ value: 'none', label: s.none }
			]}
			bind:value={errorbar}
		/>
		<SegmentedControl
			label={s.style}
			options={(['on', 'off'] as const).map((v) => ({ value: v, label: s.styleOpt[v] }))}
			bind:value={dashes}
		/>
	</div>
	<div class="legend" aria-hidden="true">
		{#each STRATEGIES as k (k)}
			<span class="key">
				<svg width="34" height="10">
					<line
						x1="1"
						x2="33"
						y1="5"
						y2="5"
						stroke={COLOR[k]}
						stroke-width="2.5"
						stroke-dasharray={dashes === 'on' ? DASH[k] : undefined}
					/>
				</svg>
				{k}
			</span>
		{/each}
	</div>

	<Chart
		height={320}
		margin={{ top: 12, right: 14, bottom: 42, left: 46 }}
		label={s.alt(bandOn, dashes === 'on')}
	>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const ax = vegaAxis([0, top], h)}
			{@const x = linear([3, 11], [10, w - 10])}
			{@const y = linear(ax.domain, [h, 0])}
			{@const path = line<number>()
				.x((_, i) => x(MONTHS[i]))
				.y((v) => y(v))}
			<AxisY scale={y} innerWidth={w} tickValues={ax.ticks} label={s.y} grid />
			<AxisX
				scale={x}
				innerHeight={h}
				tickValues={[...MONTHS]}
				format={(v) => names[MONTHS.indexOf(v as Month)]}
				label={s.x}
			/>
			<line class="pick" x1={x(m)} x2={x(m)} y1="0" y2={h} />
			{#if bandOn}
				{#each STRATEGIES as k (k)}
					<Area
						data={MONTHS.map((mo, i) => ({
							x: mo,
							y0: BAND_SEED0[k][i][0],
							y1: BAND_SEED0[k][i][1]
						}))}
						xScale={x}
						yScale={y}
						color={COLOR[k]}
						opacity={0.2}
					/>
				{/each}
			{/if}
			{#each STRATEGIES as k (k)}
				<path
					d={path(means[k]) ?? ''}
					fill="none"
					stroke={COLOR[k]}
					stroke-width={k === strategy ? 3 : 2}
					stroke-dasharray={dashes === 'on' ? DASH[k] : undefined}
					stroke-linejoin="round"
				/>
			{/each}
			<circle class="dot" cx={x(m)} cy={y(means[strategy][mi])} r="5" fill={COLOR[strategy]} />
		{/snippet}
	</Chart>

	<div class="controls">
		<SegmentedControl
			label={s.strategy}
			options={STRATEGIES.map((k) => ({ value: k, label: k }))}
			bind:value={strategy}
		/>
		<SegmentedControl
			label={s.month}
			options={MONTHS.map((mo, i) => ({ value: String(mo), label: names[i] }))}
			bind:value={month}
		/>
	</div>
	<h3>{s.days(strategy, monthName)}</h3>
	<Chart
		height={200}
		margin={{ top: 8, right: 14, bottom: 42, left: 46 }}
		label={s.altDays(strategy, monthName)}
	>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const ax = vegaAxis([0, Math.max(...days.map((d) => d.n), detail.hi)], h)}
			{@const keys = days.map((d) => d.date.slice(8))}
			{@const x = band(keys, [0, w], { padding: 0.15 })}
			{@const y = linear(ax.domain, [h, 0])}
			<AxisY scale={y} innerWidth={w} tickValues={ax.ticks} label={s.y} grid />
			{#each days as d, i (d.date)}
				<rect
					class="day"
					x={x(keys[i])}
					y={y(d.n)}
					width={x.bandwidth()}
					height={h - y(d.n)}
					fill={COLOR[strategy]}
				/>
			{/each}
			<line class="mean" x1="0" x2={w} y1={y(detail.mean)} y2={y(detail.mean)} />
			{#if bandOn}
				<rect
					class="bandbox"
					x="0"
					width={w}
					y={y(detail.hi)}
					height={Math.max(1, y(detail.lo) - y(detail.hi))}
				/>
			{/if}
			<AxisBand
				scale={x}
				innerHeight={h}
				format={(v) => (Number(v) === 1 || Number(v) % 5 === 0 ? String(Number(v)) : '')}
				label={s.dayOfMonth}
			/>
		{/snippet}
	</Chart>
	<p class="what" aria-live="polite">
		{s.what(detail, bandOn, s.num)}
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
		gap: 0.75rem 1.5rem;
		margin: 0.5rem 0;
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1.25rem;
		font-size: 0.85rem;
		margin: 0.5rem 0;
	}
	.key {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
	}
	.pick {
		stroke: var(--muted);
		stroke-dasharray: 2 3;
	}
	.dot {
		stroke: var(--surface);
		stroke-width: 1.5;
	}
	.day {
		fill-opacity: 0.55;
	}
	.mean {
		stroke: var(--ink);
		stroke-width: 2;
	}
	.bandbox {
		fill: var(--ink);
		fill-opacity: 0.18;
	}
	h3 {
		font-size: 0.95rem;
		margin: 0.75rem 0 0.25rem;
	}
	.what {
		margin: 0.5rem 0 0;
	}
</style>
