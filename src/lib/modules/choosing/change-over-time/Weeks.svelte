<!-- Weekly sums of the captures per day as bars, for the week-end day you pick (pandas' "W-SUN" …
     "W-SAT"), next to the centred 7-day sum as a line. Each bar spans the days of its week that lie in
     the season; the busiest is outlined. The sentence under the chart gives the numbers. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Line from '#lib/viz/Line.svelte';
	import { linear } from '#lib/viz/scales.ts';
	import { DAYS, MONTH_STARTS, TOTAL, dateLabel, dayOf, monthLabel } from './days.ts';
	import {
		ANCHORS,
		ANCHOR_NAMES,
		ANY7,
		ANY7_TOP,
		LONG_ANCHOR_NAMES,
		busiest,
		weeks,
		type Anchor
	} from './weeks.ts';

	const FALL = dayOf('2026-10-14').i;
	const rule = (a: Anchor) => (a === 'SUN' ? '"W"' : `"W-${a}"`);
	const n = (v: number, lang: 'en' | 'de') => v.toLocaleString(lang === 'de' ? 'de-DE' : 'en-GB');

	const S = {
		en: {
			end: 'Weeks end on',
			line: '7-day sum, centred',
			on: 'on',
			off: 'off',
			axis: 'birds',
			weekly: 'weekly sum (the busiest outlined)',
			days: (k: number) => (k === 1 ? '1 day' : `${k} days`),
			read: (a: Anchor, count: number, top: string, sum: number, first: number, last: number) =>
				`Weeks end on ${LONG_ANCHOR_NAMES[a].en} (${rule(a)}): ${count} bars. The busiest, ${top}, holds ${n(sum, 'en')} birds. The first bar holds ${S.en.days(first)} of the season, the last ${S.en.days(last)}.`,
			fall: (split: boolean) =>
				split
					? `14 and 15 October (${TOTAL[FALL]} and ${TOTAL[FALL + 1]} birds) fall into different weeks.`
					: `14 and 15 October (${TOTAL[FALL]} and ${TOTAL[FALL + 1]} birds) share a week.`,
			top7: `Any 7 days in a row: at most ${ANY7_TOP.sum} birds, ${dateLabel(ANY7_TOP.i - 3, 'en')} to ${dateLabel(ANY7_TOP.i + 3, 'en')}.`,
			range: (a: number, b: number) =>
				a === b ? dateLabel(a, 'en') : `${dateLabel(a, 'en')} to ${dateLabel(b, 'en')}`,
			alt: (a: Anchor) =>
				`Captures per week at Skerryholm, 15 March to 15 November 2026, weeks ending on ${LONG_ANCHOR_NAMES[a].en}, as bars, with the centred 7-day sum as a line. The numbers are in the text below.`
		},
		de: {
			end: 'Wochen enden am',
			line: '7-Tage-Summe, zentriert',
			on: 'an',
			off: 'aus',
			axis: 'Vögel',
			weekly: 'Wochensumme (die stärkste umrandet)',
			days: (k: number) => (k === 1 ? '1 Tag' : `${k} Tage`),
			read: (a: Anchor, count: number, top: string, sum: number, first: number, last: number) =>
				`Wochen enden am ${LONG_ANCHOR_NAMES[a].de} (${rule(a)}): ${count} Balken. Der stärkste, ${top}, enthält ${n(sum, 'de')} Vögel. Der erste Balken enthält ${S.de.days(first)} der Saison, der letzte ${S.de.days(last)}.`,
			fall: (split: boolean) =>
				split
					? `Der 14. und 15. Oktober (${TOTAL[FALL]} und ${TOTAL[FALL + 1]} Vögel) fallen in verschiedene Wochen.`
					: `Der 14. und 15. Oktober (${TOTAL[FALL]} und ${TOTAL[FALL + 1]} Vögel) liegen in derselben Woche.`,
			top7: `Beliebige 7 Tage am Stück: höchstens ${ANY7_TOP.sum} Vögel, ${dateLabel(ANY7_TOP.i - 3, 'de')} bis ${dateLabel(ANY7_TOP.i + 3, 'de')}.`,
			range: (a: number, b: number) =>
				a === b ? dateLabel(a, 'de') : `${dateLabel(a, 'de')} bis ${dateLabel(b, 'de')}`,
			alt: (a: Anchor) =>
				`Fänge pro Woche auf Skerryholm, 15. März bis 15. November 2026, Wochen mit Ende am ${LONG_ANCHOR_NAMES[a].de}, als Balken, dazu die zentrierte 7-Tage-Summe als Linie. Die Zahlen stehen im Text darunter.`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let anchor = $state<Anchor>('SUN');
	let line = $state<'on' | 'off'>('on');
	const ws = $derived(weeks(anchor));
	const top = $derived(busiest(ws));
	const split = $derived(ws.some((w) => w.last === FALL));

	const LAST = DAYS.length - 1;
	const ANY7_PTS = ANY7.flatMap((y, x) => (y === null ? [] : [{ x, y }]));
	const MARGIN = { top: 22, right: 16, bottom: 44, left: 56 };
</script>

<div class="lesson">
	<div class="row">
		<span class="ctl" aria-hidden="true">{s.end}</span>
		<SegmentedControl
			label={s.end}
			options={ANCHORS.map((a) => ({ value: a, label: ANCHOR_NAMES[a][lang] }))}
			bind:value={anchor}
		/>
	</div>
	<div class="row">
		<span class="ctl" aria-hidden="true">{s.line}</span>
		<SegmentedControl
			label={s.line}
			options={[
				{ value: 'on', label: s.on },
				{ value: 'off', label: s.off }
			]}
			bind:value={line}
		/>
	</div>

	<Chart height={300} margin={MARGIN} label={s.alt(anchor)}>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = linear([-0.5, LAST + 0.5], [0, w])}
			{@const y = linear([0, 700], [h, 0])}
			<AxisY
				scale={y}
				innerWidth={w}
				tickValues={[0, 100, 200, 300, 400, 500, 600, 700]}
				label={s.axis}
				grid
			/>
			<AxisX
				scale={x}
				innerHeight={h}
				tickValues={MONTH_STARTS}
				format={(i) => monthLabel(i, lang)}
			/>
			{#each ws as wk (wk.first)}
				<rect
					class="week"
					class:top={wk === top}
					x={x(wk.first - 0.5) + 0.5}
					width={Math.max(0, x(wk.last + 0.5) - x(wk.first - 0.5) - 1)}
					y={y(wk.sum)}
					height={h - y(wk.sum)}
				/>
			{/each}
			{#if line === 'on'}
				<Line points={ANY7_PTS} xScale={x} yScale={y} color="var(--series-2)" width={2} />
			{/if}
		{/snippet}
	</Chart>
	<Legend
		items={[
			{ label: s.weekly, color: 'var(--series-1)', kind: 'square' },
			...(line === 'on' ? [{ label: s.line, color: 'var(--series-2)', kind: 'line' as const }] : [])
		]}
	/>

	<div class="readout" aria-live="polite">
		<p>
			{s.read(
				anchor,
				ws.length,
				s.range(top.first, top.last),
				top.sum,
				ws[0].last - ws[0].first + 1,
				ws.at(-1)!.last - ws.at(-1)!.first + 1
			)}
			{s.fall(split)}
		</p>
		<p>{s.top7}</p>
	</div>
</div>

<style>
	.lesson {
		margin: 1.25rem 0;
		padding: 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		display: grid;
		gap: 0.6rem;
	}
	.week {
		fill: var(--series-1);
		opacity: 0.45;
	}
	/* The busiest week: outlined, never colour alone. */
	.week.top {
		opacity: 0.8;
		stroke: var(--ink);
		stroke-width: 1.5;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
	}
	.ctl {
		font-size: 0.9rem;
		color: var(--muted);
	}
	.readout p {
		margin: 0.3rem 0;
		font-variant-numeric: tabular-nums;
	}
</style>
