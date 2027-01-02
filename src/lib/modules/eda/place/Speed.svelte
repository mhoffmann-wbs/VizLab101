<!-- Speed: the 50 recoveries away from the island as distance against days, with lines of constant
     speed (10 to 200 km per day). Linear or log axes, and a highlight: the chiffchaffs or the three
     fastest finds. The sentence and the table under the chart give the numbers. -->
<script lang="ts">
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Points, { type Shape } from '#lib/viz/Points.svelte';
	import { linear, log } from '#lib/viz/scales.ts';
	import { STRATEGIES, type Strategy } from './place.ts';
	import {
		AWAY,
		MEDIAN_SPEED,
		QUICK_CHIFFCHAFF,
		SPEEDS,
		picked,
		rank,
		type Find,
		type Highlight,
		type Scale
	} from './speed.ts';

	const S = {
		en: {
			scale: 'Axes',
			scales: { linear: 'linear', log: 'logarithmic' },
			mark: 'Highlight',
			marks: { none: 'none', chiffchaff: 'chiffchaffs', fastest: 'the three fastest' },
			strategies: {
				resident: 'resident',
				'short-distance': 'short-distance',
				'long-distance': 'long-distance'
			},
			days: 'days from ringing to find',
			km: 'distance from Skerryholm (km)',
			lines: 'dashed: constant speed, km per day',
			ring: 'ring',
			species: 'species',
			distance: 'km',
			daysCol: 'days',
			speed: 'km per day',
			rank: 'rank',
			read: (h: Highlight, picks: Find[]) => {
				if (h === 'none')
					return `50 finds away from the island. The median bird came ${fmt('en', MEDIAN_SPEED['long-distance'], 1)} km per day if it was a long-distance migrant and ${fmt('en', MEDIAN_SPEED['short-distance'], 1)} km per day if it was a short-distance one.`;
				const list = picks
					.map(
						(f) =>
							`${f.ring} (${f.species}): ${f.km} km in ${f.days} days, ${fmt('en', f.kmPerDay, 1)} km per day, rank ${rank(f)}`
					)
					.join('; ');
				return h === 'chiffchaff'
					? `${picks.length} chiffchaffs, from slowest to fastest: ${list}.`
					: `The three fastest of 50: ${list}.`;
			},
			alt: (sc: string) =>
				`Scatter plot of the 50 recoveries away from Skerryholm: days from ringing to find against distance from the station, on ${sc} axes, coloured and shaped by strategy, with lines of constant speed at 10, 50, 100 and 200 km per day. The table below lists the highlighted finds.`
		},
		de: {
			scale: 'Achsen',
			scales: { linear: 'linear', log: 'logarithmisch' },
			mark: 'Hervorheben',
			marks: { none: 'nichts', chiffchaff: 'Zilpzalpe', fastest: 'die drei schnellsten' },
			strategies: {
				resident: 'Standvogel',
				'short-distance': 'Kurzstrecke',
				'long-distance': 'Langstrecke'
			},
			days: 'Tage von der Beringung bis zum Fund',
			km: 'Entfernung von Skerryholm (km)',
			lines: 'gestrichelt: konstante Geschwindigkeit, km pro Tag',
			ring: 'Ring',
			species: 'Art',
			distance: 'km',
			daysCol: 'Tage',
			speed: 'km pro Tag',
			rank: 'Rang',
			read: (h: Highlight, picks: Find[]) => {
				if (h === 'none')
					return `50 Funde abseits der Insel. Der mediane Vogel kam ${fmt('de', MEDIAN_SPEED['long-distance'], 1)} km pro Tag voran, wenn er ein Langstreckenzieher war, und ${fmt('de', MEDIAN_SPEED['short-distance'], 1)} km pro Tag, wenn er ein Kurzstreckenzieher war.`;
				const list = picks
					.map(
						(f) =>
							`${f.ring} (${f.species}): ${f.km} km in ${f.days} Tagen, ${fmt('de', f.kmPerDay, 1)} km pro Tag, Rang ${rank(f)}`
					)
					.join('; ');
				return h === 'chiffchaff'
					? `${picks.length} Zilpzalpe, vom langsamsten zum schnellsten: ${list}.`
					: `Die drei schnellsten von 50: ${list}.`;
			},
			alt: (sc: string) =>
				`Streudiagramm der 50 Wiederfunde abseits von Skerryholm: Tage von der Beringung bis zum Fund gegen die Entfernung von der Station, auf ${sc} Achsen, nach Zugstrategie gefärbt und geformt, mit Linien konstanter Geschwindigkeit bei 10, 50, 100 und 200 km pro Tag. Die Tabelle darunter nennt die hervorgehobenen Funde.`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let scale = $state<Scale>('log');
	let mark = $state<Highlight>('chiffchaff');

	const COLOR: Record<Strategy, string> = {
		resident: 'var(--series-4)',
		'short-distance': 'var(--series-1)',
		'long-distance': 'var(--series-2)'
	};
	const SHAPE: Record<Strategy, Shape> = {
		resident: 'triangle',
		'short-distance': 'circle',
		'long-distance': 'square'
	};
	const GLYPH: Record<string, string> = { circle: '●', square: '■', triangle: '▲' };
	const SHOWN = STRATEGIES.filter((st) => st !== 'resident');

	const DOMAIN = {
		linear: { x: [0, 400], y: [0, 6000] },
		log: { x: [1, 500], y: [100, 10000] }
	} as const;
	const TICKS = {
		linear: { x: [0, 100, 200, 300, 400], y: [0, 2000, 4000, 6000] },
		log: { x: [1, 3, 10, 30, 100, 300], y: [100, 300, 1000, 3000, 10000] }
	} as const;

	const picks = $derived(picked(mark));
	const MARGIN = { top: 12, right: 16, bottom: 46, left: 64 };
</script>

<div class="lesson">
	<div class="controls">
		<SegmentedControl
			label={s.scale}
			options={(['linear', 'log'] as const).map((v) => ({ value: v, label: s.scales[v] }))}
			bind:value={scale}
		/>
		<SegmentedControl
			label={s.mark}
			options={(['none', 'chiffchaff', 'fastest'] as const).map((v) => ({
				value: v,
				label: s.marks[v]
			}))}
			bind:value={mark}
		/>
	</div>

	<Chart height={360} margin={MARGIN} label={s.alt(s.scales[scale])}>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const d = DOMAIN[scale]}
			{@const x =
				scale === 'log' ? log([d.x[0], d.x[1]], [0, w]) : linear([d.x[0], d.x[1]], [0, w])}
			{@const y =
				scale === 'log' ? log([d.y[0], d.y[1]], [h, 0]) : linear([d.y[0], d.y[1]], [h, 0])}
			<defs>
				<clipPath id="speed-clip"><rect width={w} height={h} /></clipPath>
			</defs>
			<AxisY
				scale={y}
				innerWidth={w}
				tickValues={[...TICKS[scale].y]}
				format={(v) => (v >= 1000 ? `${v / 1000}k` : String(v))}
				label={s.km}
				grid
			/>
			<AxisX
				scale={x}
				innerHeight={h}
				tickValues={[...TICKS[scale].x]}
				format={(v) => v.toLocaleString(lang)}
				label={s.days}
			/>
			<g clip-path="url(#speed-clip)">
				{#each SPEEDS as v (v)}
					{@const x0 = d.x[0] === 0 ? 0 : d.x[0]}
					{@const xEnd = Math.min(d.x[1], d.y[1] / v)}
					<line class="speed" x1={x(x0)} y1={y(v * x0)} x2={x(xEnd)} y2={y(v * xEnd)} />
					<text
						class="speed-label"
						x={Math.min(x(xEnd) - 4, w - 4)}
						y={Math.max(y(v * xEnd) + 13, 11)}
						text-anchor="end"
					>
						{v}
					</text>
				{/each}
				<Points
					data={AWAY.map((f) => ({
						x: x(f.days),
						y: y(f.km),
						color: COLOR[f.strategy],
						shape: SHAPE[f.strategy]
					}))}
					xScale={linear([0, w], [0, w])}
					yScale={linear([0, h], [0, h])}
					r={4}
					opacity={0.85}
				/>
				{#if picks.length}
					<!-- a ring round each highlighted find: the shape and the table say which, not colour -->
					<Points
						data={picks.map((f) => ({ x: x(f.days), y: y(f.km), color: 'var(--ink)' }))}
						xScale={linear([0, w], [0, w])}
						yScale={linear([0, h], [0, h])}
						r={9}
						hollow
					/>
				{/if}
				{#if mark === 'chiffchaff'}
					<text class="note" x={x(QUICK_CHIFFCHAFF.days) + 12} y={y(QUICK_CHIFFCHAFF.km) + 4}>
						{QUICK_CHIFFCHAFF.km} km, {QUICK_CHIFFCHAFF.days}
						{lang === 'de' ? 'Tage' : 'days'}
					</text>
				{/if}
			</g>
		{/snippet}
	</Chart>
	<p class="legend muted">
		{#each SHOWN as st (st)}
			<span class="key" style:color={COLOR[st]} aria-hidden="true">{GLYPH[SHAPE[st]]}</span>{s
				.strategies[st]}
		{/each}
		<span class="dashed"><span class="key dash" aria-hidden="true">– –</span>{s.lines}</span>
	</p>

	<div class="readout" aria-live="polite">
		<p>{s.read(mark, picks)}</p>
	</div>
	{#if picks.length}
		<div class="table-wrap">
			<table>
				<thead>
					<tr>
						<th scope="col">{s.ring}</th><th scope="col">{s.species}</th><th scope="col">
							{s.distance}
						</th><th scope="col">{s.daysCol}</th><th scope="col">{s.speed}</th><th scope="col">
							{s.rank}
						</th>
					</tr>
				</thead>
				<tbody>
					{#each picks as f (f.ring)}
						<tr>
							<th scope="row">{f.ring}</th>
							<td>{f.species}</td>
							<td class="num">{f.km.toLocaleString(lang)}</td>
							<td class="num">{f.days}</td>
							<td class="num">{fmt(lang, f.kmPerDay, 1)}</td>
							<td class="num">{rank(f)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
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
		margin-bottom: 0.5rem;
	}
	.speed {
		stroke: var(--muted);
		stroke-width: 1;
		stroke-dasharray: 4 3;
	}
	.speed-label {
		font-size: 11px;
		fill: var(--muted);
	}
	.note {
		font-size: 11px;
		font-weight: 600;
		fill: var(--ink);
	}
	.legend {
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
	.dashed {
		display: inline-block;
	}
	.dash {
		width: auto;
		margin-right: 0.3rem;
	}
	.readout p {
		margin: 0.5rem 0;
		font-variant-numeric: tabular-nums;
	}
	.table-wrap {
		overflow-x: auto;
	}
	table {
		border-collapse: collapse;
		font-size: 0.9rem;
	}
	th,
	td {
		padding: 0.15rem 0.6rem;
		border-bottom: 1px solid var(--border);
		text-align: left;
		font-weight: normal;
	}
	th[scope='col'] {
		color: var(--muted);
	}
	.num {
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
	.muted {
		color: var(--muted);
	}
</style>
