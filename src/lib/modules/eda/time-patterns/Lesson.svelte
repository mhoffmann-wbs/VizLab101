<!-- Time patterns: birds per ringing day under five clocks (date, ISO week, month, weekday, hour of
     the day in UTC), as the mean or the median of each bin's days, with 14 October kept or left out;
     the bin that holds 14 October is marked. Below, a lineup: the real weekday means among five sets
     with the weekdays shuffled over the days. Pick the real one. -->
<script lang="ts">
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Rects from '#lib/viz/Rects.svelte';
	import { linear } from '#lib/viz/scales.ts';
	import { CLOCKS, STATS, bins, lineup, type Clock, type Stat } from './time.ts';

	type Fall = 'in' | 'out';
	/** What the alt text says about 14 October: its bar marked, nothing (hour clock), or left out. */
	type Mark = 'bar' | 'none' | 'out';

	const S = {
		en: {
			clock: 'Clock',
			clocks: { day: 'date', week: 'week', month: 'month', weekday: 'weekday', hour: 'hour (UTC)' },
			stat: 'Per ringing day',
			stats: { mean: 'mean', median: 'median' },
			fall: '14 October',
			falls: { in: 'kept', out: 'left out' },
			y: 'birds per ringing day',
			xs: { day: 'date', week: 'ISO week', month: 'month', weekday: 'weekday', hour: 'hour (UTC)' },
			fallKey: 'holds 14 October',
			top: 'highest',
			low: 'lowest',
			days: 'ringing days',
			alt: (clock: string, stat: string, mark: Mark, top: string) =>
				`Bar chart of the ${stat} birds per ringing day by ${clock}` +
				(mark === 'bar'
					? ', the bar holding 14 October in a second colour'
					: mark === 'out'
						? ', without 14 October'
						: '') +
				`. Highest: ${top}.`,
			lineupTitle: 'Which one is real?',
			lineupText:
				'One of these six charts shows the mean birds per ringing day for each weekday. In the other five the weekdays were shuffled over the days. All six share one y scale. Pick the real one.',
			panel: (k: string) => `Chart ${k}`,
			again: 'New lineup',
			right: (k: string) => `Yes: chart ${k} is the real one.`,
			wrong: (k: string, real: string) =>
				`No, chart ${k} is shuffled. The real one is chart ${real}. Could you have told?`
		},
		de: {
			clock: 'Uhr',
			clocks: {
				day: 'Datum',
				week: 'Woche',
				month: 'Monat',
				weekday: 'Wochentag',
				hour: 'Stunde (UTC)'
			},
			stat: 'Pro Fangtag',
			stats: { mean: 'Mittel', median: 'Median' },
			fall: '14. Oktober',
			falls: { in: 'drin', out: 'weggelassen' },
			y: 'Vögel pro Fangtag',
			xs: {
				day: 'Datum',
				week: 'ISO-Woche',
				month: 'Monat',
				weekday: 'Wochentag',
				hour: 'Stunde (UTC)'
			},
			fallKey: 'enthält den 14. Oktober',
			top: 'am höchsten',
			low: 'am niedrigsten',
			days: 'Fangtage',
			alt: (clock: string, stat: string, mark: Mark, top: string) =>
				`Balkendiagramm: ${stat} der Vögel pro Fangtag nach ${clock}` +
				(mark === 'bar'
					? ', der Balken mit dem 14. Oktober in einer zweiten Farbe'
					: mark === 'out'
						? ', ohne den 14. Oktober'
						: '') +
				`. Am höchsten: ${top}.`,
			lineupTitle: 'Welches ist echt?',
			lineupText:
				'Eines dieser sechs Diagramme zeigt die mittleren Vögel pro Fangtag für jeden Wochentag. In den anderen fünf wurden die Wochentage über die Tage gemischt. Alle sechs teilen eine y-Skala. Wähle das echte.',
			panel: (k: string) => `Diagramm ${k}`,
			again: 'Neue Aufstellung',
			right: (k: string) => `Ja: Diagramm ${k} ist das echte.`,
			wrong: (k: string, real: string) =>
				`Nein, Diagramm ${k} ist gemischt. Das echte ist Diagramm ${real}. Hättest du es erkennen können?`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let clock = $state<Clock>('weekday');
	let stat = $state<Stat>('mean');
	let fall = $state<Fall>('in');

	const data = $derived(bins(clock, stat, fall === 'in'));

	const monthName = (m: number) =>
		new Date(Date.UTC(2026, m - 1, 1)).toLocaleString(lang, { month: 'short', timeZone: 'UTC' });
	// 5 January 2026 is a Monday.
	const weekdayName = (d: number) =>
		new Date(Date.UTC(2026, 0, 5 + d)).toLocaleString(lang, { weekday: 'short', timeZone: 'UTC' });
	const doy = (date: string) =>
		(Date.parse(`${date}T00:00:00Z`) - Date.UTC(2026, 0, 1)) / 86_400_000 + 1;
	/** Position of a bin on the x axis: day of the year for dates, the number otherwise. */
	const at = (key: string) => (clock === 'day' ? doy(key) : Number(key));
	const label = (key: string) =>
		clock === 'day'
			? new Date(`${key}T00:00:00Z`).toLocaleDateString(lang, {
					day: 'numeric',
					month: 'short',
					timeZone: 'UTC'
				})
			: clock === 'month'
				? monthName(Number(key))
				: clock === 'weekday'
					? weekdayName(Number(key))
					: clock === 'week'
						? `${s.xs.week} ${key}`
						: `${key} h`;

	const width = $derived(clock === 'day' ? 1 : 0.8);
	const rects = $derived(
		data.map((b) => ({
			x0: at(b.key) - width / 2,
			x1: at(b.key) + width / 2,
			y0: 0,
			y1: b.value,
			fill: b.fall && fall === 'in' ? 'var(--series-2)' : 'var(--series-1)'
		}))
	);
	const xDomain = $derived.by((): [number, number] => {
		const xs = data.map((b) => at(b.key));
		return [Math.min(...xs) - 0.6, Math.max(...xs) + 0.6];
	});
	const ticks = $derived.by(() => {
		if (clock === 'day')
			return [3, 4, 5, 6, 7, 8, 9, 10, 11]
				.map((m) => doy(`2026-${String(m).padStart(2, '0')}-01`))
				.filter((d) => d >= xDomain[0]);
		if (clock === 'week') return data.map((b) => Number(b.key)).filter((w) => w % 5 === 0);
		return data.map((b) => at(b.key));
	});
	const tickFormat = (v: number) => {
		if (clock === 'day') return monthName(new Date(Date.UTC(2026, 0, v)).getUTCMonth() + 1);
		if (clock === 'month') return monthName(v);
		if (clock === 'weekday') return weekdayName(v);
		return String(v);
	};
	const fallBin = $derived(data.find((b) => b.fall));
	const extreme = (dir: 1 | -1) =>
		data.reduce((a, b) => (dir * b.value > dir * a.value ? b : a), data[0]);
	const top = $derived(extreme(1));
	const low = $derived(extreme(-1));
	const val = (v: number) => fmt(lang, v, Number.isInteger(v) ? 0 : 1);

	// ---- the lineup ----
	let seed = $state(1);
	let guess = $state<number | null>(null);
	const lu = $derived(lineup(seed, fall === 'in'));
	const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
	const luMax = $derived(Math.max(...lu.panels.flat()));
	$effect(() => {
		// A new lineup (or the other set of days) starts a new guess.
		void seed;
		void fall;
		guess = null;
	});
</script>

<div class="lesson">
	<div class="controls">
		<SegmentedControl
			label={s.clock}
			options={CLOCKS.map((v) => ({ value: v, label: s.clocks[v] }))}
			bind:value={clock}
		/>
		<SegmentedControl
			label={s.stat}
			options={STATS.map((v) => ({ value: v, label: s.stats[v] }))}
			bind:value={stat}
		/>
		<SegmentedControl
			label={s.fall}
			options={(['in', 'out'] as const).map((v) => ({ value: v, label: s.falls[v] }))}
			bind:value={fall}
		/>
	</div>

	<div class="chart">
		<Chart
			height={300}
			margin={{ top: 12, right: 16, bottom: 44, left: 56 }}
			label={s.alt(
				s.xs[clock],
				s.stats[stat],
				fall === 'out' ? 'out' : fallBin ? 'bar' : 'none',
				`${label(top.key)}, ${val(top.value)}`
			)}
		>
			{#snippet children({ innerWidth: w, innerHeight: h })}
				{@const xs = linear(xDomain, [0, w])}
				{@const ys = linear([0, Math.max(...data.map((b) => b.value))], [h, 0]).nice()}
				<AxisY
					scale={ys}
					innerWidth={w}
					ticks={5}
					label={s.y}
					format={(v) => fmt(lang, v, ys.domain()[1] < 5 ? 1 : 0)}
				/>
				<AxisX
					scale={xs}
					innerHeight={h}
					tickValues={ticks}
					label={s.xs[clock]}
					format={tickFormat}
				/>
				<Rects data={rects} xScale={xs} yScale={ys} />
				{#if fallBin && fall === 'in'}
					<text
						class="fall-mark"
						x={xs(at(fallBin.key))}
						y={ys(fallBin.value) - 6}
						text-anchor="middle"
					>
						◆
					</text>
				{/if}
			{/snippet}
		</Chart>
		{#if fallBin && fall === 'in'}
			<p class="legend muted">
				<span class="key" aria-hidden="true">◆</span>{s.fallKey}
			</p>
		{/if}
	</div>

	<div role="status">
		<table>
			<tbody>
				<tr><th scope="row">{s.top}</th><td>{label(top.key)}: {val(top.value)}</td></tr>
				<tr><th scope="row">{s.low}</th><td>{label(low.key)}: {val(low.value)}</td></tr>
				{#if fallBin && fall === 'in' && clock !== 'day' && clock !== 'hour'}
					<tr>
						<th scope="row">{s.fallKey}</th>
						<td>{label(fallBin.key)}: {val(fallBin.value)} ({fallBin.n} {s.days})</td>
					</tr>
				{/if}
			</tbody>
		</table>
	</div>

	<h3>{s.lineupTitle}</h3>
	<p>{s.lineupText}</p>
	<div class="lineup">
		{#each lu.panels as means, k (k)}
			<button
				type="button"
				class="panel"
				class:real={guess !== null && k === lu.real}
				class:picked={guess === k}
				aria-label={s.panel(LETTERS[k])}
				aria-pressed={guess === k}
				onclick={() => (guess = k)}
			>
				<span class="letter">{LETTERS[k]}</span>
				<svg viewBox="0 0 140 80" aria-hidden="true">
					{#each means as m, d (d)}
						<rect x={6 + d * 19} y={66 - (m / luMax) * 60} width="14" height={(m / luMax) * 60} />
						<text x={13 + d * 19} y="78" text-anchor="middle">{weekdayName(d).slice(0, 2)}</text>
					{/each}
					<line x1="4" x2="136" y1="66" y2="66" />
				</svg>
			</button>
		{/each}
	</div>
	<p class="say" aria-live="polite">
		{#if guess !== null}
			{guess === lu.real ? s.right(LETTERS[guess]) : s.wrong(LETTERS[guess], LETTERS[lu.real])}
		{/if}
	</p>
	<button type="button" class="again" onclick={() => seed++}>{s.again}</button>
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
	.chart {
		margin-top: 0.75rem;
	}
	.fall-mark {
		fill: var(--series-2-ink);
		font-size: 12px;
	}
	.legend {
		font-size: 0.8rem;
		margin: 0.25rem 0 0;
	}
	.key {
		color: var(--series-2-ink);
		margin-right: 0.4rem;
	}
	table {
		border-collapse: collapse;
		font-size: 0.9rem;
		margin-top: 0.5rem;
	}
	th,
	td {
		padding: 0.15rem 0.6rem;
		border-bottom: 1px solid var(--border);
		text-align: left;
		font-weight: normal;
	}
	th {
		color: var(--muted);
	}
	h3 {
		margin: 1.5rem 0 0.25rem;
		font-size: 1.05rem;
	}
	.lineup {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.6rem;
		margin-top: 0.5rem;
	}
	@media (max-width: 560px) {
		.lineup {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	.panel {
		position: relative;
		padding: 0.4rem;
		border: 2px solid var(--border);
		border-radius: var(--radius);
		background: var(--page);
		cursor: pointer;
		color: var(--ink);
	}
	.panel.picked {
		border-color: var(--ink);
	}
	.panel.real {
		border-color: var(--series-3);
		border-style: double;
		border-width: 4px;
	}
	.letter {
		position: absolute;
		top: 0.2rem;
		left: 0.45rem;
		font-weight: 700;
		font-size: 0.85rem;
	}
	.panel svg {
		width: 100%;
		display: block;
	}
	.panel rect {
		fill: var(--series-1);
	}
	.panel text {
		font-size: 8px;
		fill: var(--muted);
	}
	.panel line {
		stroke: var(--muted);
	}
	.say {
		min-height: 1.5em;
		font-weight: 600;
		margin: 0.6rem 0 0.4rem;
	}
	.again {
		font: inherit;
		padding: 0.3rem 0.8rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--page);
		color: var(--ink);
		cursor: pointer;
	}
	.muted {
		color: var(--muted);
	}
</style>
